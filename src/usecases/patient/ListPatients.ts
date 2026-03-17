import { prisma } from "../../lib/db";

export interface ListPatientsInput {
  userId: string;
  activeOnly?: boolean;
}

export interface ListPatientsOutputItem {
  id: string;
  name: string;
  notes: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListPatientsOutput {
  patients: ListPatientsOutputItem[];
}

export class ListPatients {
  async execute(input: ListPatientsInput): Promise<ListPatientsOutput> {
    const where: { userId: string; isActive?: boolean } = {
      userId: input.userId,
    };
    if (input.activeOnly === true) {
      where.isActive = true;
    }

    const patients = await prisma.patient.findMany({
      where,
      orderBy: { updatedAt: "desc" },
    });

    return {
      patients: patients.map((p) => ({
        id: p.id,
        name: p.name,
        notes: p.notes,
        isActive: p.isActive,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      })),
    };
  }
}
