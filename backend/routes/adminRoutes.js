import express from 'express'
import {
    addBrand,
    addCar,
    adminLogin,
    adminRegister,
    getAllBrand,
    getBrand,
    updateBrand,
    deleteBrand,
    getAllCars,
    getCar,
    updateCar,
    deleteCar
} from '../controllers/adminController.js'
import uploadToS3 from '../middleware/uploadToS3.js'
import authAdmin from '../middleware/authAdmin.js'

const adminRoute = express.Router()

// ==================== AUTH ROUTES ====================
adminRoute.post('/register', adminRegister)
adminRoute.post('/login', adminLogin)

// ==================== BRAND ROUTES ====================
adminRoute.post('/brands', authAdmin, uploadToS3([{ name: "image", folder: "brands" }]), addBrand)
adminRoute.get('/brands', authAdmin, getAllBrand)
adminRoute.get('/brands/:id', authAdmin, getBrand)
adminRoute.put('/brands/:id', authAdmin, uploadToS3([{ name: "image", folder: "brands" }]), updateBrand)
adminRoute.delete('/brands/:id', authAdmin, deleteBrand)

// ==================== CAR ROUTES ====================
adminRoute.post('/cars', authAdmin, uploadToS3([{ name: "images", folder: "cars", maxCount: 10 }]), addCar)
adminRoute.get('/cars', authAdmin, getAllCars)
adminRoute.get('/cars/:id', authAdmin, getCar)
adminRoute.put('/cars/:id', authAdmin, uploadToS3([{ name: "images", folder: "cars", maxCount: 10 }]), updateCar)
adminRoute.delete('/cars/:id', authAdmin, deleteCar)

// ==================== LEGACY ROUTES (for backward compatibility) ====================
adminRoute.post("/add-brand", authAdmin, uploadToS3([{ name: "image", folder: "brands" }]), addBrand)
adminRoute.post("/add-car", authAdmin, uploadToS3([{ name: "images", folder: "cars", maxCount: 10 }]), addCar)
adminRoute.get("/all-brands", authAdmin, getAllBrand)

export default adminRoute