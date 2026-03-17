import { prisma } from "../../lib/db";

export interface ListProtocolsInput {
  activeOnly?: boolean;
}

export interface ListProtocolsOutputItem {
  id: string;
  name: string;
  description: string | null;
  slug: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListProtocolsOutput {
  protocols: ListProtocolsOutputItem[];
}

export class ListProtocols {
  async execute(input: ListProtocolsInput = {}): Promise<ListProtocolsOutput> {
    const where: { isActive?: boolean } = {};
    if (input.activeOnly === true) {
      where.isActive = true;
    }

    const protocols = await prisma.protocol.findMany({
      where,
      orderBy: { name: "asc" },
    });

    return {
      protocols: protocols.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        slug: p.slug,
        isActive: p.isActive,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      })),
    };
  }
}
