import { useState, FormEvent, ChangeEvent, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Upload, X } from 'lucide-react'
import { AdminLayout } from '../layouts/AdminLayout'
import { getCar, updateCar, getAllBrands } from '@/services/adminAPI'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Brand {
  _id: string
  name: string
}

export const EditCar = () => {
  const { id } = useParams<{ id: string }>()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [brand, setBrand] = useState('')
  const [newImages, setNewImages] = useState<File[]>([])
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([])
  const [currentImages, setCurrentImages] = useState<string[]>([])
  const [imagesToKeep, setImagesToKeep] = useState<string[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    fetchBrands()
    if (id) {
      fetchCar()
    }
  }, [id])

  const fetchBrands = async () => {
    try {
      const data = await getAllBrands(1, 100)
      setBrands(data.brands)
    } catch (err) {
      console.error('Error fetching brands:', err)
    }
  }

  const fetchCar = async () => {
    if (!id) return
    setFetchLoading(true)
    try {
      const data = await getCar(id)
      setName(data.car.name)
      setDescription(data.car.description)
      setBrand(data.car.brand._id)
      const images = data.car.images || []
      setCurrentImages(images)
      setImagesToKeep(images) // Initially keep all images
    } catch (err: any) {
      setError(err.message || 'Failed to fetch car')
    } finally {
      setFetchLoading(false)
    }
  }

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      setNewImages((prev) => [...prev, ...files])
      
      // Generate previews for new files
      files.forEach((file) => {
        const reader = new FileReader()
        reader.onloadend = () => {
          setNewImagePreviews((prev) => [...prev, reader.result as string])
        }
        reader.readAsDataURL(file)
      })
    }
  }

  const removeCurrentImage = (imageUrl: string) => {
    setImagesToKeep((prev) => prev.filter((img) => img !== imageUrl))
  }

  const removeNewImage = (index: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index))
    setNewImagePreviews((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!name || !description || !brand) {
      setError('Please fill all required fields')
      return
    }

    // Check if we have at least one image
    if (imagesToKeep.length === 0 && newImages.length === 0) {
      setError('Please keep at least one image or upload new images')
      return
    }

    if (!id) {
      setError('Car ID is missing')
      return
    }

    setLoading(true)

    try {
      const formData = new FormData()
      formData.append('name', name)
      formData.append('description', description)
      formData.append('brand', brand)
      
      // Send URLs of images to keep
      imagesToKeep.forEach((imageUrl) => {
        formData.append('keepImages', imageUrl)
      })
      
      // Send new images to upload
      newImages.forEach((image) => {
        formData.append('images', image)
      })

      await updateCar(id, formData)
      navigate('/admin/cars')
    } catch (err: any) {
      setError(err.message || 'Failed to update car')
    } finally {
      setLoading(false)
    }
  }

  if (fetchLoading) {
    return (
      <AdminLayout>
        <div className="flex h-64 items-center justify-center">
          <p className="text-muted-foreground">Loading car...</p>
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
            onClick={() => navigate('/admin/cars')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Edit Car</h2>
            <p className="text-muted-foreground">
              Update car information and image
            </p>
          </div>
        </div>

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Car Information</CardTitle>
            <CardDescription>
              Modify the car details and optionally upload a new image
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
                <Label htmlFor="name">Car Name *</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="e.g., Camry 2024"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <textarea
                  id="description"
                  placeholder="Enter car description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="brand">Brand *</Label>
                <Select value={brand} onValueChange={setBrand} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a brand" />
                  </SelectTrigger>
                  <SelectContent>
                    {brands.map((b) => (
                      <SelectItem key={b._id} value={b._id}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Current Images with Remove Buttons */}
              {imagesToKeep.length > 0 && (
                <div className="space-y-2">
                  <Label>Current Images ({imagesToKeep.length} of {currentImages.length})</Label>
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                    {imagesToKeep.map((img, index) => (
                      <div key={index} className="relative group">
                        <div className="border rounded-lg p-2 bg-muted/50">
                          <img
                            src={img}
                            alt={`Current ${index + 1}`}
                            className="w-full h-32 object-cover rounded"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeCurrentImage(img)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Hover and click X to remove images
                  </p>
                </div>
              )}

              {/* Upload New Images */}
              <div className="space-y-2">
                <Label htmlFor="images">Add More Images (up to 10 total)</Label>
                <div className="flex items-center gap-4">
                  <Input
                    id="images"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="cursor-pointer"
                  />
                  <Upload className="h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">
                  Current: {imagesToKeep.length}, New: {newImages.length}, Total: {imagesToKeep.length + newImages.length}
                </p>
              </div>

              {/* New Images Preview with Remove Buttons */}
              {newImagePreviews.length > 0 && (
                <div className="space-y-2">
                  <Label>New Images to Upload ({newImagePreviews.length})</Label>
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                    {newImagePreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <div className="border rounded-lg p-2 bg-muted/50">
                          <img
                            src={preview}
                            alt={`New ${index + 1}`}
                            className="w-full h-32 object-cover rounded"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeNewImage(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                <Button type="submit" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Car'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/admin/cars')}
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

