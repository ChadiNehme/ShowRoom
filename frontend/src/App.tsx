import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { ProtectedRoute } from '@/components/ProtectedRoute'

// Customer Pages
import { Home } from '@/customer/pages/Home'
import { BrandsList as CustomerBrandsList } from '@/customer/pages/BrandsList'
import { BrandDetails } from '@/customer/pages/BrandDetails'
import { CarsList as CustomerCarsList } from '@/customer/pages/CarsList'
import { CarDetails } from '@/customer/pages/CarDetails'

// Admin Pages
import { Login } from '@/admin/pages/Login'
import { Dashboard } from '@/admin/pages/Dashboard'
import { CreateBrand } from '@/admin/pages/CreateBrand'
import { CreateCar } from '@/admin/pages/CreateCar'
import { BrandsList as AdminBrandsList } from '@/admin/pages/BrandsList'
import { EditBrand } from '@/admin/pages/EditBrand'
import { CarsList as AdminCarsList } from '@/admin/pages/CarsList'
import { EditCar } from '@/admin/pages/EditCar'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Customer Routes (Public) */}
          <Route path="/" element={<Home />} />
          <Route path="/brands" element={<CustomerBrandsList />} />
          <Route path="/brands/:id" element={<BrandDetails />} />
          <Route path="/cars" element={<CustomerCarsList />} />
          <Route path="/cars/:id" element={<CarDetails />} />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<Login />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/brands"
            element={
              <ProtectedRoute>
                <AdminBrandsList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/brands/create"
            element={
              <ProtectedRoute>
                <CreateBrand />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/brands/edit/:id"
            element={
              <ProtectedRoute>
                <EditBrand />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/cars"
            element={
              <ProtectedRoute>
                <AdminCarsList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/cars/create"
            element={
              <ProtectedRoute>
                <CreateCar />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/cars/edit/:id"
            element={
              <ProtectedRoute>
                <EditCar />
              </ProtectedRoute>
            }
          />

          {/* Redirect /admin to /admin/dashboard */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

          {/* 404 */}
          <Route path="*" element={<div className="flex min-h-screen items-center justify-center"><p className="text-lg">404 - Page Not Found</p></div>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
