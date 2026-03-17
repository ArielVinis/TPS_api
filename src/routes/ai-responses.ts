import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import z from "zod";

import { NotFoundError } from "../errors";
import { getSessionOr401 } from "../lib/authHelpers";
import { env } from "../lib/env";
import { checkRateLimit } from "../lib/rateLimit";
import {
  AiResponseSchema,
  CreateAiResponseBodySchema,
  ErrorSchema,
  GenerateAiAnalysisBodySchema,
  ListAiResponsesResponseSchema,
} from "../schemas";
import {
  CreateAiResponse,
  GenerateAiAnalysis,
  GetAiResponse,
  ListAiResponses,
} from "../usecases/ai";

const patientIdParam = z.object({ patientId: z.string().uuid() });
const aiResponseIdParam = z.object({
  patientId: z.string().uuid(),
  aiResponseId: z.string().uuid(),
});

export const aiResponsesRoutes = async (app: FastifyInstance) => {
  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/",
    schema: {
      operationId: "listAiResponses",
      tags: ["AI Responses"],
      summary: "Listar respostas da IA do paciente",
      params: patientIdParam,
      response: {
        200: ListAiResponsesResponseSchema,
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      try {
        const useCase = new ListAiResponses();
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
    url: "/generate",
    schema: {
      operationId: "generateAiAnalysis",
      tags: ["AI Responses"],
      summary:
        "Gerar análise com IA (hipóteses, atividades, escalas) a partir dos dados do paciente",
      params: patientIdParam,
      body: GenerateAiAnalysisBodySchema.optional(),
      response: {
        201: AiResponseSchema,
        401: ErrorSchema,
        404: ErrorSchema,
        429: ErrorSchema,
        502: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      const limitPerMinute = env.AI_GENERATE_RATE_LIMIT_PER_MINUTE;
      if (limitPerMinute > 0) {
        const result = checkRateLimit(
          `ai:generate:${session.user.id}`,
          limitPerMinute,
          60 * 1000,
        );
        if (!result.allowed) {
          if (result.retryAfterSeconds != null) {
            reply.header("Retry-After", String(result.retryAfterSeconds));
          }
          return reply.status(429).send({
            error: `Limite de gerações por minuto atingido (${limitPerMinute}). Tente novamente em alguns instantes.`,
            code: "RATE_LIMIT_EXCEEDED",
          });
        }
      }

      try {
        const body = request.body ?? {};
        const useCase = new GenerateAiAnalysis();
        const result = await useCase.execute({
          userId: session.user.id,
          patientId: request.params.patientId,
          assessmentIds: body.assessmentIds,
          observationIds: body.observationIds,
        });
        return reply.status(201).send(result);
      } catch (error) {
        if (error instanceof NotFoundError) {
          return reply
            .status(404)
            .send({ error: error.message, code: "NOT_FOUND" });
        }
        app.log.error(error);
        const err = error as Error;
        const msg = String(err?.message ?? "");
        const name = String(err?.name ?? "");
        const isAiError =
          name.includes("API") ||
          name.includes("AI") ||
          name.includes("LoadAPIKey") ||
          msg.includes("rate") ||
          msg.includes("quota") ||
          msg.includes("429") ||
          msg.includes("503");
        if (isAiError) {
          return reply.status(502).send({
            error:
              "Serviço de IA temporariamente indisponível. Tente novamente em instantes.",
            code: "AI_SERVICE_ERROR",
          });
        }
        throw error;
      }
    },
  });

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "POST",
    url: "/",
    schema: {
      operationId: "createAiResponse",
      tags: ["AI Responses"],
      summary:
        "Registrar resposta da IA manualmente (hipóteses, atividades, escalas)",
      params: patientIdParam,
      body: CreateAiResponseBodySchema,
      response: {
        201: AiResponseSchema,
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      try {
        const useCase = new CreateAiResponse();
        const result = await useCase.execute({
          userId: session.user.id,
          patientId: request.params.patientId,
          hypotheses: request.body.hypotheses,
          activitiesJson: request.body.activitiesJson ?? null,
          scalesJson: request.body.scalesJson ?? null,
          inputSummary: request.body.inputSummary ?? null,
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
    url: "/:aiResponseId",
    schema: {
      operationId: "getAiResponse",
      tags: ["AI Responses"],
      summary: "Obter resposta da IA por ID",
      params: aiResponseIdParam,
      response: {
        200: AiResponseSchema,
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      try {
        const useCase = new GetAiResponse();
        const result = await useCase.execute({
          userId: session.user.id,
          patientId: request.params.patientId,
          aiResponseId: request.params.aiResponseId,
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
