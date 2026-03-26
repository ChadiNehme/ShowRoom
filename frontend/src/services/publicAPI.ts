import { PUBLIC_API_URL } from './api'

// ==================== BRANDS ====================

export const getAllBrandsPublic = async (params?: { page?: number; limit?: number }) => {
  const page = params?.page || 1
  const limit = params?.limit || 10
  const response = await fetch(
    `${PUBLIC_API_URL}/brands?page=${page}&limit=${limit}`
  )
  if (!response.ok) throw new Error('Failed to fetch brands')
  return response.json()
}

export const getBrandPublic = async (id: string) => {
  const response = await fetch(`${PUBLIC_API_URL}/brands/${id}`)
  if (!response.ok) throw new Error('Failed to fetch brand')
  return response.json()
}

export const getBrandWithCarsPublic = async (id: string, page = 1, limit = 12) => {
  const response = await fetch(
    `${PUBLIC_API_URL}/brands/${id}/cars?page=${page}&limit=${limit}`
  )
  if (!response.ok) throw new Error('Failed to fetch brand with cars')
  return response.json()
}

// ==================== CARS ====================

export const getAllCarsPublic = async (params?: {
  page?: number
  limit?: number
  brand?: string
  search?: string
}) => {
  const page = params?.page || 1
  const limit = params?.limit || 12
  const queryParams = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
  })
  if (params?.brand) queryParams.append('brand', params.brand)
  if (params?.search) queryParams.append('search', params.search)

  const response = await fetch(`${PUBLIC_API_URL}/cars?${queryParams}`)
  if (!response.ok) throw new Error('Failed to fetch cars')
  return response.json()
}

export const getCarPublic = async (id: string) => {
  const response = await fetch(`${PUBLIC_API_URL}/cars/${id}`)
  if (!response.ok) throw new Error('Failed to fetch car')
  return response.json()
}

