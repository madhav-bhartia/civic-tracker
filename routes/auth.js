const express = require("express");
const fs = require("fs");
const path = require("path");
const User = require("../models/User");

const router = express.Router();
const usersFilePath = path.join(__dirname, "..", "users.json");

router.post("/signup", async (req, res) => {
  try {
    const { name, email, role, pincode, password } = req.body;

    if (!name || !email || !pincode || !password) {
      return res.status(400).json({ error: "All required fields must be provided" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ error: "Email is already registered" });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      role: role || "Citizen",
      pincode: String(pincode).trim(),
      password: String(password)
    });

    res.status(201).json({
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        pincode: user.pincode
      }
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to create account" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail, password: String(password) });

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    res.json({
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        pincode: user.pincode
      }
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to sign in" });
  }
});

router.get("/users-json", async (req, res) => {
  try {
    if (!fs.existsSync(usersFilePath)) {
      return res.json([]);
    }
    const content = await fs.promises.readFile(usersFilePath, "utf8");
    const users = content.trim() ? JSON.parse(content) : [];
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "Failed to read users.json" });
  }
});

router.post("/users-json", async (req, res) => {
  try {
    let usersToSave;

    if (Array.isArray(req.body)) {
      usersToSave = req.body;
    } else if (req.body && req.body.email) {
      let existing = [];
      if (fs.existsSync(usersFilePath)) {
        const content = await fs.promises.readFile(usersFilePath, "utf8");
        existing = content.trim() ? JSON.parse(content) : [];
      }
      existing.push({
        name: req.body.name || "",
        email: req.body.email,
        role: req.body.role || "Citizen",
        pincode: req.body.pincode || ""
      });
      usersToSave = existing;
    } else {
      usersToSave = await User.find({}, { _id: 0, password: 0, __v: 0, createdAt: 0, updatedAt: 0 }).lean();
    }

    await fs.promises.writeFile(usersFilePath, JSON.stringify(usersToSave, null, 2), "utf8");
    res.status(201).json({ message: "Saved users to users.json", users: usersToSave });
  } catch (err) {
    res.status(500).json({ error: "Failed to save users.json" });
  }
});

module.exports = router;
