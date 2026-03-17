import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import z from "zod";

import { getSessionOr401 } from "../lib/authHelpers";
import { ErrorSchema } from "../schemas";

const MeSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  image: z.string().nullable(),
});

export const meRoutes = async (app: FastifyInstance) => {
  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/",
    schema: {
      operationId: "getMe",
      tags: ["Me"],
      summary: "Dados do profissional logado",
      response: {
        200: MeSchema,
        401: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      return reply.status(200).send({
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
      });
    },
  });
};
