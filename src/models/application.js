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
      enum: ["pending", "accepted", "awaiting_school", "active", "rejected", "cancelled", "completed"],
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
    },
    cv: {
      type: fileSchema,
    },
    coverLetter: {
      type: fileSchema,
    },
    extraAttachments: {
      type: [fileSchema],
      default: [],
    },
    status: {
      type: String,
      required: true,
      enum: ["pending", "accepted", "awaiting_school", "active", "rejected", "cancelled", "completed"],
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
    evaluation: {
      punctuality: {
        type: Number,
        min: 1,
        max: 4,
      },
      reliability: {
        type: Number,
        min: 1,
        max: 4,
      },
      technicalSkills: {
        type: Number,
        min: 1,
        max: 4,
      },
      autonomy: {
        type: Number,
        min: 1,
        max: 4,
      },
      teamwork: {
        type: Number,
        min: 1,
        max: 4,
      },
      communication: {
        type: Number,
        min: 1,
        max: 4,
      },
    },
    feedback: {
      type: String,
      trim: true,
      maxLength: 1500,
    },
    certificateUnlocked: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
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
