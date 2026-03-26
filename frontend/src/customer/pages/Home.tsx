import { useEffect, useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { CustomerLayout } from '../layouts/CustomerLayout'
import { getAllCarsPublic, getAllBrandsPublic } from '@/services/publicAPI'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface Car {
  _id: string
  name: string
  description: string
  image: string
  brand: {
    _id: string
    name: string
    image: string
  }
}

interface Brand {
  _id: string
  name: string
  image: string
}

export const Home = () => {
  const [latestCars, setLatestCars] = useState<Car[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const isDragging = useRef(false)
  const startX = useRef(0)
  const scrollLeft = useRef(0)
  const navigate = useNavigate()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [carsData, brandsData] = await Promise.all([
        getAllCarsPublic({ page: 1, limit: 6 }),
        getAllBrandsPublic({ page: 1, limit: 8 })
      ])
      setLatestCars(carsData.cars)
      setBrands(brandsData.brands)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    isDragging.current = true
    startX.current = e.pageX - e.currentTarget.offsetLeft
    scrollLeft.current = e.currentTarget.scrollLeft
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging.current) return
    e.preventDefault()
    const x = e.pageX - e.currentTarget.offsetLeft
    const walk = (x - startX.current) * 2
    e.currentTarget.scrollLeft = scrollLeft.current - walk
  }

  const handleMouseUpOrLeave = () => {
    isDragging.current = false
  }

  const handleBrandClick = (e: React.MouseEvent, brandId: string) => {
    if (isDragging.current) {
      e.preventDefault()
      return
    }
    navigate(`/brands/${brandId}`)
  }

  return (
    <CustomerLayout>
      {/* Hero Section */}
      <section className="w-full bg-gradient-to-r from-primary to-primary/80 py-20 md:py-32">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center space-y-4 text-center">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold tracking-tighter text-primary-foreground sm:text-4xl md:text-5xl lg:text-6xl">
                Welcome to ShowRoom
              </h1>
              <p className="mx-auto max-w-[700px] text-primary-foreground/90 md:text-xl">
                Discover the finest collection of cars from top brands around the world
              </p>
            </div>
            <div className="space-x-4">
              <Link to="/cars">
                <Button size="lg" variant="secondary">
                  Browse Cars
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Brands Section */}
      <section className="w-full py-12 md:py-20 bg-background">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center space-y-4 text-center mb-8">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
              Popular Brands
            </h2>
            <p className="text-muted-foreground md:text-xl">
              Explore cars from the world's leading manufacturers
            </p>
          </div>

          {loading ? (
            <p className="text-center">Loading...</p>
          ) : (
            <div className="relative mx-auto overflow-hidden" style={{ maxWidth: 'calc(4 * 160px + 3 * 32px)' }}>
              {/* Gradient indicators for scrollable content */}
              {brands.length > 4 && (
                <>
                  <div className="absolute left-0 top-0 bottom-4 w-8 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
                  <div className="absolute right-0 top-0 bottom-4 w-8 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
                </>
              )}
              
              <div 
                className={`flex gap-8 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory ${
                  brands.length > 4 ? 'cursor-grab active:cursor-grabbing' : 'justify-center'
                }`}
                style={{ 
                  scrollBehavior: 'smooth',
                  WebkitOverflowScrolling: 'touch'
                }}
                onWheel={(e) => {
                  if (brands.length > 4) {
                    e.preventDefault();
                    e.currentTarget.scrollLeft += e.deltaY;
                  }
                }}
                onMouseDown={brands.length > 4 ? handleMouseDown : undefined}
                onMouseMove={brands.length > 4 ? handleMouseMove : undefined}
                onMouseUp={brands.length > 4 ? handleMouseUpOrLeave : undefined}
                onMouseLeave={brands.length > 4 ? handleMouseUpOrLeave : undefined}
              >
                {brands.map((brand) => (
                  <div 
                    key={brand._id} 
                    className="flex-shrink-0 snap-start cursor-pointer" 
                    style={{ width: '160px' }}
                    onClick={(e) => handleBrandClick(e, brand._id)}
                  >
                    <div className="group flex flex-col items-center gap-3 transition-all">
                      {/* Circular Image Container */}
                      <div className="relative h-32 w-32 overflow-hidden rounded-full bg-background border-4 border-muted shadow-lg transition-all group-hover:border-primary group-hover:shadow-xl mx-auto">
                        <div className="flex h-full w-full items-center justify-center p-5">
                          <img
                            src={brand.image}
                            alt={brand.name}
                            className="h-full w-full object-contain transition-transform group-hover:scale-110"
                            draggable="false"
                          />
                        </div>
                      </div>
                      {/* Brand Name Below */}
                      <h3 className="text-lg font-semibold text-center transition-colors group-hover:text-primary">
                        {brand.name}
                      </h3>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 text-center">
            <Link to="/brands">
              <Button variant="outline">
                View All Brands
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Latest Cars Section */}
      <section className="w-full py-12 md:py-20 bg-muted/50">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center space-y-4 text-center mb-8">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
              Latest Cars
            </h2>
            <p className="text-muted-foreground md:text-xl">
              Check out our newest additions to the showroom
            </p>
          </div>

          {loading ? (
            <p className="text-center">Loading...</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestCars.map((car) => (
                <Link key={car._id} to={`/cars/${car._id}`}>
                  <Card className="overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1">
                    <img
                      src={car.images?.[0] || car.image}
                      alt={car.name}
                      className="w-full h-48 object-cover"
                    />
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-lg mb-2">{car.name}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                        {car.description}
                      </p>
                      <div className="flex items-center gap-2 pt-2 border-t">
                        <img
                          src={car.brand.image}
                          alt={car.brand.name}
                          className="w-6 h-6 object-contain"
                        />
                        <span className="text-sm font-medium text-primary">
                          {car.brand.name}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-8 text-center">
            <Link to="/cars">
              <Button variant="outline">
                View All Cars
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </CustomerLayout>
  )
}

