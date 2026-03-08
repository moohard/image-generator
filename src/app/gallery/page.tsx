'use client'

import { useState, useEffect, useCallback } from 'react'
import { Navigation } from '@/components/layout/Navigation'
import { GalleryGrid } from '@/components/gallery/GalleryGrid'
import { DownloadDialog } from '@/components/gallery/DownloadDialog'
import type { GenerationRecord } from '@/types/generation'

export default function GalleryPage() {
  const [records, setRecords] = useState<GenerationRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedRecord, setSelectedRecord] = useState<GenerationRecord | null>(null)
  const [downloadDialogOpen, setDownloadDialogOpen] = useState(false)

  const loadHistory = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/history?limit=50')
      if (res.ok) {
        const data = await res.json() as { records: GenerationRecord[] }
        setRecords(data.records)
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Galeri Gambar</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Semua gambar yang telah Anda buat
          </p>
        </div>
        <GalleryGrid
          records={records}
          isLoading={isLoading}
          onSelect={(record) => { setSelectedRecord(record); setDownloadDialogOpen(true) }}
        />
      </main>
      <DownloadDialog
        record={selectedRecord}
        open={downloadDialogOpen}
        onOpenChange={setDownloadDialogOpen}
      />
    </div>
  )
}
