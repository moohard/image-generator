import { PrismaClient } from '@prisma/client'
import { PrismaLibSql } from '@prisma/adapter-libsql'
import { resolve } from 'path'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

function resolveDbUrl(rawUrl?: string): string {
  const url = rawUrl ?? `file:///${resolve('./prisma/dev.db')}`
  // PrismaLibSql v7 needs absolute file:/// URL format
  if (url.startsWith('file:./') || url.startsWith('file:../')) {
    return `file:///${resolve(url.replace('file:', ''))}`
  }
  if (url.startsWith('file://') && !url.startsWith('file:///')) {
    return url.replace('file://', 'file:///')
  }
  return url
}

function createPrismaClient() {
  // Prisma v7: PrismaLibSql accepts config object { url }, not createClient() instance
  const adapter = new PrismaLibSql({ url: resolveDbUrl(process.env.DATABASE_URL) })
  return new PrismaClient({ adapter })
}

export const prisma = globalForPrisma.prisma || createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma
