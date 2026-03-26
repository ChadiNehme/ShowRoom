import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { AdminLayout } from '../layouts/AdminLayout'
import { getAllBrands, deleteBrand } from '@/services/adminAPI'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
  createdAt: string
  updatedAt: string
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
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [brandToDelete, setBrandToDelete] = useState<Brand | null>(null)
  const [deleting, setDeleting] = useState(false)
  const navigate = useNavigate()

  const currentPage = pagination?.currentPage || 1

  useEffect(() => {
    fetchBrands(currentPage)
  }, [currentPage])

  const fetchBrands = async (page: number) => {
    setLoading(true)
    setError(null)
    try {
      const data = await getAllBrands(page, 10)
      setBrands(data.brands)
      setPagination(data.pagination)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch brands')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteClick = (brand: Brand) => {
    setBrandToDelete(brand)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!brandToDelete) return

    setDeleting(true)
    try {
      await deleteBrand(brandToDelete._id)
      setDeleteDialogOpen(false)
      setBrandToDelete(null)
      // Refresh the list
      fetchBrands(currentPage)
    } catch (err: any) {
      alert(err.message || 'Failed to delete brand')
    } finally {
      setDeleting(false)
    }
  }

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => (prev ? { ...prev, currentPage: newPage } : null))
  }

  if (loading && brands.length === 0) {
    return (
      <AdminLayout>
        <div className="flex h-64 items-center justify-center">
          <p className="text-muted-foreground">Loading brands...</p>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Brands</h2>
            <p className="text-muted-foreground">
              Manage your car brands and logos
            </p>
          </div>
          <Button asChild>
            <Link to="/admin/brands/create">
              <Plus className="mr-2 h-4 w-4" />
              Add Brand
            </Link>
          </Button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-lg bg-destructive/15 p-4 text-destructive">
            {error}
          </div>
        )}

        {/* Brands Grid */}
        {brands.length === 0 ? (
          <Card>
            <CardContent className="flex h-64 flex-col items-center justify-center">
              <p className="mb-4 text-muted-foreground">No brands found</p>
              <Button asChild>
                <Link to="/admin/brands/create">Create your first brand</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex flex-wrap justify-center gap-6">
              {brands.map((brand) => (
                <Card key={brand._id} className="overflow-hidden" style={{ width: '280px' }}>
                  <CardHeader className="p-6 pb-4">
                    {/* Circular Image Container */}
                    <div className="mx-auto mb-4 h-32 w-32 overflow-hidden rounded-full bg-background border-4 border-muted shadow-md">
                      <div className="flex h-full w-full items-center justify-center p-4">
                        <img
                          src={brand.image}
                          alt={brand.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 text-center">
                    <CardTitle className="mb-2 text-xl">{brand.name}</CardTitle>
                    <CardDescription className="mb-4 text-xs">
                      Created: {new Date(brand.createdAt).toLocaleDateString()}
                    </CardDescription>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => navigate(`/admin/brands/edit/${brand._id}`)}
                      >
                        <Pencil className="mr-1 h-3 w-3" />
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleDeleteClick(brand)}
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
                Showing {brands.length} of {pagination.totalItems} brand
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
              This will permanently delete <strong>{brandToDelete?.name}</strong>.
              All cars associated with this brand will also be affected.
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

