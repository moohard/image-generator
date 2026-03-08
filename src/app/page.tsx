'use client'

import { useState, useCallback } from 'react'
import { Navigation } from '@/components/layout/Navigation'
import { PromptInput } from '@/components/generator/PromptInput'
import { GenerationOptions } from '@/components/generator/GenerationOptions'
import { ReferenceImageUpload } from '@/components/generator/ReferenceImageUpload'
import { PromptTemplates } from '@/components/generator/PromptTemplates'
import { GalleryGrid } from '@/components/gallery/GalleryGrid'
import { DownloadDialog } from '@/components/gallery/DownloadDialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Wand2, Loader2, ImageIcon } from 'lucide-react'
import Image from 'next/image'
import type { AspectRatio, Quality, OutputFormat } from '@/types/api'
import type { GenerationRecord } from '@/types/generation'

export default function HomePage() {
  // Form state
  const [prompt, setPrompt] = useState('')
  const [enhance, setEnhance] = useState(true)
  const [enhancedPrompt, setEnhancedPrompt] = useState('')
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1')
  const [quality, setQuality] = useState<Quality>('2K')
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('png')
  const [referenceImage, setReferenceImage] = useState<File | undefined>()

  // UI state
  const [isGenerating, setIsGenerating] = useState(false)
  const [isEnhancing, setIsEnhancing] = useState(false)
  const [generatedImage, setGeneratedImage] = useState<string | null>(null)
  const [error, setError] = useState<string>('')
  const [history, setHistory] = useState<GenerationRecord[]>([])
  const [isLoadingHistory, setIsLoadingHistory] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState<GenerationRecord | null>(null)
  const [downloadDialogOpen, setDownloadDialogOpen] = useState(false)

  const handleEnhance = useCallback(async () => {
    if (!prompt.trim()) return
    setIsEnhancing(true)
    setError('')
    try {
      const res = await fetch('/api/prompt/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })
      if (!res.ok) {
        const data = await res.json() as { error: string }
        throw new Error(data.error)
      }
      const data = await res.json() as { enhancedPrompt: string }
      setEnhancedPrompt(data.enhancedPrompt)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperkuat prompt')
    } finally {
      setIsEnhancing(false)
    }
  }, [prompt])

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Masukkan prompt terlebih dahulu')
      return
    }
    setIsGenerating(true)
    setError('')

    try {
      let referenceImageBase64: string | undefined
      if (referenceImage) {
        const buffer = await referenceImage.arrayBuffer()
        const bytes = new Uint8Array(buffer)
        let binary = ''
        for (const byte of bytes) binary += String.fromCharCode(byte)
        referenceImageBase64 = btoa(binary)
      }

      const res = await fetch('/api/generations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          aspectRatio,
          quality,
          enhance,
          referenceImageBase64,
        }),
      })

      if (!res.ok) {
        const data = await res.json() as { error: string }
        throw new Error(data.error)
      }

      const data = await res.json() as { id: number; imagePath: string; prompt: string; enhancedPrompt?: string; createdAt: string }
      setGeneratedImage(data.imagePath)
      if (data.enhancedPrompt) setEnhancedPrompt(data.enhancedPrompt)

      // Refresh history
      loadHistory()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghasilkan gambar')
    } finally {
      setIsGenerating(false)
    }
  }

  const loadHistory = useCallback(async () => {
    setIsLoadingHistory(true)
    try {
      const res = await fetch('/api/history?limit=20')
      if (res.ok) {
        const data = await res.json() as { records: GenerationRecord[] }
        setHistory(data.records)
      }
    } catch {
      // ignore
    } finally {
      setIsLoadingHistory(false)
    }
  }, [])

  const handleSelectRecord = (record: GenerationRecord) => {
    setSelectedRecord(record)
    setDownloadDialogOpen(true)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="container mx-auto px-4 py-6 max-w-7xl">
        <Tabs defaultValue="generator" className="space-y-6">
          <TabsList className="bg-secondary">
            <TabsTrigger value="generator" className="gap-2">
              <Wand2 className="h-4 w-4" />
              Generator
            </TabsTrigger>
            <TabsTrigger value="gallery" className="gap-2" onClick={loadHistory}>
              <ImageIcon className="h-4 w-4" />
              Galeri
            </TabsTrigger>
          </TabsList>

          {/* Generator Tab */}
          <TabsContent value="generator" className="space-y-0">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Panel — Controls */}
              <div className="lg:col-span-1 space-y-4">
                <Card className="border-border">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-base">Pengaturan Generator</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <PromptInput
                      value={prompt}
                      onChange={setPrompt}
                      enhance={enhance}
                      onEnhanceToggle={setEnhance}
                      onEnhance={handleEnhance}
                      isEnhancing={isEnhancing}
                      enhancedPrompt={enhancedPrompt}
                    />

                    <Separator />

                    <GenerationOptions
                      aspectRatio={aspectRatio}
                      onAspectRatioChange={setAspectRatio}
                      quality={quality}
                      onQualityChange={setQuality}
                      outputFormat={outputFormat}
                      onOutputFormatChange={setOutputFormat}
                    />

                    <Separator />

                    <ReferenceImageUpload
                      file={referenceImage}
                      onFileChange={setReferenceImage}
                    />

                    {error && (
                      <p className="text-sm text-destructive">{error}</p>
                    )}

                    <Button
                      onClick={handleGenerate}
                      disabled={isGenerating || !prompt.trim()}
                      className="w-full gap-2"
                      size="lg"
                    >
                      {isGenerating ? (
                        <><Loader2 className="h-4 w-4 animate-spin" /> Membuat Gambar...</>
                      ) : (
                        <><Wand2 className="h-4 w-4" /> Buat Gambar</>
                      )}
                    </Button>
                  </CardContent>
                </Card>

                {/* Templates Panel */}
                <Card className="border-border">
                  <CardContent className="pt-4">
                    <PromptTemplates onSelectTemplate={(t) => { setPrompt(t); setEnhancedPrompt('') }} />
                  </CardContent>
                </Card>
              </div>

              {/* Right Panel — Result */}
              <div className="lg:col-span-2">
                <Card className="border-border min-h-[500px]">
                  <CardContent className="p-6 flex items-center justify-center min-h-[500px]">
                    {isGenerating ? (
                      <div className="text-center space-y-4">
                        <Loader2 className="h-12 w-12 animate-spin mx-auto text-muted-foreground" />
                        <p className="text-muted-foreground">Membuat gambar Anda...</p>
                      </div>
                    ) : generatedImage ? (
                      <div className="relative w-full aspect-square max-w-lg mx-auto">
                        <Image
                          src={`/uploads/${generatedImage.split('/').pop()}`}
                          alt="Gambar yang dihasilkan"
                          fill
                          className="object-contain rounded-lg"
                          priority
                        />
                      </div>
                    ) : (
                      <div className="text-center text-muted-foreground space-y-2">
                        <ImageIcon className="h-16 w-16 mx-auto opacity-20" />
                        <p className="text-lg">Hasil gambar akan muncul di sini</p>
                        <p className="text-sm">Masukkan prompt dan klik &quot;Buat Gambar&quot;</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Gallery Tab */}
          <TabsContent value="gallery">
            <GalleryGrid
              records={history}
              isLoading={isLoadingHistory}
              onSelect={handleSelectRecord}
            />
          </TabsContent>
        </Tabs>
      </main>

      <DownloadDialog
        record={selectedRecord}
        open={downloadDialogOpen}
        onOpenChange={setDownloadDialogOpen}
      />
    </div>
  )
}
