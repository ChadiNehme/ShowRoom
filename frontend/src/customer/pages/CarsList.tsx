import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { CustomerLayout } from '../layouts/CustomerLayout'
import { getAllCarsPublic, getAllBrandsPublic } from '@/services/publicAPI'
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
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
  const [selectedBrand, setSelectedBrand] = useState<string>('all')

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
      const data = await getAllBrandsPublic({ limit: 100 })
      setBrands(data.brands)
    } catch (err) {
      console.error('Error fetching brands:', err)
    }
  }

  const fetchCars = async (page: number) => {
    setLoading(true)
    setError(null)
    try {
      const params: any = { page, limit: 12 }
      if (selectedBrand !== 'all') params.brand = selectedBrand
      if (debouncedSearchTerm) params.search = debouncedSearchTerm

      const data = await getAllCarsPublic(params)
      setCars(data.cars)
      setPagination(data.pagination)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch cars')
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => (prev ? { ...prev, currentPage: newPage } : null))
    window.scrollTo({ top: 0, behavior: 'smooth' })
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

  return (
    <CustomerLayout>
      <div className="container py-12">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl">
            Explore Our Cars
          </h1>
          <p className="text-lg text-muted-foreground">
            Discover the perfect car from our extensive collection
          </p>
        </div>

        {/* Search & Filter */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="relative flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search cars by name or description..."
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
                  <SelectValue placeholder="All Brands" />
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

        {/* Loading State */}
        {loading && cars.length === 0 && (
          <div className="flex h-64 items-center justify-center">
            <p className="text-muted-foreground">Loading cars...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mb-8 rounded-lg bg-destructive/15 p-4 text-center text-destructive">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && cars.length === 0 && (
          <Card>
            <CardContent className="flex h-64 flex-col items-center justify-center">
              <p className="mb-4 text-lg text-muted-foreground">
                {searchTerm || selectedBrand !== 'all'
                  ? 'No cars match your search criteria'
                  : 'No cars available at the moment'}
              </p>
              {(searchTerm || selectedBrand !== 'all') && (
                <Button onClick={clearFilters} variant="outline">
                  Clear Filters
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Cars Grid */}
        {!loading && cars.length > 0 && (
          <>
            <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {cars.map((car) => (
                <Link key={car._id} to={`/cars/${car._id}`}>
                  <Card className="group h-full overflow-hidden transition-all hover:shadow-lg">
                    <CardHeader className="p-0">
                      <div className="relative h-64 w-full overflow-hidden bg-muted">
                        <img
                          src={car.images?.[0] || car.image}
                          alt={car.name}
                          className="h-full w-full object-cover transition-transform group-hover:scale-105"
                        />
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="mb-3 flex items-center gap-2">
                        <img
                          src={car.brand.image}
                          alt={car.brand.name}
                          className="h-6 w-6 object-contain"
                        />
                        <span className="text-sm font-medium text-muted-foreground">
                          {car.brand.name}
                        </span>
                      </div>
                      <CardTitle className="mb-2 text-xl group-hover:text-primary">
                        {car.name}
                      </CardTitle>
                      <CardDescription className="line-clamp-3">
                        {car.description}
                      </CardDescription>
                      <Button variant="link" className="mt-4 p-0 h-auto text-primary">
                        View Details →
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex flex-col items-center gap-4">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                      .filter(
                        (page) =>
                          page === 1 ||
                          page === pagination.totalPages ||
                          (page >= currentPage - 1 && page <= currentPage + 1)
                      )
                      .map((page, index, array) => (
                        <div key={page} className="flex items-center">
                          {index > 0 && array[index - 1] !== page - 1 && (
                            <span className="px-2 text-muted-foreground">...</span>
                          )}
                          <Button
                            variant={page === currentPage ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => handlePageChange(page)}
                          >
                            {page}
                          </Button>
                        </div>
                      ))}
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === pagination.totalPages}
                  >
                    Next
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Showing {cars.length} of {pagination.totalItems} car
                  {pagination.totalItems !== 1 ? 's' : ''}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </CustomerLayout>
  )
}

