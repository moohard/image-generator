import { mkdir, readFile, writeFile } from 'fs/promises'
import { existsSync } from 'fs'
import { join } from 'path'
import { randomUUID } from 'crypto'
import sharp from 'sharp'
import type { OutputFormat } from '@/types/api'

export interface StorageService {
  saveImage(buffer: Buffer, filename: string): Promise<string>
  getImage(filePath: string): Promise<Buffer>
  convertFormat(buffer: Buffer, format: OutputFormat, quality?: number): Promise<Buffer>
  ensureUploadDir(): Promise<void>
}

export class LocalStorageService implements StorageService {
  constructor(private readonly uploadDir: string = 'uploads') {}

  async ensureUploadDir(): Promise<void> {
    if (!existsSync(this.uploadDir)) {
      await mkdir(this.uploadDir, { recursive: true })
    }
  }

  async saveImage(buffer: Buffer, filename: string): Promise<string> {
    await this.ensureUploadDir()
    const ext = filename.split('.').pop() ?? 'png'
    const uniqueName = `${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`
    const filePath = join(this.uploadDir, uniqueName)
    await writeFile(filePath, buffer)
    return filePath
  }

  async getImage(filePath: string): Promise<Buffer> {
    return readFile(filePath)
  }

  async convertFormat(buffer: Buffer, format: OutputFormat, quality?: number): Promise<Buffer> {
    const instance = sharp(buffer)
    switch (format) {
      case 'jpeg':
        return instance.jpeg({ quality: quality ?? 85 }).toBuffer()
      case 'webp':
        return instance.webp({ quality: quality ?? 80 }).toBuffer()
      case 'png':
      default:
        return instance.png({ compressionLevel: 6 }).toBuffer()
    }
  }
}
