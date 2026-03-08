import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { ImageIcon } from 'lucide-react'

export function Navigation() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary text-primary-foreground">
            <ImageIcon className="h-4 w-4" />
          </div>
          <span>Web Image</span>
          <Badge variant="outline" className="text-xs font-normal">Beta</Badge>
        </Link>

        <nav className="flex items-center gap-4">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Generator
          </Link>
          <Link href="/gallery" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Galeri
          </Link>
        </nav>
      </div>
    </header>
  )
}
