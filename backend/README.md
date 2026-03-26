# ShowRoom Backend API

A robust RESTful API for a car showroom management system built with Node.js, Express, and MongoDB.

## 🚀 Features

- ✅ **Complete CRUD Operations** for Cars and Brands
- ✅ **JWT Authentication** for secure access
- ✅ **AWS S3 Integration** for image storage
- ✅ **Rate Limiting** to prevent abuse
- ✅ **CORS Enabled** for frontend integration
- ✅ **Request Logging** with Morgan
- ✅ **Custom Error Handling** middleware
- ✅ **Password Hashing** with bcrypt
- ✅ **Schema Validation** with Mongoose
- ✅ **Timestamps** on all models

---

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- AWS S3 Bucket configured
- npm or yarn

---

## 🛠️ Installation

### 1. Clone and Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Setup

Create a `.env` file in the `backend` folder:

```env
# Database
MONGO_URI=mongodb://localhost:27017/showroom
# or MongoDB Atlas
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/showroom

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_LIFETIME=30d

# AWS S3 Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_BUCKET_NAME=your_bucket_name

# Server Configuration
PORT=3000
```

### 3. AWS S3 Setup

1. Create an S3 bucket in AWS
2. Create IAM user with S3 permissions
3. Add credentials to `.env` file
4. Make sure bucket allows public read access for images

---

## 🎯 Running the Application

### Development Mode (with auto-restart)
```bash
npm start
```

### Production Mode
```bash
node app.js
```

The server will start on `http://localhost:3000`

---

## 📚 API Endpoints

### Authentication
- `POST /api/admin/register` - Register new admin
- `POST /api/admin/login` - Login admin

### Brands (Protected)
- `POST /api/admin/brands` - Create brand
- `GET /api/admin/brands` - Get all brands
- `GET /api/admin/brands/:id` - Get single brand
- `PUT /api/admin/brands/:id` - Update brand
- `DELETE /api/admin/brands/:id` - Delete brand

### Cars (Protected)
- `POST /api/admin/cars` - Create car
- `GET /api/admin/cars` - Get all cars (supports filtering & search)
- `GET /api/admin/cars/:id` - Get single car
- `PUT /api/admin/cars/:id` - Update car
- `DELETE /api/admin/cars/:id` - Delete car

📖 **Full API Documentation:** See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

---

## 🏗️ Project Structure

```
backend/
├── app.js                    # Application entry point
├── package.json              # Dependencies and scripts
├── .env                      # Environment variables (create this)
├── config/
│   └── aws-config.js         # AWS S3 configuration
├── controllers/
│   └── adminController.js    # Business logic for all endpoints
├── db/
│   └── connect.js            # Database connection helper
├── errors/
│   ├── custom-api-error.js   # Base error class
│   ├── bad-request-error.js  # 400 errors
│   ├── not-found-error.js    # 404 errors
│   ├── unauthenticated-error.js # 401 errors
│   └── index.js              # Error exports
├── middleware/
│   ├── authAdmin.js          # JWT authentication middleware
│   ├── error-handler.js      # Global error handler
│   ├── notFound.js           # 404 handler
│   └── uploadToS3.js         # S3 upload middleware
├── models/
│   ├── adminModel.js         # Admin schema
│   ├── brandModel.js         # Brand schema
│   └── carModel.js           # Car schema
└── routes/
    └── adminRoutes.js        # API route definitions
```

---

## 🔐 Security Features

### Implemented
- ✅ JWT token authentication
- ✅ Password hashing with bcrypt
- ✅ Rate limiting (100 requests per 15 minutes)
- ✅ CORS configuration
- ✅ Input validation
- ✅ Duplicate entry checks
- ✅ Proper error messages (no sensitive data leaked)

### Best Practices
- Environment variables for secrets
- Async error handling with Express 5
- MongoDB injection prevention
- Mongoose schema validation

---

## 📊 Database Models

### Admin
```javascript
{
  name: String (required),
  email: String (required, unique, validated),
  password: String (required, hashed, min 6 chars),
  createdAt: Date,
  updatedAt: Date
}
```

