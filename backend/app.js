import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import { notFound } from './middleware/notFound.js';
import errorHandlerMiddleware from './middleware/error-handler.js';
import dotenv from 'dotenv'
import { connect } from 'mongoose';
import adminRoute from './routes/adminRoutes.js';
import publicRoute from './routes/publicRoutes.js';

dotenv.config()

const app = express()

// Security Middleware
app.use(cors())

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500, // limit each IP to 500 requests per windowMs (increased for development)
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            msg: 'Too many requests from this IP, please try again later.'
        })
    }
})
app.use('/api/', limiter)

// Logging Middleware
app.use(morgan('dev'))

// Body parser
app.use(express.json())

// Routes
app.use('/api/admin', adminRoute)
app.use('/api/public', publicRoute)

// Error handlers
app.use(notFound)
app.use(errorHandlerMiddleware)

const PORT = process.env.PORT || 3000

const start = async () => {
    try {
        await connect(process.env.MONGO_URI)
        console.log('Database connected successfully')
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`)
        })
    } catch (error) {
        console.log('Failed to start server:', error);
        process.exit(1)
    }
}
start()


