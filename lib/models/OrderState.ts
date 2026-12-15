import mongoose, { Schema, Document, Model } from "mongoose";

export interface IOrderState extends Document {
  currentOrder: number;
  waterBottleCount: number;
  showOrders: boolean;
  showPayFirst: boolean;
  cornHighlightInterval: number;
  cornSpotlightPosition: "full" | "right-photo" | "right-column";
}

const OrderStateSchema = new Schema<IOrderState>(
  {
    currentOrder: { type: Number, default: 1 },
    waterBottleCount: { type: Number, default: 0 },
    showOrders: { type: Boolean, default: true },
    showPayFirst: { type: Boolean, default: true },
    cornHighlightInterval: { type: Number, default: 30 },
    cornSpotlightPosition: {
      type: String,
      enum: ["full", "right-photo", "right-column"],
      default: "right-column",
    },
  },
  { timestamps: true }
);

const OrderState: Model<IOrderState> =
  mongoose.models.OrderState ||
  mongoose.model<IOrderState>("OrderState", OrderStateSchema);

export default OrderState;
