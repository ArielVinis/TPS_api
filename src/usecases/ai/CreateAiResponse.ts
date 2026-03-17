import { NotFoundError } from "../../errors";
import { prisma } from "../../lib/db";

export interface CreateAiResponseInput {
  userId: string;
  patientId: string;
  hypotheses: string;
  activitiesJson?: string | null;
  scalesJson?: string | null;
  inputSummary?: string | null;
}

export interface CreateAiResponseOutput {
  id: string;
  patientId: string;
  inputSummary: string | null;
  hypotheses: string;
  activitiesJson: string | null;
  scalesJson: string | null;
  createdAt: Date;
}

export class CreateAiResponse {
  async execute(
    input: CreateAiResponseInput,
  ): Promise<CreateAiResponseOutput> {
    const patient = await prisma.patient.findFirst({
      where: { id: input.patientId, userId: input.userId },
    });
    if (!patient) {
      throw new NotFoundError("Paciente não encontrado");
    }

    const aiResponse = await prisma.aiResponse.create({
      data: {
        patientId: input.patientId,
        hypotheses: input.hypotheses.trim(),
        activitiesJson: input.activitiesJson?.trim() || null,
        scalesJson: input.scalesJson?.trim() || null,
        inputSummary: input.inputSummary?.trim() || null,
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
}
