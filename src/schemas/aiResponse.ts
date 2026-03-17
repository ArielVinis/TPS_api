import z from "zod";

export const AiResponseSchema = z.object({
  id: z.string().uuid(),
  patientId: z.string().uuid(),
  inputSummary: z.string().nullable(),
  hypotheses: z.string(),
  activitiesJson: z.string().nullable(),
  scalesJson: z.string().nullable(),
  createdAt: z.coerce.date(),
});

export const CreateAiResponseBodySchema = z.object({
  hypotheses: z.string().trim().min(1, "Hipóteses são obrigatórias"),
  activitiesJson: z.string().trim().optional().nullable(),
  scalesJson: z.string().trim().optional().nullable(),
  inputSummary: z.string().trim().optional().nullable(),
});

export const GenerateAiAnalysisBodySchema = z.object({
  assessmentIds: z.array(z.string().uuid()).optional(),
  observationIds: z.array(z.string().uuid()).optional(),
});

export const ListAiResponsesResponseSchema = z.object({
  aiResponses: z.array(AiResponseSchema),
});
