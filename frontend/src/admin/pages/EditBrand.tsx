import { useState, FormEvent, ChangeEvent, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Upload, X } from 'lucide-react'
import { AdminLayout } from '../layouts/AdminLayout'
import { getBrand, updateBrand } from '@/services/adminAPI'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export const EditBrand = () => {
  const { id } = useParams<{ id: string }>()
  const [name, setName] = useState('')
  const [newImage, setNewImage] = useState<File | null>(null)
  const [newImagePreview, setNewImagePreview] = useState<string>('')
  const [currentImage, setCurrentImage] = useState<string>('')
  const [keepCurrentImage, setKeepCurrentImage] = useState(true)
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (id) {
      fetchBrand()
    }
  }, [id])

  const fetchBrand = async () => {
    if (!id) return
    setFetchLoading(true)
    try {
      const data = await getBrand(id)
      setName(data.brand.name)
      setCurrentImage(data.brand.image)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch brand')
    } finally {
      setFetchLoading(false)
    }
  }

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setNewImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setNewImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeCurrentImage = () => {
    setKeepCurrentImage(false)
  }

  const removeNewImage = () => {
    setNewImage(null)
    setNewImagePreview('')
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!name) {
      setError('Please provide brand name')
      return
    }

    // Check if we have at least one image (current or new)
    if (!keepCurrentImage && !newImage) {
      setError('Please keep the current image or upload a new one')
      return
    }

    if (!id) {
      setError('Brand ID is missing')
      return
    }

    setLoading(true)

    try {
      const formData = new FormData()
      formData.append('name', name)
      
      // Only send new image if uploaded
      if (newImage) {
        formData.append('image', newImage)
      }

      await updateBrand(id, formData)
      navigate('/admin/brands')
    } catch (err: any) {
      setError(err.message || 'Failed to update brand')
    } finally {
      setLoading(false)
    }
  }

  if (fetchLoading) {
    return (
      <AdminLayout>
        <div className="flex h-64 items-center justify-center">
          <p className="text-muted-foreground">Loading brand...</p>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/admin/brands')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Edit Brand</h2>
            <p className="text-muted-foreground">
              Update brand information and logo
            </p>
          </div>
        </div>

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Brand Information</CardTitle>
            <CardDescription>
              Modify the brand details and optionally upload a new logo
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 rounded-lg bg-destructive/15 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Brand Name *</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="e.g., Toyota"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              {/* Current Logo with Remove Button */}
              {keepCurrentImage && currentImage && (
                <div className="space-y-2">
                  <Label>Current Logo</Label>
                  <div className="relative inline-block">
                    <div className="border rounded-lg p-4 bg-muted/50">
                      <img
                        src={currentImage}
                        alt="Current logo"
                        className="w-32 h-32 object-contain"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute -top-2 -right-2 h-8 w-8 rounded-full"
                      onClick={removeCurrentImage}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Click X to remove current logo
                  </p>
                </div>
              )}

              {/* Upload New Logo */}
              <div className="space-y-2">
                <Label htmlFor="image">
                  {keepCurrentImage ? 'Upload New Logo (optional)' : 'Upload New Logo *'}
                </Label>
                <div className="flex items-center gap-4">
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="cursor-pointer"
                  />
                  <Upload className="h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">
                  {keepCurrentImage 
                    ? 'Upload to replace current logo' 
                    : 'You removed the current logo, upload a new one'}
                </p>
              </div>

              {/* New Logo Preview with Remove Button */}
              {newImagePreview && (
                <div className="space-y-2">
                  <Label>New Logo Preview</Label>
                  <div className="relative inline-block">
                    <div className="border rounded-lg p-4 bg-muted/50">
                      <img
                        src={newImagePreview}
                        alt="Preview"
                        className="w-32 h-32 object-contain"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute -top-2 -right-2 h-8 w-8 rounded-full"
                      onClick={removeNewImage}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                <Button type="submit" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Brand'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/admin/brands')}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}

