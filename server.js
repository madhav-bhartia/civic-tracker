const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const User = require("./models/User");
const Report = require("./models/Report");
const authRoutes = require("./routes/auth");
const indexRoutes = require("./routes/index");
const formRoutes = require("./routes/form");
const submittedRoutes = require("./routes/submitted");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/auth", authRoutes);
app.use("/api/index", indexRoutes);
app.use("/api/form", formRoutes);
app.use("/api/submitted", submittedRoutes);

async function seedStarterData() {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    await User.create({
      name: "Demo Citizen",
      email: "demo@civic.org",
      password: "pass123",
      role: "Citizen",
      pincode: "122001"
    });
  }

  const reportCount = await Report.countDocuments();
  if (reportCount === 0) {
    const now = Date.now();
    await Report.insertMany([
      {
        id: "REP-1001",
        category: "pothole",
        priority: "High",
        title: "Deep Pothole on Main St",
        location: "Main St & 4th Ave",
        roadName: "Main St",
        sector: "Main St",
        city: "Gurugram",
        state: "Haryana",
        pinCode: "122001",
        severity: 8,
        lanePosition: "Center Lane",
        status: "Reported",
        timestamp: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
        time: "2 hours ago",
        author: "Demo Citizen"
      },
      {
        id: "REP-1002",
        category: "streetlight",
        priority: "Standard",
        title: "Broken Streetlight",
        location: "Sector 4 Park",
        roadName: "Elm St",
        sector: "Sector 4",
        city: "Gurugram",
        state: "Haryana",
        pinCode: "122001",
        severity: 6,
        poleId: "ST-1042",
        issueType: "Completely Dark / Not Working",
        polePosition: "Right Sidewalk",
        status: "In Progress",
        timestamp: new Date(now - 24 * 60 * 60 * 1000).toISOString(),
        time: "1 day ago",
        author: "Demo Citizen"
      },
      {
        id: "REP-1003",
        category: "pothole",
        priority: "Standard",
        title: "Fallen Tree Branch",
        location: "Park Blvd, Sector 4",
        roadName: "Park Blvd",
        sector: "Sector 4",
        city: "Gurugram",
        state: "Haryana",
        pinCode: "122001",
        severity: 4,
        lanePosition: "Left Lane",
        status: "Resolved",
        timestamp: new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString(),
        time: "3 days ago",
        author: "Demo Citizen"
      }
    ]);
  }
}

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:2007/civictracker";

mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log("Connected to MongoDB");
    await seedStarterData();
    app.listen(PORT, () => {
      console.log("CivicTracker server running at http://localhost:" + PORT);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
  });
