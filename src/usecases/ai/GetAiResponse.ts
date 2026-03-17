import { NotFoundError } from "../../errors";
import { prisma } from "../../lib/db";

export interface GetAiResponseInput {
  userId: string;
  patientId: string;
  aiResponseId: string;
}

export interface GetAiResponseOutput {
  id: string;
  patientId: string;
  inputSummary: string | null;
  hypotheses: string;
  activitiesJson: string | null;
  scalesJson: string | null;
  createdAt: Date;
}

export class GetAiResponse {
  async execute(input: GetAiResponseInput): Promise<GetAiResponseOutput> {
    const aiResponse = await prisma.aiResponse.findFirst({
      where: {
        id: input.aiResponseId,
        patientId: input.patientId,
        patient: { userId: input.userId },
      },
    });

    if (!aiResponse) {
      throw new NotFoundError("Resposta da IA não encontrada");
    }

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
