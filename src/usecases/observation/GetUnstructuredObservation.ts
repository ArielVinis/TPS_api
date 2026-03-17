import { NotFoundError } from "../../errors";
import { prisma } from "../../lib/db";

export interface GetUnstructuredObservationInput {
  userId: string;
  patientId: string;
  observationId: string;
}

export interface GetUnstructuredObservationOutput {
  id: string;
  patientId: string;
  content: string;
  observedAt: Date;
  tags: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class GetUnstructuredObservation {
  async execute(
    input: GetUnstructuredObservationInput,
  ): Promise<GetUnstructuredObservationOutput> {
    const observation = await prisma.unstructuredObservation.findFirst({
      where: {
        id: input.observationId,
        patientId: input.patientId,
        patient: { userId: input.userId },
      },
    });

    if (!observation) {
      throw new NotFoundError("Observação não encontrada");
    }

    return {
      id: observation.id,
      patientId: observation.patientId,
      content: observation.content,
      observedAt: observation.observedAt,
      tags: observation.tags,
      createdAt: observation.createdAt,
      updatedAt: observation.updatedAt,
    };
  }
}
