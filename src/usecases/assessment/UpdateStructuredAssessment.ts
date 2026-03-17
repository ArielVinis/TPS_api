import { NotFoundError } from "../../errors";
import { prisma } from "../../lib/db";

export interface UpdateStructuredAssessmentInput {
  userId: string;
  patientId: string;
  assessmentId: string;
  payload?: object;
  assessedAt?: Date;
}

export interface UpdateStructuredAssessmentOutput {
  id: string;
  patientId: string;
  protocolId: string;
  payload: unknown;
  assessedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class UpdateStructuredAssessment {
  async execute(
    input: UpdateStructuredAssessmentInput,
  ): Promise<UpdateStructuredAssessmentOutput> {
    const existing = await prisma.structuredAssessment.findFirst({
      where: {
        id: input.assessmentId,
        patientId: input.patientId,
        patient: { userId: input.userId },
      },
    });

    if (!existing) {
      throw new NotFoundError("Avaliação estruturada não encontrada");
    }

    const assessment = await prisma.structuredAssessment.update({
      where: { id: input.assessmentId },
      data: {
        ...(input.payload !== undefined && { payload: input.payload }),
        ...(input.assessedAt !== undefined && { assessedAt: input.assessedAt }),
      },
    });

    return {
      id: assessment.id,
      patientId: assessment.patientId,
      protocolId: assessment.protocolId,
      payload: assessment.payload as unknown,
      assessedAt: assessment.assessedAt,
      createdAt: assessment.createdAt,
      updatedAt: assessment.updatedAt,
    };
  }
}
