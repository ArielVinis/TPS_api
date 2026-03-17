import { NotFoundError } from "../../errors";
import { prisma } from "../../lib/db";

export interface GetProtocolInput {
  protocolId: string;
}

export interface GetProtocolOutput {
  id: string;
  name: string;
  description: string | null;
  slug: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class GetProtocol {
  async execute(input: GetProtocolInput): Promise<GetProtocolOutput> {
    const protocol = await prisma.protocol.findUnique({
      where: { id: input.protocolId },
    });

    if (!protocol) {
      throw new NotFoundError("Protocolo não encontrado");
    }

    return {
      id: protocol.id,
      name: protocol.name,
      description: protocol.description,
      slug: protocol.slug,
      isActive: protocol.isActive,
      createdAt: protocol.createdAt,
      updatedAt: protocol.updatedAt,
    };
  }
}
