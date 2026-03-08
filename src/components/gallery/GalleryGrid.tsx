'use client'

import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import type { GenerationRecord } from '@/types/generation'

interface GalleryGridProps {
  records: GenerationRecord[]
  isLoading?: boolean
  onSelect?: (record: GenerationRecord) => void
}

export function GalleryGrid({ records, isLoading, onSelect }: GalleryGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="aspect-square rounded-lg" />
        ))}
      </div>
    )
  }

  if (records.length === 0) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <p className="text-lg font-medium">Belum ada gambar</p>
        <p className="text-sm mt-1">Buat gambar pertama Anda di halaman generator</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {records.map((record) => (
        <Card
          key={record.id}
          className="overflow-hidden cursor-pointer group border-border hover:border-primary/50 transition-colors"
          onClick={() => onSelect?.(record)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onSelect?.(record)}
        >
          <CardContent className="p-0">
            <div className="relative aspect-square bg-secondary">
              <Image
                src={`/uploads/${record.imagePath.split('/').pop()}`}
                alt={record.prompt}
                fill
                className="object-cover transition-transform group-hover:scale-105"
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              />
            </div>
            <div className="p-3 space-y-1">
              <p className="text-xs text-muted-foreground line-clamp-2">
                {record.enhancedPrompt ?? record.prompt}
              </p>
              <div className="flex items-center gap-1 flex-wrap">
                <Badge variant="outline" className="text-xs py-0">{record.quality}</Badge>
                <Badge variant="outline" className="text-xs py-0">{record.aspectRatio}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
