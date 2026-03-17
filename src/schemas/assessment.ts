import z from "zod";

export const StructuredAssessmentSchema = z.object({
  id: z.string().uuid(),
  patientId: z.string().uuid(),
  protocolId: z.string().uuid(),
  protocolName: z.string().optional(),
  payload: z.unknown(),
  assessedAt: z.coerce.date(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const CreateStructuredAssessmentBodySchema = z.object({
  protocolId: z.string().uuid(),
  payload: z.record(z.string(), z.unknown()),
  assessedAt: z.string().datetime(),
});

export const UpdateStructuredAssessmentBodySchema = z.object({
  payload: z.record(z.string(), z.unknown()).optional(),
  assessedAt: z.string().datetime().optional(),
});

export const ListStructuredAssessmentsResponseSchema = z.object({
  assessments: z.array(StructuredAssessmentSchema),
});
