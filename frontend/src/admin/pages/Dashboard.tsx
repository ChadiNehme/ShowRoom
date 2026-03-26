import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Tag, Car, Plus } from 'lucide-react'
import { AdminLayout } from '../layouts/AdminLayout'
import { getAllBrands, getAllCars } from '@/services/adminAPI'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBrands: 0,
    totalCars: 0,
    loading: true
  })

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const [brandsData, carsData] = await Promise.all([
        getAllBrands(1, 1),
        getAllCars(1, 1)
      ])
      setStats({
        totalBrands: brandsData.total || 0,
        totalCars: carsData.total || 0,
        loading: false
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
      setStats({ ...stats, loading: false })
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            Overview of your showroom statistics
          </p>
        </div>

        {stats.loading ? (
          <p>Loading...</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Brands
                </CardTitle>
                <Tag className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalBrands}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Active brands in showroom
                </p>
                <Link to="/admin/brands" className="mt-4 inline-block">
                  <Button variant="link" className="p-0 h-auto">
                    View all brands →
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Cars
                </CardTitle>
                <Car className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalCars}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Cars available in inventory
                </p>
                <Link to="/admin/cars" className="mt-4 inline-block">
                  <Button variant="link" className="p-0 h-auto">
                    View all cars →
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        )}

        <div>
          <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <Link to="/admin/brands/create">
              <Button variant="outline" className="w-full justify-start h-auto py-4">
                <Plus className="mr-2 h-4 w-4" />
                Add New Brand
              </Button>
            </Link>
            <Link to="/admin/cars/create">
              <Button variant="outline" className="w-full justify-start h-auto py-4">
                <Plus className="mr-2 h-4 w-4" />
                Add New Car
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

