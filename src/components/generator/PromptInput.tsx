'use client'

import { useState, useCallback } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Sparkles, Loader2 } from 'lucide-react'

interface PromptInputProps {
  value: string
  onChange: (value: string) => void
  enhance: boolean
  onEnhanceToggle: (value: boolean) => void
  onEnhance?: () => Promise<void>
  isEnhancing?: boolean
  enhancedPrompt?: string
}

export function PromptInput({
  value,
  onChange,
  enhance,
  onEnhanceToggle,
  onEnhance,
  isEnhancing = false,
  enhancedPrompt,
}: PromptInputProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label htmlFor="prompt" className="text-sm font-medium">
          Prompt Gambar
        </Label>
        <div className="flex items-center gap-2">
          <Label htmlFor="enhance-toggle" className="text-xs text-muted-foreground">
            Perkuat Prompt
          </Label>
          <Switch
            id="enhance-toggle"
            checked={enhance}
            onCheckedChange={onEnhanceToggle}
            aria-label="Toggle prompt enhancement"
          />
        </div>
      </div>

      <Textarea
        id="prompt"
        placeholder="Deskripsikan gambar yang ingin Anda buat..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[100px] resize-none bg-secondary/50 border-border"
        maxLength={2000}
      />

      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{value.length}/2000</span>
        {enhance && onEnhance && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onEnhance}
            disabled={isEnhancing || !value.trim()}
            className="gap-2"
          >
            {isEnhancing ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Sparkles className="h-3 w-3" />
            )}
            {isEnhancing ? 'Memperkuat...' : 'Perkuat Prompt'}
          </Button>
        )}
      </div>

      {enhancedPrompt && enhancedPrompt !== value && (
        <div className="rounded-md bg-secondary/30 p-3 space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">Prompt Diperkuat</Badge>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{enhancedPrompt}</p>
        </div>
      )}
    </div>
  )
}
