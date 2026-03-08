import type { AspectRatio, Quality, OutputFormat } from './api'

export interface GenerationRecord {
  id: number
  prompt: string
  enhancedPrompt?: string | null
  model: string
  aspectRatio: string
  quality: string
  imagePath: string
  originalUrl?: string | null
  revisedPrompt?: string | null
  referenceImagePath?: string | null
  width?: number | null
  height?: number | null
  createdAt: Date
}

export interface GenerationFormData {
  prompt: string
  aspectRatio: AspectRatio
  quality: Quality
  enhance: boolean
  referenceImage?: File
  outputFormat?: OutputFormat
}

export interface GenerationResult {
  imagePath: string
  revisedPrompt?: string
  originalUrl?: string
  width?: number
  height?: number
}

export interface CreateGenerationInput {
  prompt: string
  enhancedPrompt?: string
  model?: string
  aspectRatio?: string
  quality?: string
  imagePath: string
  originalUrl?: string
  revisedPrompt?: string
  referenceImagePath?: string
  width?: number
  height?: number
}
