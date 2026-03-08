import { prisma } from '@/lib/prisma'
import type { GenerationRecord, CreateGenerationInput } from '@/types/generation'

export class HistoryRepository {
  async create(data: CreateGenerationInput): Promise<GenerationRecord> {
    return prisma.generation.create({ data })
  }

  async findAll(options?: { limit?: number; offset?: number }): Promise<GenerationRecord[]> {
    return prisma.generation.findMany({
      orderBy: { createdAt: 'desc' },
      take: options?.limit,
      skip: options?.offset,
    })
  }

  async findById(id: number): Promise<GenerationRecord | null> {
    return prisma.generation.findUnique({ where: { id } })
  }

  async count(): Promise<number> {
    return prisma.generation.count()
  }
}
