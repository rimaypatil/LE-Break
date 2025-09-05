import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { sendEmail } from "../utils/sendEmail.js";
import { sendSMS } from "../utils/sendSMS.js";

// ---------- HELPERS ----------
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || "7d" });

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

const otpMessage = (otp) =>
  `Enter the OTP and enjoy your meal: ${otp}. It expires in 5 minutes.`;

// ---------- SIGNUP ----------
export const signup = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password)
      return res.status(400).json({ message: "All fields are required" });

    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) return res.status(400).json({ message: "Email already exists" });

    const existingPhone = await User.findOne({ phone });
    if (existingPhone) return res.status(400).json({ message: "Phone number already exists" });

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      password,
      isVerified: false,
    });

    const otp = generateOTP();
    user.otpCode = otp;
    user.otpExpires = new Date(Date.now() + 5 * 60 * 1000);
    await user.save();

    await sendEmail({
      to: user.email,
      subject: "Le-Break Signup OTP",
      html: `<p>${otpMessage(otp)}</p>`,
    });
    await sendSMS({ to: user.phone, body: otpMessage(otp) });

    return res.json({
      message: "Signup successful. OTP sent to your email/phone.",
      tempUserId: user._id,
    });
  } catch (err) {
    console.error("Signup error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

// ---------- VERIFY SIGNUP OTP ----------
export const verifyOtp = async (req, res) => {
  try {
    const { userId, code } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(400).json({ message: "User not found" });
    if (!user.otpCode || !user.otpExpires)
      return res.status(400).json({ message: "No OTP found. Please request again." });

    if (user.otpCode !== code) return res.status(400).json({ message: "Invalid OTP" });
    if (user.otpExpires < new Date()) return res.status(400).json({ message: "OTP expired" });

    user.isVerified = true;
    user.otpCode = null;
    user.otpExpires = null;
    await user.save();

    const token = signToken(user._id);
    const safeUser = {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      points: user.points,
    };
    return res.json({ token, user: safeUser });
  } catch (err) {
    console.error("Verify OTP error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

// ---------- LOGIN (send OTP) ----------
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(400).json({ message: "Invalid credentials" });

    const otp = generateOTP();
    user.otpCode = otp;
    user.otpExpires = new Date(Date.now() + 5 * 60 * 1000);
    await user.save();

    await sendEmail({
      to: user.email,
      subject: "Le-Break Login OTP",
      html: `<p>${otpMessage(otp)}</p>`,
    });
    await sendSMS({ to: user.phone, body: otpMessage(otp) });

    return res.json({
      message: "OTP sent to your email/phone.",
      tempUserId: user._id,
    });
  } catch (err) {
    console.error("Login error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

// ---------- VERIFY LOGIN OTP ----------
export const verifyLoginOtp = async (req, res) => {
  try {
    const { userId, code } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(400).json({ message: "User not found" });
    if (user.otpCode !== code) return res.status(400).json({ message: "Invalid OTP" });
    if (user.otpExpires < new Date()) return res.status(400).json({ message: "OTP expired" });

    user.otpCode = null;
    user.otpExpires = null;
    await user.save();

    const token = signToken(user._id);
    const safeUser = {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      points: user.points,
    };
    return res.json({ token, user: safeUser });
  } catch (err) {
    console.error("Verify Login OTP error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

// ---------- RESEND OTP ----------
export const resendOtp = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(400).json({ message: "User not found" });

    const otp = generateOTP();
    user.otpCode = otp;
    user.otpExpires = new Date(Date.now() + 5 * 60 * 1000);
    await user.save();

    await sendEmail({
      to: user.email,
      subject: "Le-Break OTP",
      html: `<p>${otpMessage(otp)}</p>`,
    });
    await sendSMS({ to: user.phone, body: otpMessage(otp) });

    return res.json({ message: "OTP resent" });
  } catch (err) {
    console.error("Resend OTP error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

// ---------- ME ----------
export const me = async (req, res) => {
  const u = req.user;
  return res.json({
    id: u._id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    points: u.points,
  });
};

// ---------- FORGOT PASSWORD ----------
export const forgotPassword = async (req, res) => {
  try {
    const { emailOrPhone } = req.body;

    const query = emailOrPhone.includes("@")
      ? { email: emailOrPhone.toLowerCase() }
      : { phone: emailOrPhone };

    const user = await User.findOne(query);
    if (!user) {
      return res.status(400).json({ message: "Wrong email or phone number" });
    }

    // ✅ generate token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "15m" });
    user.resetPasswordToken = token;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    // ✅ use token in link
    const resetLink = `http://localhost:5173/reset-password/${token}`;

    await sendEmail({
      to: user.email,
      subject: "Le-Break Password Reset",
      html: `<p>Click the link to reset your password (valid 15 minutes):</p>
             <p><a href="${resetLink}">${resetLink}</a></p>`,
    });
    await sendSMS({
      to: user.phone,
      body: `Reset your Le-Break password: ${resetLink} (valid 15 minutes)`,
    });

    return res.json({ message: "Reset link sent to your email/phone" });
  } catch (err) {
    console.error("Forgot password error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

// ---------- RESET PASSWORD ----------
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    if (!user) return res.status(400).json({ message: "Invalid token" });

    if (user.resetPasswordToken !== token || user.resetPasswordExpires < new Date()) {
      return res.status(400).json({ message: "Reset link invalid or expired" });
    }

    user.password = password; // pre-save hook will hash
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    const newToken = signToken(user._id);
    const safeUser = {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      points: user.points,
    };
    return res.json({ token: newToken, user: safeUser });
  } catch (err) {
    console.error("Reset password error:", err.message);
    return res.status(400).json({ message: "Reset link invalid or expired" });
  }
};

