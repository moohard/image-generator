'use client'

import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { ImagePlus, X, AlertCircle } from 'lucide-react'

const MAX_FILE_SIZE_MB = 10
// MAX_FILES = 10 (reserved for future multi-upload)
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

interface ReferenceImageUploadProps {
  file: File | undefined
  onFileChange: (file: File | undefined) => void
}

export function ReferenceImageUpload({ file, onFileChange }: ReferenceImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string>('')

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return
    setError('')

    const selected = files[0]
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setError('Hanya mendukung format JPEG, PNG, dan WebP')
      return
    }
    if (selected.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`Ukuran file maks ${MAX_FILE_SIZE_MB}MB`)
      return
    }

    onFileChange(selected)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    handleFileSelect(e.dataTransfer.files)
  }

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">Gambar Referensi (Opsional)</Label>

      {!file ? (
        <div
          className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
          aria-label="Upload gambar referensi"
        >
          <ImagePlus className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">
            Klik atau seret gambar ke sini
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            JPEG, PNG, WebP — Maks {MAX_FILE_SIZE_MB}MB
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 border border-border">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{file.name}</p>
            <p className="text-xs text-muted-foreground">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
          <Badge variant="outline" className="text-xs shrink-0">
            {file.type.split('/')[1].toUpperCase()}
          </Badge>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 shrink-0"
            onClick={() => onFileChange(undefined)}
            aria-label="Hapus gambar referensi"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-destructive text-xs">
          <AlertCircle className="h-3 w-3" />
          <span>{error}</span>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_TYPES.join(',')}
        className="hidden"
        onChange={(e) => handleFileSelect(e.target.files)}
        aria-label="Input file gambar referensi"
      />
    </div>
  )
}
