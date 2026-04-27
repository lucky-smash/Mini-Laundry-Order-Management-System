import mongoose from "mongoose";
import { ORDER_STATUSES } from "../constants/pricing.js";

const garmentSchema = new mongoose.Schema(
  {
    garmentType: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true
    },
    customerName: {
      type: String,
      required: true,
      trim: true
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true
    },
    garments: {
      type: [garmentSchema],
      validate: [(value) => value.length > 0, "At least one garment is required"]
    },
    totalBillAmount: {
      type: Number,
      required: true,
      min: 0
    },
    estimatedDeliveryDate: {
      type: Date
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "RECEIVED"
    }
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
