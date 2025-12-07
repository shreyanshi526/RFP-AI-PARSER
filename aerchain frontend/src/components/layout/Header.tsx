import { Link } from 'react-router-dom'
import { useUIStore } from '@/store/uiStore'
import { Button } from '@/components/ui/button'
import { Menu } from 'lucide-react'

export default function Header() {
  const toggleSidebar = useUIStore((state) => state.toggleSidebar)

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="mr-2"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <Link to="/" className="mr-6 flex items-center space-x-2">
          <span className="font-bold text-xl">RFP Manager</span>
        </Link>
        <nav className="flex flex-1 items-center space-x-6 text-sm font-medium">
          <Link
            to="/dashboard"
            className="transition-colors hover:text-foreground/80 text-foreground/60"
          >
            Dashboard
          </Link>
          <Link
            to="/rfps"
            className="transition-colors hover:text-foreground/80 text-foreground/60"
          >
            RFPs
          </Link>
          <Link
            to="/vendors"
            className="transition-colors hover:text-foreground/80 text-foreground/60"
          >
            Vendors
          </Link>
          <Link
            to="/proposals"
            className="transition-colors hover:text-foreground/80 text-foreground/60"
          >
            Proposals
          </Link>
        </nav>
      </div>
    </header>
  )
}

