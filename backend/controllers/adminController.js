import { BadRequestError, NotFoundError, UnauthenticatedError } from "../errors/index.js"
import Admin from "../models/adminModel.js"
import { StatusCodes } from "http-status-codes"
import Brand from "../models/brandModel.js"
import Car from "../models/carModel.js"


export const adminRegister = async (req, res) => {
    const admin = await Admin.create({ ...req.body })
    const adminToken = admin.createJWT()
    res.status(StatusCodes.CREATED).json({ adminToken })
}

export const adminLogin = async (req, res) => {
    const { email, password } = req.body
    if (!email || !password) {
        throw new BadRequestError('Please provide email and password')
    }
    const admin = await Admin.findOne({ email })
    if (!admin) {
        throw new UnauthenticatedError('admin does not exist')
    }
    const isPasswordCorrect = await admin.comparePassword(password)
    if (!isPasswordCorrect) {
        throw new UnauthenticatedError('Invalid Credentials')
    }
    const token = admin.createJWT();
    res.status(StatusCodes.OK).json({ admin: { name: admin.name }, token })
}

export const addBrand = async (req, res) => {
    const { name } = req.body
    if (!name || !req.files?.image || !req.files.image[0]) {
        throw new BadRequestError('All fields including image are required')
    }
    const existing = await Brand.findOne({ name });
    if (existing) {
        throw new BadRequestError("Brand with this name already exists");
    }
    // Get the uploaded image URL from multer-s3
    const imageUrl = req.files.image[0].location;
    // Create new path
    const newBrand = new Brand({
        name,
        image: imageUrl,
    });

    await newBrand.save();

    res.status(StatusCodes.CREATED).json({
        message: "brand created successfully",
        brand: newBrand,
    });
}

export const addCar = async (req, res) => {
    const { name, description, brand } = req.body
    if (!name || !description || !brand || !req.files?.images || req.files.images.length === 0) {
        throw new BadRequestError('All fields are required including at least one image')
    }
    const isBrandExist = await Brand.findById(brand)
    if (!isBrandExist) {
        throw new NotFoundError('brand not found')
    }
    // Get all uploaded image URLs from multer-s3
    const imageUrls = req.files.images.map(file => file.location);
    const newCar = new Car({
        name,
        description,
        images: imageUrls,
        brand
    })
    await newCar.save()
    res.status(StatusCodes.CREATED).json({
        message: "Car created successfully",
        car: newCar,
    })
}

export const getAllBrand = async (req, res) => {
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

export const getBrand = async (req, res) => {
    const { id } = req.params
    const brand = await Brand.findById(id)
    if (!brand) {
        throw new NotFoundError('Brand not found')
    }
    res.status(StatusCodes.OK).json({ success: true, brand })
}

export const updateBrand = async (req, res) => {
    const { id } = req.params
    const { name } = req.body
    
    if (!name) {
        throw new BadRequestError('Brand name is required')
    }

    // Check if name is taken by another brand
    const existing = await Brand.findOne({ name, _id: { $ne: id } })
    if (existing) {
        throw new BadRequestError('Brand with this name already exists')
    }

    const updateData = { name }
    
    // If new image is uploaded
    if (req.files?.image && req.files.image[0]) {
        updateData.image = req.files.image[0].location
    }

    const brand = await Brand.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true
    })

    if (!brand) {
        throw new NotFoundError('Brand not found')
    }

    res.status(StatusCodes.OK).json({
        success: true,
        message: 'Brand updated successfully',
        brand
    })
}

export const deleteBrand = async (req, res) => {
    const { id } = req.params
    
    // Check if any cars are associated with this brand
    const carsCount = await Car.countDocuments({ brand: id })
    if (carsCount > 0) {
        throw new BadRequestError(`Cannot delete brand. ${carsCount} car(s) are associated with it`)
    }

    const brand = await Brand.findByIdAndDelete(id)
    if (!brand) {
        throw new NotFoundError('Brand not found')
    }

    res.status(StatusCodes.OK).json({
        success: true,
        message: 'Brand deleted successfully'
    })
}

// ==================== CAR CRUD OPERATIONS ====================

export const getAllCars = async (req, res) => {
    const page = Number(req.query.page) || 1
    const limit = Number(req.query.limit) || 10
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

export const getCar = async (req, res) => {
    const { id } = req.params
    const car = await Car.findById(id).populate('brand', 'name image')
    
    if (!car) {
        throw new NotFoundError('Car not found')
    }

    res.status(StatusCodes.OK).json({ success: true, car })
}

export const updateCar = async (req, res) => {
    const { id } = req.params
    const { name, description, brand, keepImages } = req.body

    // Validate required fields
    if (!name || !description) {
        throw new BadRequestError('Name and description are required')
    }

    // Verify brand exists if provided
    if (brand) {
        const brandExists = await Brand.findById(brand)
        if (!brandExists) {
            throw new NotFoundError('Brand not found')
        }
    }

    const updateData = { name, description }
    if (brand) updateData.brand = brand

    // Handle images: combine kept images + new uploads
    let finalImages = []
    
    // Add images to keep (if any)
    if (keepImages) {
        if (Array.isArray(keepImages)) {
            finalImages = [...keepImages]
        } else {
            finalImages = [keepImages]
        }
    }
    
    // Add new uploaded images (if any)
    if (req.files?.images && req.files.images.length > 0) {
        const newImageUrls = req.files.images.map(file => file.location)
        finalImages = [...finalImages, ...newImageUrls]
    }
    
    // Only update images if we have any (kept or new)
    if (finalImages.length > 0) {
        updateData.images = finalImages
    }

    const car = await Car.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true
    }).populate('brand', 'name image')

    if (!car) {
        throw new NotFoundError('Car not found')
    }

    res.status(StatusCodes.OK).json({
        success: true,
        message: 'Car updated successfully',
        car
    })
}

export const deleteCar = async (req, res) => {
    const { id } = req.params
    const car = await Car.findByIdAndDelete(id)
    
    if (!car) {
        throw new NotFoundError('Car not found')
    }

    res.status(StatusCodes.OK).json({
        success: true,
        message: 'Car deleted successfully'
    })
}
