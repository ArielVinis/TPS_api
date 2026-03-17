import { prisma } from "../../lib/db";

export interface CreatePatientInput {
  userId: string;
  name: string;
  notes?: string | null;
}

export interface CreatePatientOutput {
  id: string;
  name: string;
  notes: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class CreatePatient {
  async execute(input: CreatePatientInput): Promise<CreatePatientOutput> {
    const patient = await prisma.patient.create({
      data: {
        userId: input.userId,
        name: input.name.trim(),
        notes: input.notes?.trim() || null,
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
