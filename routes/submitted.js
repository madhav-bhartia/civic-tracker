const express = require("express");
const Report = require("../models/Report");

const router = express.Router();

const statusCycle = {
  "Reported": "In Progress",
  "In Progress": "Resolved",
  "Resolved": "Reported"
};

router.get("/", async (req, res) => {
  try {
    const reports = await Report.find().sort({ timestamp: -1 }).lean();
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: "Failed to load reports" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const existing = await Report.findOne({ id: req.params.id });

    if (!existing) {
      return res.status(404).json({ error: "Report not found" });
    }

    const currentStatus = existing.status || "Reported";
    const requestedStatus = req.body && req.body.status;
    const nextStatus = Object.hasOwn(statusCycle, requestedStatus)
      ? requestedStatus
      : (statusCycle[currentStatus] || "In Progress");

    const updated = await Report.findOneAndUpdate(
      { id: req.params.id },
      { status: nextStatus },
      { new: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to update report" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Report.findOneAndDelete({ id: req.params.id });

    if (!deleted) {
      return res.status(404).json({ error: "Report not found" });
    }

    res.json({ message: "Report deleted", id: deleted.id });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete report" });
  }
});

module.exports = router;
