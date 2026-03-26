import mongoose from "mongoose";

const brandSchema = new mongoose.Schema({
    name: {
        type: String, required: true, unique: true,
    },
    image: { type: String, required: true }, // S3 URL

}, { timestamps: true })

export default mongoose.model("Brand", brandSchema)