import { NotFoundError } from "../../errors";
import { prisma } from "../../lib/db";

export interface ListUnstructuredObservationsInput {
  userId: string;
  patientId: string;
}

export interface ListUnstructuredObservationsOutputItem {
  id: string;
  patientId: string;
  content: string;
  observedAt: Date;
  tags: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListUnstructuredObservationsOutput {
  observations: ListUnstructuredObservationsOutputItem[];
}

export class ListUnstructuredObservations {
  async execute(
    input: ListUnstructuredObservationsInput,
  ): Promise<ListUnstructuredObservationsOutput> {
    const patient = await prisma.patient.findFirst({
      where: { id: input.patientId, userId: input.userId },
    });
    if (!patient) {
      throw new NotFoundError("Paciente não encontrado");
    }

    const observations = await prisma.unstructuredObservation.findMany({
      where: { patientId: input.patientId },
      orderBy: { observedAt: "desc" },
    });

    return {
      observations: observations.map((o) => ({
        id: o.id,
        patientId: o.patientId,
        content: o.content,
        observedAt: o.observedAt,
        tags: o.tags,
        createdAt: o.createdAt,
        updatedAt: o.updatedAt,
      })),
    };
  }
}
