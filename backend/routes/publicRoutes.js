import express from 'express'
import {
    getAllBrandsPublic,
    getBrandPublic,
    getBrandWithCarsPublic,
    getAllCarsPublic,
    getCarPublic,
    getCarsByBrandPublic
} from '../controllers/publicController.js'

const publicRoute = express.Router()

// ==================== PUBLIC BRAND ROUTES ====================
publicRoute.get('/brands', getAllBrandsPublic)
publicRoute.get('/brands/:id', getBrandPublic)
publicRoute.get('/brands/:id/cars', getBrandWithCarsPublic)

// ==================== PUBLIC CAR ROUTES ====================
publicRoute.get('/cars', getAllCarsPublic)
publicRoute.get('/cars/:id', getCarPublic)
publicRoute.get('/cars/brand/:brandId', getCarsByBrandPublic)

export default publicRoute

