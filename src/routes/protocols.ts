import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import z from "zod";

import { NotFoundError } from "../errors";
import { getSessionOr401 } from "../lib/authHelpers";
import {
  ErrorSchema,
  ListProtocolsQuerySchema,
  ListProtocolsResponseSchema,
  ProtocolSchema,
} from "../schemas";
import { GetProtocol, ListProtocols } from "../usecases/protocol";

export const protocolsRoutes = async (app: FastifyInstance) => {
  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/",
    schema: {
      operationId: "listProtocols",
      tags: ["Protocols"],
      summary: "Listar protocolos (tipos de avaliação)",
      querystring: ListProtocolsQuerySchema,
      response: {
        200: ListProtocolsResponseSchema,
        401: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      const useCase = new ListProtocols();
      const result = await useCase.execute({
        activeOnly: request.query?.activeOnly,
      });
      return reply.status(200).send(result);
    },
  });

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/:protocolId",
    schema: {
      operationId: "getProtocol",
      tags: ["Protocols"],
      summary: "Obter protocolo por ID",
      params: z.object({ protocolId: z.string().uuid() }),
      response: {
        200: ProtocolSchema,
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      try {
        const useCase = new GetProtocol();
        const result = await useCase.execute({
          protocolId: request.params.protocolId,
        });
        return reply.status(200).send(result);
      } catch (error) {
        if (error instanceof NotFoundError) {
          return reply.status(404).send({
            error: error.message,
            code: "NOT_FOUND",
          });
        }
        throw error;
      }
    },
  });
};
