import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { CustomerLayout } from '../layouts/CustomerLayout'
import { getCarPublic } from '@/services/publicAPI'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface Brand {
  _id: string
  name: string
  image: string
}

interface Car {
  _id: string
  name: string
  description: string
  image?: string
  images?: string[]
  brand: Brand
  createdAt: string
}

export const CarDetails = () => {
  const { id } = useParams<{ id: string }>()
  const [car, setCar] = useState<Car | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)

  useEffect(() => {
    if (id) {
      fetchCarDetails()
    }
  }, [id])

  const fetchCarDetails = async () => {
    if (!id) return
    setLoading(true)
    setError(null)
    try {
      const data = await getCarPublic(id)
      setCar(data.car)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch car details')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <CustomerLayout>
        <div className="container flex h-64 items-center justify-center py-12">
          <p className="text-muted-foreground">Loading car details...</p>
        </div>
      </CustomerLayout>
    )
  }

  if (error || !car) {
    return (
      <CustomerLayout>
        <div className="container py-12">
          <div className="mb-8 rounded-lg bg-destructive/15 p-4 text-center text-destructive">
            {error || 'Car not found'}
          </div>
          <div className="text-center">
            <Button asChild variant="outline">
              <Link to="/cars">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Cars
              </Link>
            </Button>
          </div>
        </div>
      </CustomerLayout>
    )
  }

  return (
    <CustomerLayout>
      <div className="container py-12">
        {/* Back Button */}
        <Button asChild variant="ghost" className="mb-6">
          <Link to="/cars">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Cars
          </Link>
        </Button>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Car Images Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative overflow-hidden rounded-lg bg-muted">
              <img
                src={(car.images && car.images.length > 0 ? car.images[selectedImageIndex] : car.image) || ''}
                alt={car.name}
                className="h-96 w-full object-cover"
              />
              
              {/* Navigation Arrows */}
              {car.images && car.images.length > 1 && (
                <>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="absolute left-2 top-1/2 -translate-y-1/2 opacity-75 hover:opacity-100"
                    onClick={() => setSelectedImageIndex((prev) => 
                      prev === 0 ? (car.images?.length || 1) - 1 : prev - 1
                    )}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 opacity-75 hover:opacity-100"
                    onClick={() => setSelectedImageIndex((prev) => 
                      prev === (car.images?.length || 1) - 1 ? 0 : prev + 1
                    )}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  
                  {/* Image Counter */}
                  <div className="absolute bottom-2 right-2 rounded bg-black/60 px-2 py-1 text-xs text-white">
                    {selectedImageIndex + 1} / {car.images.length}
                  </div>
                </>
              )}
            </div>
            
            {/* Thumbnail Strip */}
            {car.images && car.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2 md:grid-cols-5">
                {car.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`overflow-hidden rounded border-2 transition-all ${
                      selectedImageIndex === index
                        ? 'border-primary ring-2 ring-primary ring-offset-2'
                        : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${car.name} ${index + 1}`}
                      className="h-20 w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Car Details */}
          <div className="space-y-6">
            {/* Brand */}
            <Link
              to={`/brands/${car.brand._id}`}
              className="inline-flex items-center gap-3 rounded-lg border p-4 transition-all hover:border-primary hover:shadow-md"
            >
              <img
                src={car.brand.image}
                alt={car.brand.name}
                className="h-12 w-12 object-contain"
              />
              <div>
                <p className="text-sm text-muted-foreground">Brand</p>
                <p className="text-lg font-semibold hover:text-primary">
                  {car.brand.name}
                </p>
              </div>
            </Link>

            {/* Car Name */}
            <div>
              <h1 className="mb-2 text-4xl font-bold tracking-tight text-foreground">
                {car.name}
              </h1>
              <p className="text-sm text-muted-foreground">
                Added {new Date(car.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>

            {/* Description */}
            <Card>
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line text-muted-foreground">
                  {car.description}
                </p>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg">
                <Link to="/cars">Browse More Cars</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to={`/brands/${car.brand._id}`}>
                  View All {car.brand.name} Cars
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  )
}

