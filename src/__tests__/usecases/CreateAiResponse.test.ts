import { beforeEach, describe, expect, it, vi } from "vitest";

import { NotFoundError } from "../../errors";
import { CreateAiResponse } from "../../usecases/ai/CreateAiResponse";

const mockFindFirst = vi.fn();
const mockCreate = vi.fn();
vi.mock("../../lib/db", () => ({
  prisma: {
    patient: {
      findFirst: (...args: unknown[]) => mockFindFirst(...args),
    },
    aiResponse: {
      create: (...args: unknown[]) => mockCreate(...args),
    },
  },
}));

describe("CreateAiResponse", () => {
  beforeEach(() => {
    mockFindFirst.mockReset();
    mockCreate.mockReset();
  });

  it("lança NotFoundError quando paciente não existe", async () => {
    mockFindFirst.mockResolvedValue(null);

    const useCase = new CreateAiResponse();
    await expect(
      useCase.execute({
        userId: "user-1",
        patientId: "patient-1",
        hypotheses: "Hipótese",
      }),
    ).rejects.toThrow(NotFoundError);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("lança NotFoundError quando paciente pertence a outro usuário", async () => {
    mockFindFirst.mockResolvedValue(null);

    const useCase = new CreateAiResponse();
    await expect(
      useCase.execute({
        userId: "other-user",
        patientId: "patient-1",
        hypotheses: "Hipótese",
      }),
    ).rejects.toThrow("Paciente não encontrado");
  });

  it("cria AiResponse quando paciente existe e pertence ao usuário", async () => {
    mockFindFirst.mockResolvedValue({ id: "patient-1", userId: "user-1" });
    const created = {
      id: "ai-resp-1",
      patientId: "patient-1",
      hypotheses: "Possível disfunção tátil.",
      activitiesJson: "[{}]",
      scalesJson: "[{}]",
      inputSummary: "Resumo",
      createdAt: new Date("2025-03-15T12:00:00Z"),
    };
    mockCreate.mockResolvedValue(created);

    const useCase = new CreateAiResponse();
    const result = await useCase.execute({
      userId: "user-1",
      patientId: "patient-1",
      hypotheses: "Possível disfunção tátil.",
      activitiesJson: "[{}]",
      scalesJson: "[{}]",
      inputSummary: "Resumo",
    });

    expect(mockFindFirst).toHaveBeenCalledWith({
      where: { id: "patient-1", userId: "user-1" },
    });
    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        patientId: "patient-1",
        hypotheses: "Possível disfunção tátil.",
        activitiesJson: "[{}]",
        scalesJson: "[{}]",
        inputSummary: "Resumo",
      },
    });
    expect(result.id).toBe(created.id);
    expect(result.hypotheses).toBe(created.hypotheses);
  });
});
