import { ADMIN_API_URL, getAuthHeaders, getAuthHeadersFormData } from './api'

// ==================== AUTHENTICATION ====================

export const adminLogin = async (email: string, password: string) => {
  const response = await fetch(`${ADMIN_API_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.msg || 'Login failed')
  }
  return response.json()
}

// ==================== BRANDS ====================

export const getAllBrands = async (page = 1, limit = 10) => {
  const response = await fetch(
    `${ADMIN_API_URL}/brands?page=${page}&limit=${limit}`,
    { headers: getAuthHeaders() }
  )
  if (!response.ok) throw new Error('Failed to fetch brands')
  return response.json()
}

export const createBrand = async (formData: FormData) => {
  const response = await fetch(`${ADMIN_API_URL}/brands`, {
    method: 'POST',
    headers: getAuthHeadersFormData(),
    body: formData
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.msg || 'Failed to create brand')
  }
  return response.json()
}

export const getBrand = async (id: string) => {
  const response = await fetch(`${ADMIN_API_URL}/brands/${id}`, {
    headers: getAuthHeaders()
  })
  if (!response.ok) throw new Error('Failed to fetch brand')
  return response.json()
}

export const updateBrand = async (id: string, formData: FormData) => {
  const response = await fetch(`${ADMIN_API_URL}/brands/${id}`, {
    method: 'PUT',
    headers: getAuthHeadersFormData(),
    body: formData
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.msg || 'Failed to update brand')
  }
  return response.json()
}

export const deleteBrand = async (id: string) => {
  const response = await fetch(`${ADMIN_API_URL}/brands/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.msg || 'Failed to delete brand')
  }
  return response.json()
}

// ==================== CARS ====================

export const getAllCars = async (page = 1, limit = 10, brand?: string, search?: string) => {
  const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() })
  if (brand) params.append('brand', brand)
  if (search) params.append('search', search)

  const response = await fetch(
    `${ADMIN_API_URL}/cars?${params}`,
    { headers: getAuthHeaders() }
  )
  if (!response.ok) throw new Error('Failed to fetch cars')
  return response.json()
}

export const createCar = async (formData: FormData) => {
  const response = await fetch(`${ADMIN_API_URL}/cars`, {
    method: 'POST',
    headers: getAuthHeadersFormData(),
    body: formData
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.msg || 'Failed to create car')
  }
  return response.json()
}

export const getCar = async (id: string) => {
  const response = await fetch(`${ADMIN_API_URL}/cars/${id}`, {
    headers: getAuthHeaders()
  })
  if (!response.ok) throw new Error('Failed to fetch car')
  return response.json()
}

export const updateCar = async (id: string, formData: FormData) => {
  const response = await fetch(`${ADMIN_API_URL}/cars/${id}`, {
    method: 'PUT',
    headers: getAuthHeadersFormData(),
    body: formData
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.msg || 'Failed to update car')
  }
  return response.json()
}

export const deleteCar = async (id: string) => {
  const response = await fetch(`${ADMIN_API_URL}/cars/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.msg || 'Failed to delete car')
  }
  return response.json()
}

