// Base API configuration
export const API_BASE_URL = 'http://localhost:3000/api'
export const ADMIN_API_URL = `${API_BASE_URL}/admin`
export const PUBLIC_API_URL = `${API_BASE_URL}/public`

// Helper function to get auth token
export const getAuthToken = (): string | null => {
  return localStorage.getItem('adminToken')
}

// Helper function to create auth headers
export const getAuthHeaders = () => {
  const token = getAuthToken()
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  }
}

// Helper function for form data with auth
export const getAuthHeadersFormData = () => {
  const token = getAuthToken()
  return {
    ...(token && { 'Authorization': `Bearer ${token}` })
  }
}

