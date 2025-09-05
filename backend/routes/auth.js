// routes/auth.js
const express = require("express");
const router = express.Router();

const ADMIN_EMAIL = "youradmin@gmail.com";
const ADMIN_PASSWORD = "yourStrongPassword";

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    return res.json({
      token: "admin-token", // in real apps, use JWT
      role: "admin",
      email,
    });
  }

  // ⬇️ Existing user login logic (database check, bcrypt compare, etc.)
  res.status(401).json({ message: "Invalid credentials" });
});

module.exports = router;
