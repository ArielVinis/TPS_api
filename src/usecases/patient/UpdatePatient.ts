import { NotFoundError } from "../../errors";
import { prisma } from "../../lib/db";

export interface UpdatePatientInput {
  userId: string;
  patientId: string;
  name?: string;
  notes?: string | null;
  isActive?: boolean;
}

export interface UpdatePatientOutput {
  id: string;
  name: string;
  notes: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class UpdatePatient {
  async execute(input: UpdatePatientInput): Promise<UpdatePatientOutput> {
    const existing = await prisma.patient.findFirst({
      where: {
        id: input.patientId,
        userId: input.userId,
      },
    });

    if (!existing) {
      throw new NotFoundError("Paciente não encontrado");
    }

    const patient = await prisma.patient.update({
      where: { id: input.patientId },
      data: {
        ...(input.name !== undefined && { name: input.name.trim() }),
        ...(input.notes !== undefined && { notes: input.notes?.trim() || null }),
        ...(input.isActive !== undefined && { isActive: input.isActive }),
      },
    });

    return {
      id: patient.id,
      name: patient.name,
      notes: patient.notes,
      isActive: patient.isActive,
      createdAt: patient.createdAt,
      updatedAt: patient.updatedAt,
    };
  }
}
