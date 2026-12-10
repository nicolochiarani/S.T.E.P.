import mongoose from "mongoose";

const schoolDocumentSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      required: true,
      trim: true,
    },
    fileSize: {
      type: Number,
      required: true,
      min: 0,
    },
    fileData: {
      type: Buffer,
      required: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indici per elencare i moduli attivi della scuola entro 2 secondi (RNF4)
schoolDocumentSchema.index({ schoolId: 1, active: 1 });

export const SchoolDocument = mongoose.model("SchoolDocument", schoolDocumentSchema);
