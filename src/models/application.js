import mongoose from "mongoose";

const fileSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true,
    },
    contentType: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    data: {
      type: Buffer,
      required: true,
    },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
      enum: ["pending", "awaiting_school", "active", "rejected", "cancelled", "completed"],
    },
    changedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    role: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    internshipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Internship",
      required: true,
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
      required: true,
    },
    cv: {
      type: fileSchema,
      required: true,
    },
    coverLetter: {
      type: fileSchema,
      required: true,
    },
    extraAttachments: {
      type: [fileSchema],
      default: [],
    },
    status: {
      type: String,
      required: true,
      enum: ["pending", "awaiting_school", "active", "rejected", "cancelled", "completed"],
      default: "pending",
    },
    rejectionReason: {
      type: String,
      trim: true,
    },
    statusHistory: {
      type: [statusHistorySchema],
      required: true,
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Indici per velocizzare le query di ricerca per studente/tirocinio/scuola
applicationSchema.index({ studentId: 1, internshipId: 1 });
applicationSchema.index({ schoolId: 1 });

export const Application = mongoose.model("Application", applicationSchema);
