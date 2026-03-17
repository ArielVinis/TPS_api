import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import z from "zod";

import { NotFoundError } from "../errors";
import { getSessionOr401 } from "../lib/authHelpers";
import {
  CreatePatientBodySchema,
  ErrorSchema,
  ListPatientsQuerySchema,
  ListPatientsResponseSchema,
  PatientSchema,
  UpdatePatientBodySchema,
} from "../schemas";
import {
  CreatePatient,
  GetPatient,
  ListPatients,
  UpdatePatient,
} from "../usecases/patient";

export const patientsRoutes = async (app: FastifyInstance) => {
  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/",
    schema: {
      operationId: "listPatients",
      tags: ["Patients"],
      summary: "Listar pacientes do profissional",
      querystring: ListPatientsQuerySchema,
      response: {
        200: ListPatientsResponseSchema,
        401: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      const useCase = new ListPatients();
      const result = await useCase.execute({
        userId: session.user.id,
        activeOnly: request.query?.activeOnly,
      });
      return reply.status(200).send(result);
    },
  });

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "POST",
    url: "/",
    schema: {
      operationId: "createPatient",
      tags: ["Patients"],
      summary: "Criar paciente",
      body: CreatePatientBodySchema,
      response: {
        201: PatientSchema,
        401: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      const useCase = new CreatePatient();
      const result = await useCase.execute({
        userId: session.user.id,
        name: request.body.name,
        notes: request.body.notes ?? null,
      });
      return reply.status(201).send(result);
    },
  });

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/:patientId",
    schema: {
      operationId: "getPatient",
      tags: ["Patients"],
      summary: "Obter paciente por ID",
      params: z.object({ patientId: z.string().uuid() }),
      response: {
        200: PatientSchema,
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      try {
        const useCase = new GetPatient();
        const result = await useCase.execute({
          userId: session.user.id,
          patientId: request.params.patientId,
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

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "PATCH",
    url: "/:patientId",
    schema: {
      operationId: "updatePatient",
      tags: ["Patients"],
      summary: "Atualizar paciente",
      params: z.object({ patientId: z.string().uuid() }),
      body: UpdatePatientBodySchema,
      response: {
        200: PatientSchema,
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      const session = await getSessionOr401(request, reply);
      if (!session) return;

      try {
        const useCase = new UpdatePatient();
        const result = await useCase.execute({
          userId: session.user.id,
          patientId: request.params.patientId,
          name: request.body.name,
          notes: request.body.notes,
          isActive: request.body.isActive,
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
