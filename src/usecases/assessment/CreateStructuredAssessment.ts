import { NotFoundError } from "../../errors";
import { prisma } from "../../lib/db";

export interface CreateStructuredAssessmentInput {
  userId: string;
  patientId: string;
  protocolId: string;
  payload: object;
  assessedAt: Date;
}

export interface CreateStructuredAssessmentOutput {
  id: string;
  patientId: string;
  protocolId: string;
  payload: unknown;
  assessedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateStructuredAssessment {
  async execute(
    input: CreateStructuredAssessmentInput,
  ): Promise<CreateStructuredAssessmentOutput> {
    const patient = await prisma.patient.findFirst({
      where: { id: input.patientId, userId: input.userId },
    });
    if (!patient) {
      throw new NotFoundError("Paciente não encontrado");
    }

    const protocol = await prisma.protocol.findUnique({
      where: { id: input.protocolId },
    });
    if (!protocol) {
      throw new NotFoundError("Protocolo não encontrado");
    }

    const assessment = await prisma.structuredAssessment.create({
      data: {
        patientId: input.patientId,
        protocolId: input.protocolId,
        payload: input.payload,
        assessedAt: input.assessedAt,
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
