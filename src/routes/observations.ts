import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import z from "zod";

import { NotFoundError } from "../errors";
import { getSessionOr401 } from "../lib/authHelpers";
import {
  CreateUnstructuredObservationBodySchema,
  ErrorSchema,
  ListUnstructuredObservationsResponseSchema,
  UnstructuredObservationSchema,
  UpdateUnstructuredObservationBodySchema,
} from "../schemas";
import {
  CreateUnstructuredObservation,
  GetUnstructuredObservation,
  ListUnstructuredObservations,
  UpdateUnstructuredObservation,
} from "../usecases/observation";

const patientIdParam = z.object({ patientId: z.string().uuid() });
const observationIdParam = z.object({
  patientId: z.string().uuid(),
  observationId: z.string().uuid(),
});

export const observationsRoutes = async (app: FastifyInstance) => {
  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/",
    schema: {
      operationId: "listUnstructuredObservations",
      tags: ["Observations"],
      summary: "Listar observações não estruturadas do paciente",
      params: patientIdParam,
      response: {
        200: ListUnstructuredObservationsResponseSchema,
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      try {
        const useCase = new ListUnstructuredObservations();
        const result = await useCase.execute({
          userId: session.user.id,
          patientId: request.params.patientId,
        });
        return reply.status(200).send(result);
      } catch (error) {
        if (error instanceof NotFoundError) {
          return reply.status(404).send({ error: error.message, code: "NOT_FOUND" });
        }
        throw error;
      }
    },
  });

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "POST",
    url: "/",
    schema: {
      operationId: "createUnstructuredObservation",
      tags: ["Observations"],
      summary: "Criar observação não estruturada",
      params: patientIdParam,
      body: CreateUnstructuredObservationBodySchema,
      response: {
        201: UnstructuredObservationSchema,
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      try {
        const useCase = new CreateUnstructuredObservation();
        const result = await useCase.execute({
          userId: session.user.id,
          patientId: request.params.patientId,
          content: request.body.content,
          observedAt: new Date(request.body.observedAt),
          tags: request.body.tags ?? null,
        });
        return reply.status(201).send(result);
      } catch (error) {
        if (error instanceof NotFoundError) {
          return reply.status(404).send({ error: error.message, code: "NOT_FOUND" });
        }
        throw error;
      }
    },
  });

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/:observationId",
    schema: {
      operationId: "getUnstructuredObservation",
      tags: ["Observations"],
      summary: "Obter observação por ID",
      params: observationIdParam,
      response: {
        200: UnstructuredObservationSchema,
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      try {
        const useCase = new GetUnstructuredObservation();
        const result = await useCase.execute({
          userId: session.user.id,
          patientId: request.params.patientId,
          observationId: request.params.observationId,
        });
        return reply.status(200).send(result);
      } catch (error) {
        if (error instanceof NotFoundError) {
          return reply.status(404).send({ error: error.message, code: "NOT_FOUND" });
        }
        throw error;
      }
    },
  });

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "PATCH",
    url: "/:observationId",
    schema: {
      operationId: "updateUnstructuredObservation",
      tags: ["Observations"],
      summary: "Atualizar observação não estruturada",
      params: observationIdParam,
      body: UpdateUnstructuredObservationBodySchema,
      response: {
        200: UnstructuredObservationSchema,
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      try {
        const useCase = new UpdateUnstructuredObservation();
        const result = await useCase.execute({
          userId: session.user.id,
          patientId: request.params.patientId,
          observationId: request.params.observationId,
          content: request.body.content,
          observedAt: request.body.observedAt
            ? new Date(request.body.observedAt)
            : undefined,
          tags: request.body.tags,
        });
        return reply.status(200).send(result);
      } catch (error) {
        if (error instanceof NotFoundError) {
          return reply.status(404).send({ error: error.message, code: "NOT_FOUND" });
        }
        throw error;
      }
    },
  });
};
