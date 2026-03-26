import { type ReactNode, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

export const CustomerLayout = ({ children }: { children: ReactNode }) => {
  const [open, setOpen] = useState(false)

  const NavLinks = () => (
    <>
      <Link 
        to="/" 
        className="text-sm font-medium transition-colors hover:text-primary"
        onClick={() => setOpen(false)}
      >
        Home
      </Link>
      <Link 
        to="/brands" 
        className="text-sm font-medium transition-colors hover:text-primary"
        onClick={() => setOpen(false)}
      >
        Brands
      </Link>
      <Link 
        to="/cars" 
        className="text-sm font-medium transition-colors hover:text-primary"
        onClick={() => setOpen(false)}
      >
        Cars
      </Link>
    </>
  )

  return (
    <div className="flex min-h-screen flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl">🚗</span>
            <span className="font-bold text-xl">ShowRoom</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <NavLinks />
            <Link to="/admin/login">
              <Button variant="default" size="sm">
                Admin
              </Button>
            </Link>
          </nav>

          {/* Mobile Navigation - Hamburger */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle className="flex items-center space-x-2">
                  <span className="text-2xl">🚗</span>
                  <span>ShowRoom</span>
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col space-y-4 mt-8">
                <NavLinks />
                <Link to="/admin/login" onClick={() => setOpen(false)}>
                  <Button variant="default" className="w-full">
                    Admin Login
                  </Button>
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t bg-background">
        <div className="container flex flex-col items-center justify-between gap-4 py-10 md:h-24 md:flex-row md:py-0">
          <div className="flex flex-col items-center gap-4 px-8 md:flex-row md:gap-2 md:px-0">
            <p className="text-center text-sm leading-loose md:text-left">
              © 2025 ShowRoom. All rights reserved.
            </p>
          </div>
          <div className="flex gap-4">
            <Link to="#" className="text-sm font-medium hover:underline">
              Privacy Policy
            </Link>
            <Link to="#" className="text-sm font-medium hover:underline">
              Terms of Service
            </Link>
            <Link to="#" className="text-sm font-medium hover:underline">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

