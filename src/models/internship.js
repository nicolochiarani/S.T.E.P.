import mongoose from "mongoose";

const fileSchema = new mongoose.Schema({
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
});

const internshipSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    activities: {
      type: String,
      required: true,
      trim: true,
    },
    requirements: {
      type: String,
      required: true,
      trim: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    availableSpots: {
      type: Number,
      required: true,
      min: [0, "Disponibilità posti minima 0"],
    },
    target: {
      type: String,
      required: true,
      enum: ["high_school", "university", "both"],
    },
    workMode: {
      type: String,
      required: true,
      enum: ["onsite", "remote", "hybrid"],
    },
    sector: {
      type: String,
      required: true,
      trim: true,
    },
    keywords: {
      type: [String],
      default: [],
    },
    coverImage: {
      type: fileSchema,
      required: false,
    },
    attachments: {
      type: [fileSchema],
      default: [],
      validate: [
        (val) => val.length <= 3,
        "Il numero massimo di allegati consentiti è 3",
      ],
    },
    status: {
      type: String,
      required: true,
      enum: ["active", "archived"],
      default: "active",
    },
    archivedAt: {
      type: Date,
    },
    location: {
      type: String,
      trim: true,
      default: "",
    },
    targetLevel: {
      type: String,
      trim: true,
      default: "",
    },
    totalSpots: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

// Indici per garantire tempi di risposta inferiori ai 2 secondi (RNF4)
internshipSchema.index({ status: 1, target: 1, sector: 1, companyId: 1, workMode: 1, location: 1, availableSpots: 1 });
internshipSchema.index({
  title: "text",
  sector: "text",
  keywords: "text",
  description: "text",
  activities: "text",
  requirements: "text"
}, {
  weights: {
    title: 10,
    sector: 5,
    keywords: 5,
    description: 3,
    activities: 2,
    requirements: 2
  },
  name: "internship_search_text_index"
});
internshipSchema.index({ archivedAt: 1 }, { expireAfterSeconds: 157680000 });

export const Internship = mongoose.model("Internship", internshipSchema);
