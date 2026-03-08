'use client'

import { useState } from 'react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { Download, Loader2 } from 'lucide-react'
import type { GenerationRecord } from '@/types/generation'
import type { OutputFormat } from '@/types/api'

interface DownloadDialogProps {
  record: GenerationRecord | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DownloadDialog({ record, open, onOpenChange }: DownloadDialogProps) {
  const [format, setFormat] = useState<OutputFormat>('png')
  const [isDownloading, setIsDownloading] = useState(false)

  const handleDownload = async () => {
    if (!record) return
    setIsDownloading(true)
    try {
      const url = `/api/history/${record.id}/download?format=${format}`
      const response = await fetch(url)
      if (!response.ok) throw new Error('Download gagal')
      const blob = await response.blob()
      const downloadUrl = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = downloadUrl
      a.download = `generated-${record.id}.${format}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(downloadUrl)
      onOpenChange(false)
    } catch (err) {
      console.error('Download error:', err)
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Unduh Gambar</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Format Gambar</Label>
            <div className="flex gap-2">
              {(['png', 'jpeg', 'webp'] as OutputFormat[]).map((f) => (
                <Button
                  key={f}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setFormat(f)}
                  className={cn('flex-1 uppercase', format === f && 'bg-primary text-primary-foreground border-primary')}
                >
                  {f}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={handleDownload} disabled={isDownloading} className="gap-2">
            {isDownloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {isDownloading ? 'Mengunduh...' : 'Unduh'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
