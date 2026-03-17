import z from "zod";

export const ProtocolSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  slug: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const ListProtocolsQuerySchema = z.object({
  activeOnly: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export const ListProtocolsResponseSchema = z.object({
  protocols: z.array(ProtocolSchema),
});
