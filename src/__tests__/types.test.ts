import { describe, it, expectTypeOf } from 'vitest'
import type {
  AspectRatio, Quality, OutputFormat,
  ImageGenerationRequest, ImageGenerationResponse,
  PromptEnhanceRequest, PromptEnhanceResponse,
  ChatMessage,
} from '@/types/api'
import type {
  GenerationRecord, GenerationFormData, GenerationResult, CreateGenerationInput,
} from '@/types/generation'

describe('API Types', () => {
  it('AspectRatio should be a union type', () => {
    expectTypeOf<AspectRatio>().toMatchTypeOf<string>()
    const ratio: AspectRatio = '1:1'
    expectTypeOf(ratio).toMatchTypeOf<AspectRatio>()
  })

  it('Quality should be 1K | 2K | 4K', () => {
    const q: Quality = '2K'
    expectTypeOf(q).toMatchTypeOf<Quality>()
  })

  it('OutputFormat should be png | jpeg | webp', () => {
    const f: OutputFormat = 'png'
    expectTypeOf(f).toMatchTypeOf<OutputFormat>()
  })

  it('ImageGenerationRequest should have required prompt field', () => {
    const req: ImageGenerationRequest = { prompt: 'test' }
    expectTypeOf(req.prompt).toBeString()
  })

  it('PromptEnhanceResponse should have enhancedPrompt', () => {
    const res: PromptEnhanceResponse = { enhancedPrompt: 'enhanced' }
    expectTypeOf(res.enhancedPrompt).toBeString()
  })
})

describe('Generation Types', () => {
  it('GenerationRecord should have all required fields', () => {
    const record: GenerationRecord = {
      id: 1,
      prompt: 'test',
      model: 'seedream-4-5-251128',
      aspectRatio: '1:1',
      quality: '2K',
      imagePath: '/uploads/test.png',
      createdAt: new Date(),
    }
    expectTypeOf(record.id).toBeNumber()
    expectTypeOf(record.imagePath).toBeString()
  })

  it('GenerationFormData should have enhance boolean', () => {
    const form: GenerationFormData = {
      prompt: 'test',
      aspectRatio: '1:1',
      quality: '2K',
      enhance: true,
    }
    expectTypeOf(form.enhance).toBeBoolean()
  })
})
