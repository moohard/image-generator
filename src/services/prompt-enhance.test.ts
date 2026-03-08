import { describe, it, expect, vi } from 'vitest'
import { enhancePrompt } from './prompt-enhance'
import type { BytePlusClient } from './byteplus-client'

describe('enhancePrompt', () => {
  it('returns enhanced prompt from LLM', async () => {
    const mockClient = {
      chatCompletion: vi.fn().mockResolvedValue('A stunning detailed cat'),
    } as unknown as BytePlusClient

    const result = await enhancePrompt('a cat', mockClient)
    expect(result.enhancedPrompt).toBe('A stunning detailed cat')
  })

  it('calls chatCompletion with correct model', async () => {
    const mockClient = {
      chatCompletion: vi.fn().mockResolvedValue('Enhanced'),
    } as unknown as BytePlusClient

    await enhancePrompt('test', mockClient, 'seed-1-8-251228')
    expect(mockClient.chatCompletion).toHaveBeenCalledWith(
      expect.any(Array),
      'seed-1-8-251228'
    )
  })

  it('system message contains prompt engineer instruction', async () => {
    const mockClient = {
      chatCompletion: vi.fn().mockResolvedValue('Enhanced'),
    } as unknown as BytePlusClient

    await enhancePrompt('test', mockClient)
    const messages = (mockClient.chatCompletion as ReturnType<typeof vi.fn>).mock.calls[0][0]
    expect(messages[0].role).toBe('system')
    expect(messages[0].content).toContain('prompt engineer')
  })

  it('falls back to raw prompt when chatCompletion throws', async () => {
    const mockClient = {
      chatCompletion: vi.fn().mockRejectedValue(new Error('API error')),
    } as unknown as BytePlusClient

    const result = await enhancePrompt('original prompt', mockClient)
    expect(result.enhancedPrompt).toBe('original prompt')
  })
})
