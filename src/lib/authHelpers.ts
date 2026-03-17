import { fromNodeHeaders } from "better-auth/node";
import type { FastifyReply, FastifyRequest } from "fastify";

import { auth } from "./auth";

export type AuthSession = NonNullable<
  Awaited<ReturnType<typeof auth.api.getSession>>
>;

/**
 * Obtém a sessão do usuário. Se não houver sessão válida, envia 401 e retorna null.
 * Use em todas as rotas que exigem autenticação (profissional logado).
 */
export async function getSessionOr401(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<AuthSession | null> {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
  });
  if (!session) {
    reply.status(401).send({
      error: "Não autorizado",
      code: "UNAUTHORIZED",
    });
    return null;
  }
  return session;
}
