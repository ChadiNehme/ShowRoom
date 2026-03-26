import { StatusCodes } from "http-status-codes"
import Brand from "../models/brandModel.js"
import Car from "../models/carModel.js"
import { NotFoundError } from "../errors/index.js"

// ==================== PUBLIC BRAND ENDPOINTS ====================

export const getAllBrandsPublic = async (req, res) => {
    const page = Number(req.query.page) || 1
    const limit = Number(req.query.limit) || 10
    const skip = (page - 1) * limit

    const brands = await Brand.find()
        .skip(skip)
        .limit(limit)
        .sort('-createdAt')

    const total = await Brand.countDocuments()

    res.status(StatusCodes.OK).json({
        success: true,
        count: brands.length,
        total,
        brands,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            pageSize: limit,
            totalItems: total
        }
    })
}

export const getBrandPublic = async (req, res) => {
    const { id } = req.params
    const brand = await Brand.findById(id)
    
    if (!brand) {
        throw new NotFoundError('Brand not found')
    }

    // Get cars count for this brand
    const carsCount = await Car.countDocuments({ brand: id })

    res.status(StatusCodes.OK).json({
        success: true,
        brand,
        carsCount
    })
}

export const getBrandWithCarsPublic = async (req, res) => {
    const { id } = req.params
    const page = Number(req.query.page) || 1
    const limit = Number(req.query.limit) || 10
    const skip = (page - 1) * limit

    const brand = await Brand.findById(id)
    
    if (!brand) {
        throw new NotFoundError('Brand not found')
    }

    // Get cars for this brand with pagination
    const cars = await Car.find({ brand: id })
        .skip(skip)
        .limit(limit)
        .sort('-createdAt')

    const total = await Car.countDocuments({ brand: id })

    res.status(StatusCodes.OK).json({
        success: true,
        brand,
        cars,
        count: cars.length,
        total,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            pageSize: limit,
            totalItems: total
        }
    })
}

// ==================== PUBLIC CAR ENDPOINTS ====================

export const getAllCarsPublic = async (req, res) => {
    const page = Number(req.query.page) || 1
    const limit = Number(req.query.limit) || 12
    const skip = (page - 1) * limit
    const { brand, search } = req.query
    
    const filter = {}

    // Filter by brand if provided
    if (brand) {
        filter.brand = brand
    }

    // Search by name or description
    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } }
        ]
    }

    const cars = await Car.find(filter)
        .populate('brand', 'name image')
        .skip(skip)
        .limit(limit)
        .sort('-createdAt')

    const total = await Car.countDocuments(filter)

    res.status(StatusCodes.OK).json({
        success: true,
        count: cars.length,
        total,
        cars,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            pageSize: limit,
            totalItems: total
        }
    })
}

export const getCarPublic = async (req, res) => {
    const { id } = req.params
    const car = await Car.findById(id).populate('brand', 'name image')
    
    if (!car) {
        throw new NotFoundError('Car not found')
    }

    res.status(StatusCodes.OK).json({
        success: true,
        car
    })
}

export const getCarsByBrandPublic = async (req, res) => {
    const { brandId } = req.params
    const page = Number(req.query.page) || 1
    const limit = Number(req.query.limit) || 12
    const skip = (page - 1) * limit
    const { search } = req.query

    // Verify brand exists
    const brand = await Brand.findById(brandId)
    if (!brand) {
        throw new NotFoundError('Brand not found')
    }

    const filter = { brand: brandId }

    // Add search if provided
    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } }
        ]
    }

    const cars = await Car.find(filter)
        .populate('brand', 'name image')
        .skip(skip)
        .limit(limit)
        .sort('-createdAt')

    const total = await Car.countDocuments(filter)

    res.status(StatusCodes.OK).json({
        success: true,
        brand,
        count: cars.length,
        total,
        cars,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            pageSize: limit,
            totalItems: total
        }
    })
}

