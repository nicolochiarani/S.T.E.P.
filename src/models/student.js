import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    surname: {
      type: String,
      required: true,
      trim: true,
    },
    birthDate: {
      type: Date,
      required: true,
    },
    degreeCourse: {
      type: String,
      required: true,
      trim: true,
    },
    targetLevel: {
      type: String,
      required: true,
      enum: ["diploma", "triennale", "magistrale", "ciclo_unico", "altro"],
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
      required: true,
    },
    favoriteInternships: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Internship",
      default: [],
    },
    role: {
      type: String,
      required: true,
      enum: ["student"],
      default: "student",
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

studentSchema.index({ favoriteInternships: 1 });

export const Student = mongoose.model("Student", studentSchema);
