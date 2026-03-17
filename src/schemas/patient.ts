import z from "zod";

export const PatientSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  notes: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const CreatePatientBodySchema = z.object({
  name: z.string().trim().min(1, "Nome é obrigatório"),
  notes: z.string().trim().optional().nullable(),
});

export const UpdatePatientBodySchema = z.object({
  name: z.string().trim().min(1).optional(),
  notes: z.string().trim().optional().nullable(),
  isActive: z.boolean().optional(),
});

export const ListPatientsQuerySchema = z.object({
  activeOnly: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export const ListPatientsResponseSchema = z.object({
  patients: z.array(PatientSchema),
});
