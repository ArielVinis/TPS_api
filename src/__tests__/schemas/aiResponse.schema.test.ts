import { describe, expect, it } from "vitest";

import {
  CreateAiResponseBodySchema,
  GenerateAiAnalysisBodySchema,
} from "../../schemas/aiResponse";

describe("AiResponse schemas", () => {
  describe("CreateAiResponseBodySchema", () => {
    it("aceita hypotheses obrigatório e campos opcionais", () => {
      const result = CreateAiResponseBodySchema.safeParse({
        hypotheses: "Possível disfunção tátil.",
      });
      expect(result.success).toBe(true);
    });

    it("aceita activitiesJson e scalesJson", () => {
      const result = CreateAiResponseBodySchema.safeParse({
        hypotheses: "Hipótese",
        activitiesJson: "[{\"name\":\"Atividade 1\"}]",
        scalesJson: "[{\"name\":\"Escala X\"}]",
        inputSummary: "Resumo",
      });
      expect(result.success).toBe(true);
    });

    it("rejeita hypotheses vazio", () => {
      const result = CreateAiResponseBodySchema.safeParse({
        hypotheses: "",
      });
      expect(result.success).toBe(false);
    });

    it("rejeita hypotheses só espaços", () => {
      const result = CreateAiResponseBodySchema.safeParse({
        hypotheses: "   ",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("GenerateAiAnalysisBodySchema", () => {
    it("aceita body vazio (opcional)", () => {
      expect(GenerateAiAnalysisBodySchema.safeParse({}).success).toBe(true);
    });

    it("aceita assessmentIds e observationIds como arrays de UUID", () => {
      const result = GenerateAiAnalysisBodySchema.safeParse({
        assessmentIds: [
          "550e8400-e29b-41d4-a716-446655440001",
          "550e8400-e29b-41d4-a716-446655440002",
        ],
        observationIds: ["550e8400-e29b-41d4-a716-446655440003"],
      });
      expect(result.success).toBe(true);
    });

    it("rejeita UUID inválido em assessmentIds", () => {
      const result = GenerateAiAnalysisBodySchema.safeParse({
        assessmentIds: ["not-a-uuid"],
      });
      expect(result.success).toBe(false);
    });
  });
});
