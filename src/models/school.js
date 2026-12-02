import mongoose from "mongoose";

const schoolSchema = new mongoose.Schema(
  {
    vatNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    schoolType: {
      type: String,
      required: true,
      enum: ["superiore", "università"],
    },
    domain: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      set: (v) => (v ? v.replace(/^@/, "").trim().toLowerCase() : v),
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      required: true,
      enum: ["school"],
      default: "school",
    },
    profilePicture: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const School = mongoose.model("School", schoolSchema);
