import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import z from "zod";

import { NotFoundError } from "../errors";
import { getSessionOr401 } from "../lib/authHelpers";
import {
  CreateStructuredAssessmentBodySchema,
  ErrorSchema,
  ListStructuredAssessmentsResponseSchema,
  StructuredAssessmentSchema,
  UpdateStructuredAssessmentBodySchema,
} from "../schemas";
import {
  CreateStructuredAssessment,
  GetStructuredAssessment,
  ListStructuredAssessments,
  UpdateStructuredAssessment,
} from "../usecases/assessment";

const patientIdParam = z.object({ patientId: z.string().uuid() });
const assessmentIdParam = z.object({
  patientId: z.string().uuid(),
  assessmentId: z.string().uuid(),
});

export const assessmentsRoutes = async (app: FastifyInstance) => {
  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/",
    schema: {
      operationId: "listStructuredAssessments",
      tags: ["Assessments"],
      summary: "Listar avaliações estruturadas do paciente",
      params: patientIdParam,
      response: {
        200: ListStructuredAssessmentsResponseSchema,
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      try {
        const useCase = new ListStructuredAssessments();
        const result = await useCase.execute({
          userId: session.user.id,
          patientId: request.params.patientId,
        });
        return reply.status(200).send(result);
      } catch (error) {
        if (error instanceof NotFoundError) {
          return reply
            .status(404)
            .send({ error: error.message, code: "NOT_FOUND" });
        }
        throw error;
      }
    },
  });

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "POST",
    url: "/",
    schema: {
      operationId: "createStructuredAssessment",
      tags: ["Assessments"],
      summary: "Criar avaliação estruturada",
      params: patientIdParam,
      body: CreateStructuredAssessmentBodySchema,
      response: {
        201: StructuredAssessmentSchema.omit({ protocolName: true }),
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      try {
        const useCase = new CreateStructuredAssessment();
        const result = await useCase.execute({
          userId: session.user.id,
          patientId: request.params.patientId,
          protocolId: request.body.protocolId,
          payload: request.body.payload as object,
          assessedAt: new Date(request.body.assessedAt),
        });
        return reply.status(201).send(result);
      } catch (error) {
        if (error instanceof NotFoundError) {
          return reply
            .status(404)
            .send({ error: error.message, code: "NOT_FOUND" });
        }
        throw error;
      }
    },
  });

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/:assessmentId",
    schema: {
      operationId: "getStructuredAssessment",
      tags: ["Assessments"],
      summary: "Obter avaliação estruturada por ID",
      params: assessmentIdParam,
      response: {
        200: StructuredAssessmentSchema,
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      try {
        const useCase = new GetStructuredAssessment();
        const result = await useCase.execute({
          userId: session.user.id,
          patientId: request.params.patientId,
          assessmentId: request.params.assessmentId,
        });
        return reply.status(200).send(result);
      } catch (error) {
        if (error instanceof NotFoundError) {
          return reply
            .status(404)
            .send({ error: error.message, code: "NOT_FOUND" });
        }
        throw error;
      }
    },
  });

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "PATCH",
    url: "/:assessmentId",
    schema: {
      operationId: "updateStructuredAssessment",
      tags: ["Assessments"],
      summary: "Atualizar avaliação estruturada",
      params: assessmentIdParam,
      body: UpdateStructuredAssessmentBodySchema,
      response: {
        200: StructuredAssessmentSchema.omit({ protocolName: true }),
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      try {
        const useCase = new UpdateStructuredAssessment();
        const result = await useCase.execute({
          userId: session.user.id,
          patientId: request.params.patientId,
          assessmentId: request.params.assessmentId,
          payload: request.body.payload as object | undefined,
          assessedAt: request.body.assessedAt
            ? new Date(request.body.assessedAt)
            : undefined,
        });
        return reply.status(200).send(result);
      } catch (error) {
        if (error instanceof NotFoundError) {
          return reply
            .status(404)
            .send({ error: error.message, code: "NOT_FOUND" });
        }
        throw error;
      }
    },
  });
};
