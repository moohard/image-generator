// === BytePlus API Request Types ===

export type AspectRatio = 'auto' | '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '4:5' | '5:4' | '9:16' | '16:9' | '21:9'
export type Quality = '1K' | '2K' | '4K'
export type OutputFormat = 'png' | 'jpeg' | 'webp'

export interface ImageGenerationRequest {
  prompt: string
  model?: string
  size?: Quality
  aspectRatio?: AspectRatio
  responseFormat?: 'url' | 'b64_json'
  watermark?: boolean
  image?: string // base64 for img2img
  n?: number
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

// === BytePlus API Response Types ===

export interface ImageGenerationData {
  url: string
  revised_prompt?: string
}

export interface ImageGenerationResponse {
  created: number
  data: ImageGenerationData[]
}

export interface ChatCompletionChoice {
  message: ChatMessage
  finish_reason: string
  index: number
}

export interface ChatCompletionResponse {
  id: string
  choices: ChatCompletionChoice[]
  model: string
  created: number
}

// === Prompt Enhancement Types ===

export interface PromptEnhanceRequest {
  prompt: string
}

export interface PromptEnhanceResponse {
  enhancedPrompt: string
}
