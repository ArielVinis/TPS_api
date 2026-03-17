import { describe, expect, it } from "vitest";

import {
  CreateStructuredAssessmentBodySchema,
  UpdateStructuredAssessmentBodySchema,
} from "../../schemas/assessment";

describe("Assessment schemas", () => {
  describe("CreateStructuredAssessmentBodySchema", () => {
    it("aceita protocolId, payload e assessedAt", () => {
      const result = CreateStructuredAssessmentBodySchema.safeParse({
        protocolId: "550e8400-e29b-41d4-a716-446655440000",
        payload: { subscale: "tátil", score: 10 },
        assessedAt: "2025-03-15T10:00:00.000Z",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.protocolId).toBe(
          "550e8400-e29b-41d4-a716-446655440000",
        );
        expect(result.data.payload).toEqual({ subscale: "tátil", score: 10 });
      }
    });

    it("rejeita protocolId inválido (não UUID)", () => {
      const result = CreateStructuredAssessmentBodySchema.safeParse({
        protocolId: "not-a-uuid",
        payload: {},
        assessedAt: "2025-03-15T10:00:00.000Z",
      });
      expect(result.success).toBe(false);
    });

    it("rejeita assessedAt inválido", () => {
      const result = CreateStructuredAssessmentBodySchema.safeParse({
        protocolId: "550e8400-e29b-41d4-a716-446655440000",
        payload: {},
        assessedAt: "invalid-date",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("UpdateStructuredAssessmentBodySchema", () => {
    it("aceita todos os campos opcionais", () => {
      expect(UpdateStructuredAssessmentBodySchema.safeParse({}).success).toBe(
        true,
      );
      expect(
        UpdateStructuredAssessmentBodySchema.safeParse({
          payload: { updated: true },
          assessedAt: "2025-03-16T12:00:00.000Z",
        }).success,
      ).toBe(true);
    });
  });
});
