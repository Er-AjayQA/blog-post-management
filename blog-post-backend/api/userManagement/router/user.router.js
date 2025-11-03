// ***************** Imports ***************** //
const express = require("express");
const router = express.Router();
const userController = require("../controller/user.controller");
const upload = require("../../../config/multer");
const authMiddleware = require("../../../middleware/authMiddleware");

// ***************** Auth Routes ***************** //
router.post(
  "/auth/check-username-availability",
  userController.checkUsernameAvailability
);
router.post("/auth/send-otp", userController.sendOtp);
router.post("/auth/resend-otp", userController.resendOtp);
router.put("/auth/otp-verification", userController.otpVerification);
router.post("/auth/user-signup", userController.userSignup);
router.post("/auth/user-login", userController.login);

// ***************** Profile Picture Routes ***************** //
router.put(
  "/user/upload-profile-picture",
  upload.single("profilePicture"), // 'profilePicture' should match the field name in form-data
  authMiddleware,
  userController.uploadProfilePicture
);

router.get(
  "/user/profile-picture",
  authMiddleware,
  userController.getProfilePicture
);

// ***************** Exports ***************** //
module.exports = router;
