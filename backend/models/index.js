import mongoose from "mongoose";

// 1. Waste Category Model
const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    image: { type: String, required: true },
    examples: [{ type: String }],
    pricePerKg: { type: Number, required: true, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);
export const Category = mongoose.model("Category", categorySchema);

// 2. Service Area Model
const areaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    description: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);
export const Area = mongoose.model("Area", areaSchema);

// 3. Collection Request Model
const requestItemSchema = new mongoose.Schema({
  category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
  categoryName: { type: String, required: true },
  unitPrice: { type: Number, required: true },
  estimatedWeight: { type: Number, required: true, min: 0.1 },
  actualWeight: { type: Number, default: 0 },
  description: { type: String },
  wasteImage: { type: String },
  recyclableWeight: { type: Number, default: 0 },
  nonRecyclableWeight: { type: Number, default: 0 },
  recyclingCenter: { type: String },
  processingNotes: { type: String },
  processingStatus: {
    type: String,
    enum: ["PENDING", "PROCESSED"],
    default: "PENDING",
  },
});

const collectionRequestSchema = new mongoose.Schema(
  {
    requestNumber: { type: String, required: true, unique: true },
    customer: { type: String, required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    operator: { type: String, default: null },
    operatorName: { type: String, default: null },
    items: [requestItemSchema],
    area: { type: mongoose.Schema.Types.ObjectId, ref: "Area", required: true },
    pickupAddress: { type: String, required: true },
    preferredDate: { type: Date, required: true },
    preferredTimeSlot: { type: String, required: true },
    confirmedDate: { type: Date },
    confirmedTimeSlot: { type: String },
    instructions: { type: String },
    collectionProofImage: { type: String },
    collectionNotes: { type: String },
    collectionDate: { type: Date },
    rejectionReason: { type: String },
    estimatedFee: { type: Number, required: true },
    finalFee: { type: Number, default: 0 },
    status: {
      type: String,
      enum: [
        "REQUESTED",
        "APPROVED",
        "REJECTED",
        "SCHEDULED",
        "COLLECTED",
        "AWAITING_PAYMENT",
        "PAID",
        "COMPLETED",
        "CANCELLED",
      ],
      default: "REQUESTED",
    },
    paymentStatus: {
      type: String,
      enum: ["UNPAID", "PENDING", "PAID", "FAILED"],
      default: "UNPAID",
    },
  },
  { timestamps: true }
);
export const CollectionRequest = mongoose.model("CollectionRequest", collectionRequestSchema);

// 4. Payment Transaction Model
const paymentSchema = new mongoose.Schema(
  {
    request: { type: mongoose.Schema.Types.ObjectId, ref: "CollectionRequest", required: true },
    requestNumber: { type: String, required: true },
    customer: { type: String, required: true },
    transactionId: { type: String, required: true, unique: true },
    amount: { type: Number, required: true },
    method: { type: String, default: "STRIPE_OR_SSL" },
    status: { type: String, enum: ["PENDING", "PAID", "FAILED"], default: "PENDING" },
    gatewayResponse: { type: Object },
  },
  { timestamps: true }
);
export const Payment = mongoose.model("Payment", paymentSchema);

// 5. In-App Notification Model
const notificationSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);
export const Notification = mongoose.model("Notification", notificationSchema);