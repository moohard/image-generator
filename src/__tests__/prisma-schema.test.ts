import { describe, it, expect } from 'vitest'
import { PrismaClient } from '@prisma/client'
import type { Generation } from '@prisma/client'

describe('Prisma Schema', () => {
  it('should import PrismaClient successfully', () => {
    expect(PrismaClient).toBeDefined()
  })

  it('should have Generation type available', () => {
    // TypeScript will error if Generation type doesn't exist
    // This verifies the schema was generated correctly
    const _generation: Generation = {
      id: 1,
      prompt: 'test prompt',
      enhancedPrompt: null,
      model: 'seedream-4-5-251128',
      aspectRatio: '1:1',
      quality: '2K',
      imagePath: '/uploads/test.png',
      originalUrl: null,
      revisedPrompt: null,
      referenceImagePath: null,
      width: null,
      height: null,
      createdAt: new Date(),
    }
    expect(_generation.id).toBe(1)
    expect(_generation.prompt).toBe('test prompt')
    expect(_generation.model).toBe('seedream-4-5-251128')
    expect(_generation.aspectRatio).toBe('1:1')
    expect(_generation.quality).toBe('2K')
  })

  it('should have all required fields in Generation model', () => {
    // Verify all fields exist via type checking
    type GenerationFields = Pick<
      Generation,
      | 'id'
      | 'prompt'
      | 'enhancedPrompt'
      | 'model'
      | 'aspectRatio'
      | 'quality'
      | 'imagePath'
      | 'originalUrl'
      | 'revisedPrompt'
      | 'referenceImagePath'
      | 'width'
      | 'height'
      | 'createdAt'
    >
    const _fields: GenerationFields = {} as GenerationFields
    expect(_fields).toBeDefined()
  })
})
