import { describe, expect, it } from "vitest";

import {
  CreatePatientBodySchema,
  ListPatientsQuerySchema,
  UpdatePatientBodySchema,
} from "../../schemas/patient";

describe("Patient schemas", () => {
  describe("CreatePatientBodySchema", () => {
    it("aceita nome e notes opcional", () => {
      const result = CreatePatientBodySchema.safeParse({
        name: "Maria Silva",
        notes: "Observação",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe("Maria Silva");
        expect(result.data.notes).toBe("Observação");
      }
    });

    it("aceita apenas nome (notes omitido)", () => {
      const result = CreatePatientBodySchema.safeParse({ name: "João" });
      expect(result.success).toBe(true);
    });

    it("rejeita nome vazio", () => {
      const result = CreatePatientBodySchema.safeParse({ name: "" });
      expect(result.success).toBe(false);
    });

    it("rejeita nome só com espaços", () => {
      const result = CreatePatientBodySchema.safeParse({ name: "   " });
      expect(result.success).toBe(false);
    });

    it("aceita notes null", () => {
      const result = CreatePatientBodySchema.safeParse({
        name: "Ana",
        notes: null,
      });
      expect(result.success).toBe(true);
    });
  });

  describe("UpdatePatientBodySchema", () => {
    it("aceita campos opcionais", () => {
      expect(UpdatePatientBodySchema.safeParse({}).success).toBe(true);
      expect(
        UpdatePatientBodySchema.safeParse({ name: "Novo Nome" }).success,
      ).toBe(true);
      expect(
        UpdatePatientBodySchema.safeParse({ isActive: false }).success,
      ).toBe(true);
    });

    it("rejeita nome vazio quando informado", () => {
      const result = UpdatePatientBodySchema.safeParse({ name: "" });
      expect(result.success).toBe(false);
    });
  });

  describe("ListPatientsQuerySchema", () => {
    it("aceita activeOnly true/false como string", () => {
      const t = ListPatientsQuerySchema.safeParse({ activeOnly: "true" });
      expect(t.success).toBe(true);
      if (t.success) expect(t.data.activeOnly).toBe(true);

      const f = ListPatientsQuerySchema.safeParse({ activeOnly: "false" });
      expect(f.success).toBe(true);
      if (f.success) expect(f.data.activeOnly).toBe(false);
    });

    it("aceita query vazia", () => {
      expect(ListPatientsQuerySchema.safeParse({}).success).toBe(true);
    });
  });
});
