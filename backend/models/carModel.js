import mongoose from "mongoose";

const carSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  images: [{ type: String, required: true }], // Array of image URLs
  brand: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Brand',
  },

}, { timestamps: true })
const carModel = mongoose.model('Car', carSchema)
export default carModel
