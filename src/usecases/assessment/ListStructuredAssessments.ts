import { NotFoundError } from "../../errors";
import { prisma } from "../../lib/db";

export interface ListStructuredAssessmentsInput {
  userId: string;
  patientId: string;
}

export interface ListStructuredAssessmentsOutputItem {
  id: string;
  patientId: string;
  protocolId: string;
  protocolName: string;
  payload: unknown;
  assessedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListStructuredAssessmentsOutput {
  assessments: ListStructuredAssessmentsOutputItem[];
}

export class ListStructuredAssessments {
  async execute(
    input: ListStructuredAssessmentsInput,
  ): Promise<ListStructuredAssessmentsOutput> {
    const patient = await prisma.patient.findFirst({
      where: { id: input.patientId, userId: input.userId },
    });
    if (!patient) {
      throw new NotFoundError("Paciente não encontrado");
    }

    const assessments = await prisma.structuredAssessment.findMany({
      where: { patientId: input.patientId },
      include: { protocol: true },
      orderBy: { assessedAt: "desc" },
    });

    return {
      assessments: assessments.map((a) => ({
        id: a.id,
        patientId: a.patientId,
        protocolId: a.protocolId,
        protocolName: a.protocol.name,
        payload: a.payload as unknown,
        assessedAt: a.assessedAt,
        createdAt: a.createdAt,
        updatedAt: a.updatedAt,
      })),
    };
  }
}
