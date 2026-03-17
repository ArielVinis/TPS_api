import { NotFoundError } from "../../errors";
import { prisma } from "../../lib/db";

export interface GetPatientInput {
  userId: string;
  patientId: string;
}

export interface GetPatientOutput {
  id: string;
  name: string;
  notes: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class GetPatient {
  async execute(input: GetPatientInput): Promise<GetPatientOutput> {
    const patient = await prisma.patient.findFirst({
      where: {
        id: input.patientId,
        userId: input.userId,
      },
    });

    if (!patient) {
      throw new NotFoundError("Paciente não encontrado");
    }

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
