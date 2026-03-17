import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";

import { NotFoundError } from "../../errors";
import { prisma } from "../../lib/db";

// Schema de saída estruturada para a IA (processamento sensorial / TO)
const AiAnalysisOutputSchema = z.object({
  hypotheses: z
    .string()
    .describe(
      "Texto com hipóteses diagnósticas: possível transtorno de processamento sensorial e qual(is) padrão(es), com linguagem cautelosa (ex.: 'possível...', 'a considerar...'). A decisão final é sempre do profissional.",
    ),
  activities: z
    .array(
      z.object({
        name: z.string().describe("Nome da atividade de integração sensorial"),
        sensorySystem: z
          .string()
          .optional()
          .describe(
            "Sistema sensorial envolvido (ex.: tátil, vestibular, proprioceptivo)",
          ),
        objective: z.string().optional().describe("Objetivo da atividade"),
        notes: z.string().optional().describe("Orientações breves"),
      }),
    )
    .describe(
      "Sugestões de atividades de integração sensorial para intervenção",
    ),
  scales: z
    .array(
      z.object({
        name: z.string().describe("Nome da escala ou instrumento"),
        purpose: z
          .string()
          .optional()
          .describe("Finalidade (ex.: avaliar modulação tátil)"),
        reference: z
          .string()
          .optional()
          .describe("Referência breve: autor, ano, população"),
      }),
    )
    .describe("Sugestões de escalas/avaliações para aprofundar ou monitorar"),
});

const SYSTEM_PROMPT = `Você é um assistente especializado em Terapia Ocupacional (TO), com foco em **processamento sensorial** e **integração sensorial** (abordagem de Jean Ayres).

## Sua função
Analisar os dados de avaliação e observações clínicas fornecidos e retornar, em formato estruturado:
1. **Hipóteses**: possíveis transtornos ou padrões de processamento sensorial (ex.: disfunção tátil, defensividade tátil, seeking vestibular, dificuldades de modulação). Use linguagem cautelosa ("possível", "a considerar", "sugere-se investigar"). A decisão final é sempre do profissional.
2. **Atividades**: sugestões de atividades de integração sensorial para trabalhar com a criança, alinhadas às hipóteses e aos sistemas sensoriais envolvidos.
3. **Escalas**: sugestões de escalas ou instrumentos para aprofundar a avaliação ou monitorar a evolução.

## Regras
- Responda sempre em português brasileiro.
- Baseie-se apenas nos dados fornecidos no contexto. Se os dados forem insuficientes, indique isso nas hipóteses e sugira quais informações complementares seriam úteis.
- Não invente dados que não foram fornecidos.
- Mantenha tom profissional e ético; você apoia o raciocínio clínico, não substitui o julgamento do terapeuta.`;

export interface GenerateAiAnalysisInput {
  userId: string;
  patientId: string;
  assessmentIds?: string[];
  observationIds?: string[];
}

export interface GenerateAiAnalysisOutput {
  id: string;
  patientId: string;
  inputSummary: string | null;
  hypotheses: string;
  activitiesJson: string | null;
  scalesJson: string | null;
  createdAt: Date;
}

const MAX_ASSESSMENTS = 20;
const MAX_OBSERVATIONS = 30;
const CONTEXT_MAX_CHARS = 25000;

