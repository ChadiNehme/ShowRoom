import { type ReactNode, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, LayoutDashboard, Tag, Car, LogOut } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

export const AdminLayout = ({ children }: { children: ReactNode }) => {
  const { adminName, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  const SidebarLinks = () => (
    <>
      <Link
        to="/admin/dashboard"
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all hover:bg-accent"
        onClick={() => setOpen(false)}
      >
        <LayoutDashboard className="h-4 w-4" />
        Dashboard
      </Link>
      <Link
        to="/admin/brands"
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all hover:bg-accent"
        onClick={() => setOpen(false)}
      >
        <Tag className="h-4 w-4" />
        Brands
      </Link>
      <Link
        to="/admin/cars"
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all hover:bg-accent"
        onClick={() => setOpen(false)}
      >
        <Car className="h-4 w-4" />
        Cars
      </Link>
    </>
  )

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-background">
        <div className="flex h-16 items-center border-b px-6">
          <Link to="/admin/dashboard" className="flex items-center space-x-2">
            <span className="text-2xl">🚗</span>
            <span className="font-bold text-lg">ShowRoom Admin</span>
          </Link>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          <SidebarLinks />
        </nav>
        <div className="border-t p-4">
          <Button
            onClick={handleLogout}
            variant="ghost"
            className="w-full justify-start"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <header className="sticky top-0 z-40 border-b bg-background">
          <div className="flex h-16 items-center gap-4 px-4 md:px-6">
            {/* Mobile Menu */}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle className="flex items-center space-x-2">
                    <span className="text-2xl">🚗</span>
                    <span>ShowRoom Admin</span>
                  </SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col space-y-2 mt-8">
                  <SidebarLinks />
                  <Button
                    onClick={() => {
                      setOpen(false)
                      handleLogout()
                    }}
                    variant="ghost"
                    className="justify-start"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </Button>
                </nav>
              </SheetContent>
            </Sheet>

            <div className="flex-1">
              <h1 className="text-lg font-semibold md:text-2xl">Admin Dashboard</h1>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">Welcome, {adminName}</span>
              <Button
                onClick={handleLogout}
                variant="ghost"
                size="sm"
                className="hidden md:flex"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  )
}

