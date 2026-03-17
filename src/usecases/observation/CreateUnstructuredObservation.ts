import { NotFoundError } from "../../errors";
import { prisma } from "../../lib/db";

export interface CreateUnstructuredObservationInput {
  userId: string;
  patientId: string;
  content: string;
  observedAt: Date;
  tags?: string | null;
}

export interface CreateUnstructuredObservationOutput {
  id: string;
  patientId: string;
  content: string;
  observedAt: Date;
  tags: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateUnstructuredObservation {
  async execute(
    input: CreateUnstructuredObservationInput,
  ): Promise<CreateUnstructuredObservationOutput> {
    const patient = await prisma.patient.findFirst({
      where: { id: input.patientId, userId: input.userId },
    });
    if (!patient) {
      throw new NotFoundError("Paciente não encontrado");
    }

    const observation = await prisma.unstructuredObservation.create({
      data: {
        patientId: input.patientId,
        content: input.content.trim(),
        observedAt: input.observedAt,
        tags: input.tags?.trim() || null,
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
