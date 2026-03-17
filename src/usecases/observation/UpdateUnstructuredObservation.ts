import { NotFoundError } from "../../errors";
import { prisma } from "../../lib/db";

export interface UpdateUnstructuredObservationInput {
  userId: string;
  patientId: string;
  observationId: string;
  content?: string;
  observedAt?: Date;
  tags?: string | null;
}

export interface UpdateUnstructuredObservationOutput {
  id: string;
  patientId: string;
  content: string;
  observedAt: Date;
  tags: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class UpdateUnstructuredObservation {
  async execute(
    input: UpdateUnstructuredObservationInput,
  ): Promise<UpdateUnstructuredObservationOutput> {
    const existing = await prisma.unstructuredObservation.findFirst({
      where: {
        id: input.observationId,
        patientId: input.patientId,
        patient: { userId: input.userId },
      },
    });

    if (!existing) {
      throw new NotFoundError("Observação não encontrada");
    }

    const observation = await prisma.unstructuredObservation.update({
      where: { id: input.observationId },
      data: {
        ...(input.content !== undefined && { content: input.content.trim() }),
        ...(input.observedAt !== undefined && { observedAt: input.observedAt }),
        ...(input.tags !== undefined && { tags: input.tags?.trim() || null }),
      },
    });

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
