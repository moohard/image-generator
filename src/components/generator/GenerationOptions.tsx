'use client'

import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { AspectRatio, Quality, OutputFormat } from '@/types/api'

const ASPECT_RATIOS: { value: AspectRatio; label: string }[] = [
  { value: '1:1', label: '1:1' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
  { value: '4:3', label: '4:3' },
  { value: '3:4', label: '3:4' },
  { value: '3:2', label: '3:2' },
  { value: '2:3', label: '2:3' },
  { value: '4:5', label: '4:5' },
  { value: '5:4', label: '5:4' },
  { value: '21:9', label: '21:9' },
  { value: 'auto', label: 'Otomatis' },
]

interface GenerationOptionsProps {
  aspectRatio: AspectRatio
  onAspectRatioChange: (value: AspectRatio) => void
  quality: Quality
  onQualityChange: (value: Quality) => void
  outputFormat: OutputFormat
  onOutputFormatChange: (value: OutputFormat) => void
}

export function GenerationOptions({
  aspectRatio,
  onAspectRatioChange,
  quality,
  onQualityChange,
  outputFormat,
  onOutputFormatChange,
}: GenerationOptionsProps) {
  return (
    <div className="space-y-4">
      {/* Aspect Ratio */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">Rasio Aspek</Label>
        <Select value={aspectRatio} onValueChange={(v) => onAspectRatioChange(v as AspectRatio)}>
          <SelectTrigger className="bg-secondary/50 border-border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ASPECT_RATIOS.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Quality */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">Kualitas</Label>
        <div className="flex gap-2">
          {(['1K', '2K', '4K'] as Quality[]).map((q) => (
            <Button
              key={q}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onQualityChange(q)}
              className={cn('flex-1', quality === q && 'bg-primary text-primary-foreground border-primary')}
            >
              {q}
            </Button>
          ))}
        </div>
      </div>

      {/* Output Format */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">Format Unduhan</Label>
        <div className="flex gap-2">
          {(['png', 'jpeg', 'webp'] as OutputFormat[]).map((f) => (
            <Button
              key={f}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOutputFormatChange(f)}
              className={cn('flex-1 uppercase text-xs', outputFormat === f && 'bg-primary text-primary-foreground border-primary')}
            >
              {f}
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}