### Brand
```javascript
{
  name: String (required, unique),
  image: String (required, S3 URL),
  createdAt: Date,
  updatedAt: Date
}
```

### Car
```javascript
{
  name: String (required),
  description: String (required),
  image: String (required, S3 URL),
  brand: ObjectId (ref: Brand),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🧪 Testing the API

### Using cURL

**Register Admin:**
```bash
curl -X POST http://localhost:3000/api/admin/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@test.com","password":"password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"password123"}'
```

**Create Brand:**
```bash
curl -X POST http://localhost:3000/api/admin/brands \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "name=Toyota" \
  -F "image=@/path/to/image.jpg"
```

### Using Postman

1. **Register/Login** to get JWT token
2. Add token to Authorization header: `Bearer YOUR_TOKEN`
3. For file uploads, use `form-data` body type
4. Test all endpoints as per API documentation

---

## 🚨 Error Handling

The API returns consistent error responses:

```json
{
  "msg": "Error message describing the issue"
}
```

Common status codes:
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/missing token)
- `404` - Not Found (resource doesn't exist)
- `429` - Too Many Requests (rate limit)
- `500` - Internal Server Error

---

## 📝 Development Notes

### Adding New Endpoints

1. Create controller function in `controllers/adminController.js`
2. Add route in `routes/adminRoutes.js`
3. Add authentication middleware if needed
4. Update API documentation

### Database Queries

All queries use async/await and are automatically caught by Express 5. Custom errors are thrown for validation failures.

### File Uploads

Files are uploaded directly to S3 using `multer-s3`. The middleware returns the S3 URL which is stored in the database.

---

## 🐛 Troubleshooting

### Database Connection Failed
- Check MONGO_URI in `.env`
- Ensure MongoDB is running (local) or Atlas IP is whitelisted

### JWT Token Invalid
- Check JWT_SECRET matches between requests
- Token expires after JWT_LIFETIME (default 30 days)

### File Upload Failed
- Verify AWS credentials in `.env`
- Check S3 bucket permissions
- Ensure bucket name is correct

### Rate Limit Error
- Wait 15 minutes or adjust limit in `app.js`
- Default: 100 requests per 15 minutes per IP

---

## 📦 Dependencies

### Production
- **express** (^5.1.0) - Web framework
- **mongoose** (^8.15.2) - MongoDB ODM
- **jsonwebtoken** (^9.0.2) - JWT authentication
- **bcrypt** (^6.0.0) - Password hashing
- **cors** (^2.8.5) - Cross-origin resource sharing
- **morgan** (^1.10.1) - HTTP request logger
- **express-rate-limit** (^8.2.1) - Rate limiting
- **multer** (^2.0.2) - File upload handling
- **multer-s3** (^3.0.1) - S3 upload integration
- **@aws-sdk/client-s3** (^3.917.0) - AWS S3 client
- **dotenv** (^16.5.0) - Environment variables
- **http-status-codes** (^2.3.0) - HTTP status constants

### Development
- **nodemon** (^3.1.10) - Auto-restart on file changes

---

## 🎯 Future Enhancements

- [ ] Pagination for large datasets
- [ ] Advanced search and filtering
- [ ] Image optimization before upload
- [ ] Refresh token implementation
- [ ] Email verification
- [ ] Password reset functionality
- [ ] Admin roles and permissions
- [ ] Audit logs
- [ ] Unit and integration tests
- [ ] API documentation with Swagger
- [ ] Docker containerization
- [ ] CI/CD pipeline

---

## 👨‍💻 Author

Built with ❤️ using Node.js, Express, and MongoDB

---

## 📄 License

ISC

---

## 🤝 Contributing

This is a private project. For issues or suggestions, please contact the project owner.

---

## 📞 Support

For questions or issues:
1. Check API_DOCUMENTATION.md
2. Review error messages in console
3. Verify environment variables
4. Check MongoDB and AWS S3 connections

---

**Happy Coding! 🚀**

