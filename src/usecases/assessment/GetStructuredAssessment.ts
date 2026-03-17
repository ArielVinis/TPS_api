import { NotFoundError } from "../../errors";
import { prisma } from "../../lib/db";

export interface GetStructuredAssessmentInput {
  userId: string;
  patientId: string;
  assessmentId: string;
}

export interface GetStructuredAssessmentOutput {
  id: string;
  patientId: string;
  protocolId: string;
  protocolName: string;
  payload: unknown;
  assessedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class GetStructuredAssessment {
  async execute(
    input: GetStructuredAssessmentInput,
  ): Promise<GetStructuredAssessmentOutput> {
    const assessment = await prisma.structuredAssessment.findFirst({
      where: {
        id: input.assessmentId,
        patientId: input.patientId,
        patient: { userId: input.userId },
      },
      include: { protocol: true },
    });

    if (!assessment) {
      throw new NotFoundError("Avaliação estruturada não encontrada");
    }

    return {
      id: assessment.id,
      patientId: assessment.patientId,
      protocolId: assessment.protocolId,
      protocolName: assessment.protocol.name,
      payload: assessment.payload as unknown,
      assessedAt: assessment.assessedAt,
      createdAt: assessment.createdAt,
      updatedAt: assessment.updatedAt,
    };
  }
}
