import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { CustomerLayout } from '../layouts/CustomerLayout'
import { getBrandWithCarsPublic } from '@/services/publicAPI'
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
  image: string
  brand: Brand
}

export const BrandDetails = () => {
  const { id } = useParams<{ id: string }>()
  const [brand, setBrand] = useState<Brand | null>(null)
  const [cars, setCars] = useState<Car[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (id) {
      fetchBrandDetails()
    }
  }, [id])

  const fetchBrandDetails = async () => {
    if (!id) return
    setLoading(true)
    setError(null)
    try {
      const data = await getBrandWithCarsPublic(id)
      setBrand(data.brand)
      setCars(data.cars)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch brand details')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <CustomerLayout>
        <div className="container flex h-64 items-center justify-center py-12">
          <p className="text-muted-foreground">Loading brand details...</p>
        </div>
      </CustomerLayout>
    )
  }

  if (error || !brand) {
    return (
      <CustomerLayout>
        <div className="container py-12">
          <div className="mb-8 rounded-lg bg-destructive/15 p-4 text-center text-destructive">
            {error || 'Brand not found'}
          </div>
          <div className="text-center">
            <Button asChild variant="outline">
              <Link to="/brands">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Brands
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
          <Link to="/brands">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Brands
          </Link>
        </Button>

        {/* Brand Header */}
        <div className="mb-12 flex flex-col items-center text-center">
          {/* Circular Brand Logo */}
          <div className="mx-auto mb-6 h-48 w-48 overflow-hidden rounded-full bg-background border-4 border-muted shadow-xl">
            <div className="flex h-full w-full items-center justify-center p-8">
              <img
                src={brand.image}
                alt={brand.name}
                className="h-full w-full object-contain"
              />
            </div>
          </div>
          <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl">
            {brand.name}
          </h1>
          <p className="text-lg text-muted-foreground">
            {cars.length} {cars.length === 1 ? 'car' : 'cars'} available
          </p>
        </div>

        {/* Cars Section */}
        {cars.length === 0 ? (
          <Card>
            <CardContent className="flex h-64 flex-col items-center justify-center">
              <p className="mb-4 text-lg text-muted-foreground">
                No cars available for this brand yet
              </p>
              <Button asChild variant="outline">
                <Link to="/cars">Browse All Cars</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <h2 className="mb-6 text-2xl font-bold text-foreground">
              Available Cars
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
          </>
        )}
      </div>
    </CustomerLayout>
  )
}

