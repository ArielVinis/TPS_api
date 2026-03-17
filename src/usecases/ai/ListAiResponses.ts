import { NotFoundError } from "../../errors";
import { prisma } from "../../lib/db";

export interface ListAiResponsesInput {
  userId: string;
  patientId: string;
}

export interface ListAiResponsesOutputItem {
  id: string;
  patientId: string;
  inputSummary: string | null;
  hypotheses: string;
  activitiesJson: string | null;
  scalesJson: string | null;
  createdAt: Date;
}

export interface ListAiResponsesOutput {
  aiResponses: ListAiResponsesOutputItem[];
}

export class ListAiResponses {
  async execute(input: ListAiResponsesInput): Promise<ListAiResponsesOutput> {
    const patient = await prisma.patient.findFirst({
      where: { id: input.patientId, userId: input.userId },
    });
    if (!patient) {
      throw new NotFoundError("Paciente não encontrado");
    }

    const aiResponses = await prisma.aiResponse.findMany({
      where: { patientId: input.patientId },
      orderBy: { createdAt: "desc" },
    });

    return {
      aiResponses: aiResponses.map((r) => ({
        id: r.id,
        patientId: r.patientId,
        inputSummary: r.inputSummary,
        hypotheses: r.hypotheses,
        activitiesJson: r.activitiesJson,
        scalesJson: r.scalesJson,
        createdAt: r.createdAt,
      })),
    };
  }
}
