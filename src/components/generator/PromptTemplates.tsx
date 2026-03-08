'use client'

import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'

const PROMPT_TEMPLATES = [
  { category: 'Potret', prompts: [
    'Foto potret seorang wanita dengan pencahayaan dramatis, latar belakang boke, gaya fotografi profesional',
    'Wajah pria tua dengan ekspresi bijak, detail kulit yang kaya, pencahayaan natural',
    'Anak kecil bermain di taman, foto candid, cahaya sore hari yang hangat',
  ]},
  { category: 'Lanskap', prompts: [
    'Gunung berapi di kejauhan dengan langit berbintang, awan dramatis, fotografi landscape',
    'Pantai tropis dengan air biru jernih, pohon kelapa, matahari terbenam yang memukau',
    'Hutan bambu yang sunyi dengan sinar matahari menembus dedaunan',
  ]},
  { category: 'Abstrak', prompts: [
    'Seni digital abstrak dengan warna neon yang berkilauan, pola geometris futuristik',
    'Cairan berwarna yang mengalir dengan tekstur mewah, background hitam',
    'Kristal bercahaya dengan refleksi warna pelangi, close-up macro',
  ]},
  { category: 'Fantasi', prompts: [
    'Kastil melayang di atas awan, dunia fantasi, pencahayaan ajaib saat senja',
    'Naga besar yang terbang di atas kota medieval, artwork game fantasy',
    'Peri kecil duduk di atas bunga raksasa, gaya illustrasi buku dongeng',
  ]},
  { category: 'Arsitektur', prompts: [
    'Gedung pencakar langit futuristik dengan panel surya, kota hijau masa depan',
    'Interior rumah Skandinavia minimalis, cahaya natural, tanaman hijau',
    'Jembatan gantung modern di tengah pegunungan, fotografi arsitektur',
  ]},
]

interface PromptTemplatesProps {
  onSelectTemplate: (prompt: string) => void
}

export function PromptTemplates({ onSelectTemplate }: PromptTemplatesProps) {
  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Template Prompt</Label>
      <ScrollArea className="h-[280px] rounded-md border border-border">
        <div className="p-3 space-y-4">
          {PROMPT_TEMPLATES.map((group) => (
            <div key={group.category} className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  {group.category}
                </Badge>
              </div>
              <div className="space-y-1">
                {group.prompts.map((prompt, idx) => (
                  <Button
                    key={idx}
                    type="button"
                    variant="ghost"
                    className="w-full justify-start h-auto py-2 px-3 text-left text-xs text-muted-foreground hover:text-foreground hover:bg-secondary/50 whitespace-normal"
                    onClick={() => onSelectTemplate(prompt)}
                  >
                    {prompt.length > 80 ? `${prompt.slice(0, 80)}...` : prompt}
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
