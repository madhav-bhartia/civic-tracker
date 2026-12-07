const express = require("express");
const Report = require("../models/Report");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const data = req.body || {};

    if (!data.title || !data.location) {
      return res.status(400).json({ error: "Title and location are required" });
    }

    const reportId = data.id ? String(data.id) : "REP-" + Math.floor(1000 + Math.random() * 9000);

    const newReport = await Report.create({
      id: reportId,
      category: data.category || "pothole",
      priority: data.priority || "Standard",
      title: String(data.title).trim(),
      location: String(data.location).trim(),
      roadName: data.roadName || "",
      sector: data.sector || "",
      city: data.city || "",
      state: data.state || "",
      pinCode: data.pinCode || "",
      severity: Number(data.severity) || 5,
      status: data.status || "Reported",
      timestamp: data.timestamp || new Date().toISOString(),
      time: data.time || "Just now",
      author: data.author || "Anonymous",
      lanePosition: data.lanePosition,
      poleId: data.poleId,
      issueType: data.issueType,
      polePosition: data.polePosition
    });

    res.status(201).json(newReport);
  } catch (err) {
    res.status(500).json({ error: "Failed to submit report" });
  }
});

module.exports = router;
