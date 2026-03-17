import z from "zod";

export const ErrorSchema = z.object({
  error: z.string(),
  code: z.string(),
});

// Domínio: Patient
export {
  CreatePatientBodySchema,
  ListPatientsQuerySchema,
  ListPatientsResponseSchema,
  PatientSchema,
  UpdatePatientBodySchema,
} from "./patient";

// Domínio: Protocol
export {
  ListProtocolsQuerySchema,
  ListProtocolsResponseSchema,
  ProtocolSchema,
} from "./protocol";

// Domínio: Assessment
export {
  CreateStructuredAssessmentBodySchema,
  ListStructuredAssessmentsResponseSchema,
  StructuredAssessmentSchema,
  UpdateStructuredAssessmentBodySchema,
} from "./assessment";

// Domínio: Observation
export {
  CreateUnstructuredObservationBodySchema,
  ListUnstructuredObservationsResponseSchema,
  UnstructuredObservationSchema,
  UpdateUnstructuredObservationBodySchema,
} from "./observation";

// Domínio: AI Response
export {
  AiResponseSchema,
  CreateAiResponseBodySchema,
  GenerateAiAnalysisBodySchema,
  ListAiResponsesResponseSchema,
} from "./aiResponse";
