import { Router } from "express";
import {
  signup,
  verifyOtp,
  login,
  verifyLoginOtp,
  resendOtp,
  me,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

// Auth core
router.post("/signup", signup);
router.post("/verify-otp", verifyOtp);

router.post("/login", login);
router.post("/verify-login-otp", verifyLoginOtp);
router.post("/resend-otp", resendOtp);

// Me
router.get("/me", protect, me);



router.post("/forgot-password", forgotPassword);   // 👈 Add this
router.post("/reset-password/:token", resetPassword); // 👈 Add this

export default router;
