import { describe, it, expect, beforeEach, afterAll, vi } from 'vitest'
import { resolve } from 'path'

// Prisma v7: PrismaLibSql menerima config object { url }
// Setup mock SEBELUM import yang membutuhkan prisma
const DB_URL = `file:///${resolve('./prisma/dev.db')}`

vi.mock('@/lib/prisma', async () => {
  const { PrismaClient } = await import('@prisma/client')
  const { PrismaLibSql } = await import('@prisma/adapter-libsql')
  const { resolve: pathResolve } = await import('path')
  const dbUrl = `file:///${pathResolve('./prisma/dev.db')}`
  const p = new PrismaClient({ adapter: new PrismaLibSql({ url: dbUrl }) })
  return { prisma: p, default: p }
})

import { HistoryRepository } from './history'
import { PrismaClient } from '@prisma/client'
import { PrismaLibSql } from '@prisma/adapter-libsql'

// Buat test client terpisah untuk cleanup
const testPrisma = new PrismaClient({
  adapter: new PrismaLibSql({ url: DB_URL })
})

const repo = new HistoryRepository()

beforeEach(async () => {
  await testPrisma.generation.deleteMany()
})

afterAll(async () => {
  await testPrisma.$disconnect()
})

describe('HistoryRepository', () => {
  it('creates generation record with all fields', async () => {
    const record = await repo.create({
      prompt: 'test prompt',
      imagePath: '/uploads/test.png',
      model: 'seedream-4-5-251128',
      aspectRatio: '16:9',
      quality: '2K',
    })

    expect(record.id).toBeTypeOf('number')
    expect(record.prompt).toBe('test prompt')
    expect(record.imagePath).toBe('/uploads/test.png')
    expect(record.createdAt).toBeInstanceOf(Date)
  })

  it('findById returns created record', async () => {
    const created = await repo.create({ prompt: 'find me', imagePath: '/img.png' })
    const found = await repo.findById(created.id)
    expect(found).not.toBeNull()
    expect(found?.prompt).toBe('find me')
  })

  it('findById returns null for non-existent ID', async () => {
    const result = await repo.findById(99999)
    expect(result).toBeNull()
  })

  it('findAll returns records in descending order', async () => {
    await repo.create({ prompt: 'first', imagePath: '/1.png' })
    await new Promise(r => setTimeout(r, 10))
    await repo.create({ prompt: 'second', imagePath: '/2.png' })

    const records = await repo.findAll()
    expect(records.length).toBe(2)
    expect(records[0].prompt).toBe('second')
    expect(records[1].prompt).toBe('first')
  })

  it('findAll respects limit and offset', async () => {
    for (let i = 0; i < 5; i++) {
      await repo.create({ prompt: `item ${i}`, imagePath: `/img${i}.png` })
    }
    const page1 = await repo.findAll({ limit: 2, offset: 0 })
    const page2 = await repo.findAll({ limit: 2, offset: 2 })
    expect(page1.length).toBe(2)
    expect(page2.length).toBe(2)
    expect(page1[0].id).not.toBe(page2[0].id)
  })
})
