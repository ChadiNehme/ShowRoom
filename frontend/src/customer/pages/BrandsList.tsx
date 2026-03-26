import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CustomerLayout } from '../layouts/CustomerLayout'
import { getAllBrandsPublic } from '@/services/publicAPI'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface Brand {
  _id: string
  name: string
  image: string
}

interface PaginationInfo {
  currentPage: number
  totalPages: number
  pageSize: number
  totalItems: number
}

export const BrandsList = () => {
  const [brands, setBrands] = useState<Brand[]>([])
  const [pagination, setPagination] = useState<PaginationInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const currentPage = pagination?.currentPage || 1

  useEffect(() => {
    fetchBrands(currentPage)
  }, [currentPage])

  const fetchBrands = async (page: number) => {
    setLoading(true)
    setError(null)
    try {
      const data = await getAllBrandsPublic({ page, limit: 12 })
      setBrands(data.brands)
      setPagination(data.pagination)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch brands')
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => (prev ? { ...prev, currentPage: newPage } : null))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <CustomerLayout>
      <div className="container py-12">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl">
            Our Brands
          </h1>
          <p className="text-lg text-muted-foreground">
            Explore premium car brands from around the world
          </p>
        </div>

        {/* Loading State */}
        {loading && brands.length === 0 && (
          <div className="flex h-64 items-center justify-center">
            <p className="text-muted-foreground">Loading brands...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mb-8 rounded-lg bg-destructive/15 p-4 text-center text-destructive">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && brands.length === 0 && (
          <Card>
            <CardContent className="flex h-64 flex-col items-center justify-center">
              <p className="text-lg text-muted-foreground">
                No brands available at the moment
              </p>
            </CardContent>
          </Card>
        )}

        {/* Brands Grid */}
        {!loading && brands.length > 0 && (
          <>
            <div className="mb-12 flex justify-center">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {brands.map((brand) => (
                  <Link key={brand._id} to={`/brands/${brand._id}`}>
                    <div className="group flex flex-col items-center gap-3 transition-all">
                      {/* Circular Image Container */}
                      <div className="relative h-40 w-40 overflow-hidden rounded-full bg-background border-4 border-muted shadow-lg transition-all group-hover:border-primary group-hover:shadow-xl mx-auto">
                        <div className="flex h-full w-full items-center justify-center p-6">
                          <img
                            src={brand.image}
                            alt={brand.name}
                            className="h-full w-full object-contain transition-transform group-hover:scale-110"
                          />
                        </div>
                      </div>
                      {/* Brand Name Below */}
                      <h3 className="text-lg font-semibold text-center transition-colors group-hover:text-primary">
                        {brand.name}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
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
                  Showing {brands.length} of {pagination.totalItems} brand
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

