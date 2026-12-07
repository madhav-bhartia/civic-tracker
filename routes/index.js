const express = require("express");
const Report = require("../models/Report");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const reports = await Report.find().sort({ timestamp: -1 }).lean();
    const totals = { reported: 0, "in progress": 0, resolved: 0 };

    for (const report of reports) {
      if (typeof report.status !== "string") continue;
      const status = report.status.trim().toLowerCase().replace(/[-_]+/g, " ");
      if (Object.hasOwn(totals, status)) {
        totals[status] += 1;
      }
    }

    res.json({ totals, reports });
  } catch (err) {
    res.status(500).json({ error: "Failed to load dashboard data" });
  }
});

module.exports = router;
