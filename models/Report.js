const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    category: { type: String, default: "pothole" },
    priority: { type: String, default: "Standard" },
    title: { type: String, required: true },
    location: { type: String, required: true },
    roadName: { type: String, default: "" },
    sector: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    pinCode: { type: String, default: "" },
    severity: { type: Number, default: 5 },
    status: { type: String, default: "Reported" },
    timestamp: { type: String, default: () => new Date().toISOString() },
    time: { type: String, default: "Just now" },
    author: { type: String, default: "Anonymous" },
    lanePosition: { type: String },
    poleId: { type: String },
    issueType: { type: String },
    polePosition: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Report", reportSchema);