export class GenerateAiAnalysis {
  async execute(
    input: GenerateAiAnalysisInput,
  ): Promise<GenerateAiAnalysisOutput> {
    const patient = await prisma.patient.findFirst({
      where: { id: input.patientId, userId: input.userId },
    });
    if (!patient) {
      throw new NotFoundError("Paciente não encontrado");
    }

    const [assessments, observations] = await Promise.all([
      this.loadAssessments(input.patientId, input.assessmentIds),
      this.loadObservations(input.patientId, input.observationIds),
    ]);

    const { contextText, inputSummary } = this.buildContext(
      patient.name,
      assessments,
      observations,
    );

    const model = google("gemini-2.5-flash");

    const { output } = await generateText({
      model,
      output: Output.object({
        schema: AiAnalysisOutputSchema,
      }),
      system: SYSTEM_PROMPT,
      prompt: `Analise os dados abaixo e retorne as hipóteses, atividades sugeridas e escalas sugeridas no formato esperado.\n\n---\n\n${contextText}`,
      maxOutputTokens: 4096,
    });

    const aiResponse = await prisma.aiResponse.create({
      data: {
        patientId: input.patientId,
        hypotheses: output.hypotheses,
        activitiesJson: JSON.stringify(output.activities),
        scalesJson: JSON.stringify(output.scales),
        inputSummary: inputSummary || null,
      },
    });

    return {
      id: aiResponse.id,
      patientId: aiResponse.patientId,
      inputSummary: aiResponse.inputSummary,
      hypotheses: aiResponse.hypotheses,
      activitiesJson: aiResponse.activitiesJson,
      scalesJson: aiResponse.scalesJson,
      createdAt: aiResponse.createdAt,
    };
  }

  private async loadAssessments(
    patientId: string,
    ids?: string[],
  ): Promise<
    Array<{ protocolName: string; payload: unknown; assessedAt: Date }>
  > {
    const where: { patientId: string; id?: { in: string[] } } = { patientId };
    if (ids?.length) {
      where.id = { in: ids };
    }
    const list = await prisma.structuredAssessment.findMany({
      where,
      include: { protocol: true },
      orderBy: { assessedAt: "desc" },
      take: MAX_ASSESSMENTS,
    });
    return list.map((a) => ({
      protocolName: a.protocol.name,
      payload: a.payload,
      assessedAt: a.assessedAt,
    }));
  }

  private async loadObservations(
    patientId: string,
    ids?: string[],
  ): Promise<
    Array<{ content: string; observedAt: Date; tags: string | null }>
  > {
    const where: { patientId: string; id?: { in: string[] } } = { patientId };
    if (ids?.length) {
      where.id = { in: ids };
    }
    const list = await prisma.unstructuredObservation.findMany({
      where,
      orderBy: { observedAt: "desc" },
      take: MAX_OBSERVATIONS,
    });
    return list.map((o) => ({
      content: o.content,
      observedAt: o.observedAt,
      tags: o.tags,
    }));
  }

  private buildContext(
    patientName: string,
    assessments: Array<{
      protocolName: string;
      payload: unknown;
      assessedAt: Date;
    }>,
    observations: Array<{
      content: string;
      observedAt: Date;
      tags: string | null;
    }>,
  ): { contextText: string; inputSummary: string | null } {
    const parts: string[] = [];
    parts.push(`Paciente: ${patientName}\n`);

    if (assessments.length > 0) {
      parts.push("## Protocolos / Avaliações estruturadas\n");
      for (const a of assessments) {
        parts.push(
          `- Protocolo: ${a.protocolName} (data: ${a.assessedAt.toISOString().slice(0, 10)})\n`,
        );
        parts.push(`  Dados: ${JSON.stringify(a.payload)}\n`);
      }
    } else {
      parts.push(
        "## Avaliações estruturadas\nNenhuma avaliação estruturada informada.\n",
      );
    }

    if (observations.length > 0) {
      parts.push("\n## Observações não estruturadas (sessões / dinâmicas)\n");
      for (const o of observations) {
        parts.push(
          `- Data: ${o.observedAt.toISOString().slice(0, 10)}${o.tags ? ` | Tags: ${o.tags}` : ""}\n`,
        );
        parts.push(`  ${o.content}\n`);
      }
    } else {
      parts.push(
        "\n## Observações não estruturadas\nNenhuma observação informada.\n",
      );
    }

    const contextText = parts.join("");
    const truncated =
      contextText.length > CONTEXT_MAX_CHARS
        ? contextText.slice(0, CONTEXT_MAX_CHARS) +
          "\n[... texto truncado por limite de contexto ...]"
        : contextText;

    const inputSummary =
      assessments.length + observations.length > 0
        ? `${assessments.length} avaliação(ões), ${observations.length} observação(ões). Paciente: ${patientName}.`
        : null;

    return { contextText: truncated, inputSummary };
  }
}
