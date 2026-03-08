import type { ImageGenerationRequest, ImageGenerationResponse, ChatMessage, ChatCompletionResponse } from '@/types/api'

export class BytePlusApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly retryable: boolean = false
  ) {
    super(message)
    this.name = 'BytePlusApiError'
  }
}

export class BytePlusClient {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string
  ) {}

  async generateImage(params: ImageGenerationRequest): Promise<ImageGenerationResponse> {
    const body = {
      model: params.model ?? 'seedream-4-5-251128',
      prompt: params.prompt,
      size: params.size ?? '2K',
      aspect_ratio: params.aspectRatio ?? '1:1',
      response_format: params.responseFormat ?? 'url',
      watermark: params.watermark ?? false,
      n: params.n ?? 1,
      ...(params.image ? { image: params.image } : {}),
    }

    const response = await fetch(`${this.baseUrl}/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      const retryable = response.status === 429
      let message = `BytePlus API error: ${response.status}`
      try {
        const errorBody = await response.json() as { error?: { message?: string } }
        if (errorBody.error?.message) message = errorBody.error.message
      } catch { /* ignore parse error */ }
      throw new BytePlusApiError(response.status, message, retryable)
    }

    return response.json() as Promise<ImageGenerationResponse>
  }

  async chatCompletion(messages: ChatMessage[], model?: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: model ?? 'seed-1-8-251228',
        messages,
      }),
    })

    if (!response.ok) {
      const retryable = response.status === 429
      let message = `BytePlus chat error: ${response.status}`
      try {
        const errorBody = await response.json() as { error?: { message?: string } }
        if (errorBody.error?.message) message = errorBody.error.message
      } catch { /* ignore parse error */ }
      throw new BytePlusApiError(response.status, message, retryable)
    }

    const data = await response.json() as ChatCompletionResponse
    return data.choices[0].message.content
  }
}
