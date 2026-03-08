import { z } from 'zod'

const envSchema = z.object({
  ARK_API_KEY: z.string().min(1, 'ARK_API_KEY wajib diisi'),
  ARK_BASE_URL: z.string().url().default('https://ark.ap-southeast.bytepluses.com/api/v3'),
  IMAGE_MODEL: z.string().default('seedream-4-5-251128'),
  ENHANCE_MODEL: z.string().default('seed-1-8-251228'),
  UPLOAD_DIR: z.string().default('uploads'),
  MAX_FILE_SIZE_MB: z.coerce.number().default(10),
  MAX_REFERENCE_IMAGES: z.coerce.number().default(10),
})

export type Config = z.infer<typeof envSchema>

// Lazy config — hanya parse saat dipanggil (bukan saat import)
let _config: Config | null = null

export function getConfig(): Config {
  if (!_config) {
    _config = envSchema.parse(process.env)
  }
  return _config
}

// Export untuk testing — reset config
export function _resetConfig() {
  _config = null
}
