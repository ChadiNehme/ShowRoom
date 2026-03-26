import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react'
import { AdminLayout } from '../layouts/AdminLayout'
import { getAllCars, deleteCar, getAllBrands } from '@/services/adminAPI'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface Brand {
  _id: string
  name: string
  image: string
}

interface Car {
  _id: string
  name: string
  description: string
  image: string
  brand: Brand
  createdAt: string
  updatedAt: string
}

interface PaginationInfo {
  currentPage: number
  totalPages: number
  pageSize: number
  totalItems: number
}

export const CarsList = () => {
  const [cars, setCars] = useState<Car[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [pagination, setPagination] = useState<PaginationInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [carToDelete, setCarToDelete] = useState<Car | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
  const [selectedBrand, setSelectedBrand] = useState<string>('all')
  const navigate = useNavigate()

  const currentPage = pagination?.currentPage || 1

  useEffect(() => {
    fetchBrands()
  }, [])

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm)
    }, 500) // Wait 500ms after user stops typing

    return () => clearTimeout(timer)
  }, [searchTerm])

  useEffect(() => {
    fetchCars(currentPage)
  }, [currentPage, debouncedSearchTerm, selectedBrand])

  const fetchBrands = async () => {
    try {
      const data = await getAllBrands(1, 100) // Get all brands for filter
      setBrands(data.brands)
    } catch (err) {
      console.error('Error fetching brands:', err)
    }
  }

  const fetchCars = async (page: number) => {
    setLoading(true)
    setError(null)
    try {
      const brandFilter = selectedBrand !== 'all' ? selectedBrand : undefined
      const data = await getAllCars(page, 12, brandFilter, debouncedSearchTerm || undefined)
      setCars(data.cars)
      setPagination(data.pagination)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch cars')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteClick = (car: Car) => {
    setCarToDelete(car)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!carToDelete) return

    setDeleting(true)
    try {
      await deleteCar(carToDelete._id)
      setDeleteDialogOpen(false)
      setCarToDelete(null)
      // Refresh the list
      fetchCars(currentPage)
    } catch (err: any) {
      alert(err.message || 'Failed to delete car')
    } finally {
      setDeleting(false)
    }
  }

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => (prev ? { ...prev, currentPage: newPage } : null))
  }

  const handleSearchChange = (value: string) => {
    setSearchTerm(value)
    setPagination((prev) => (prev ? { ...prev, currentPage: 1 } : null))
  }

  const handleBrandFilterChange = (value: string) => {
    setSelectedBrand(value)
    setPagination((prev) => (prev ? { ...prev, currentPage: 1 } : null))
  }

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedBrand('all')
  }

  if (loading && cars.length === 0) {
    return (
      <AdminLayout>
        <div className="flex h-64 items-center justify-center">
          <p className="text-muted-foreground">Loading cars...</p>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Cars</h2>
            <p className="text-muted-foreground">
              Manage your car inventory
            </p>
          </div>
          <Button asChild>
            <Link to="/admin/cars/create">
              <Plus className="mr-2 h-4 w-4" />
              Add Car
            </Link>
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Search & Filter</CardTitle>
            <CardDescription>Find cars by name, description, or brand</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="relative flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search cars..."
                    value={searchTerm}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="pl-9"
                  />
                </div>
                {searchTerm !== debouncedSearchTerm && searchTerm && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Searching...
                  </p>
                )}
              </div>
              <Select value={selectedBrand} onValueChange={handleBrandFilterChange}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue placeholder="Filter by brand" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Brands</SelectItem>
                  {brands.map((brand) => (
                    <SelectItem key={brand._id} value={brand._id}>
                      {brand.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {(searchTerm || selectedBrand !== 'all') && (
                <Button variant="outline" onClick={clearFilters} size="icon">
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Error Message */}
        {error && (
          <div className="rounded-lg bg-destructive/15 p-4 text-destructive">
            {error}
          </div>
        )}

        {/* Cars Grid */}
        {cars.length === 0 ? (
          <Card>
            <CardContent className="flex h-64 flex-col items-center justify-center">
              <p className="mb-4 text-muted-foreground">
                {searchTerm || selectedBrand !== 'all' 
                  ? 'No cars match your filters' 
                  : 'No cars found'}
              </p>
              {!searchTerm && selectedBrand === 'all' && (
                <Button asChild>
                  <Link to="/admin/cars/create">Create your first car</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {cars.map((car) => (
                <Card key={car._id} className="overflow-hidden">
                  <CardHeader className="p-0">
                    <div className="relative h-48 w-full bg-muted/50">
                      <img
                        src={car.images?.[0] || car.image}
                        alt={car.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </CardHeader>
                  <CardContent className="p-4">
                    <CardTitle className="mb-1 text-xl">{car.name}</CardTitle>
                    <div className="mb-2 flex items-center gap-2">
                      <img
                        src={car.brand.image}
                        alt={car.brand.name}
                        className="h-5 w-5 object-contain"
                      />
                      <span className="text-sm text-muted-foreground">
                        {car.brand.name}
                      </span>
                    </div>
                    <CardDescription className="mb-4 line-clamp-2 text-xs">
                      {car.description}
                    </CardDescription>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => navigate(`/admin/cars/edit/${car._id}`)}
                      >
                        <Pencil className="mr-1 h-3 w-3" />
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleDeleteClick(car)}
                      >
                        <Trash2 className="mr-1 h-3 w-3" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === pagination.totalPages}
                >
                  Next
                </Button>
              </div>
            )}

            {/* Summary */}
            {pagination && (
              <p className="text-center text-sm text-muted-foreground">
                Showing {cars.length} of {pagination.totalItems} car
                {pagination.totalItems !== 1 ? 's' : ''}
              </p>
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <strong>{carToDelete?.name}</strong> from{' '}
              <strong>{carToDelete?.brand.name}</strong>.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  )
}

