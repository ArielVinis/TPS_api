import { beforeEach, describe, expect, it, vi } from "vitest";

import { CreatePatient } from "../../usecases/patient/CreatePatient";

const mockCreate = vi.fn();
vi.mock("../../lib/db", () => ({
  prisma: {
    patient: {
      create: (...args: unknown[]) => mockCreate(...args),
    },
  },
}));

describe("CreatePatient", () => {
  beforeEach(() => {
    mockCreate.mockReset();
  });

  it("cria paciente e retorna dados corretos", async () => {
    const created = {
      id: "550e8400-e29b-41d4-a716-446655440000",
      name: "Maria Silva",
      notes: "Observação",
      isActive: true,
      createdAt: new Date("2025-03-15T10:00:00Z"),
      updatedAt: new Date("2025-03-15T10:00:00Z"),
    };
    mockCreate.mockResolvedValue(created);

    const useCase = new CreatePatient();
    const result = await useCase.execute({
      userId: "user-1",
      name: "Maria Silva",
      notes: "Observação",
    });

    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        userId: "user-1",
        name: "Maria Silva",
        notes: "Observação",
      },
    });
    expect(result).toEqual({
      id: created.id,
      name: created.name,
      notes: created.notes,
      isActive: created.isActive,
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
    });
  });

  it("aplica trim em name e notes e envia null para notes vazio", async () => {
    mockCreate.mockResolvedValue({
      id: "id-1",
      name: "João",
      notes: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const useCase = new CreatePatient();
    await useCase.execute({
      userId: "user-1",
      name: "  João  ",
      notes: "   ",
    });

    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        userId: "user-1",
        name: "João",
        notes: null,
      },
    });
  });
});
