import z from "zod";

export const UnstructuredObservationSchema = z.object({
  id: z.string().uuid(),
  patientId: z.string().uuid(),
  content: z.string(),
  observedAt: z.coerce.date(),
  tags: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const CreateUnstructuredObservationBodySchema = z.object({
  content: z.string().trim().min(1, "Conteúdo é obrigatório"),
  observedAt: z.string().datetime(),
  tags: z.string().trim().optional().nullable(),
});

export const UpdateUnstructuredObservationBodySchema = z.object({
  content: z.string().trim().min(1).optional(),
  observedAt: z.string().datetime().optional(),
  tags: z.string().trim().optional().nullable(),
});

export const ListUnstructuredObservationsResponseSchema = z.object({
  observations: z.array(UnstructuredObservationSchema),
});
