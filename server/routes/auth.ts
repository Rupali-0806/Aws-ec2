import express from "express";
import { authService, User } from "../lib/auth.js";
import { csrfProtection } from "../middleware/csrf.js";
import { sanitizeInput } from "../lib/security-utils.js";

const router = express.Router();

// Middleware to extract user info from token
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ success: false, error: "Access token required" });
  }

  try {
    const decoded = authService.verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    return res
      .status(401)
      .json({ success: false, error: "Invalid or expired token" });
  }
};

// Sign up endpoint
router.post("/signup", csrfProtection, async (req, res) => {
  try {
    const { email, password, displayName } = req.body;
    const sanitizedEmail = sanitizeInput(email);
    const sanitizedDisplayName = sanitizeInput(displayName);

    if (!email || !password || !displayName) {
      return res.status(400).json({
        success: false,
        error: "Email, password, and display name are required",
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: "Invalid email format",
      });
    }

    // Validate password strength
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        error: "Password must be at least 8 characters long",
      });
    }

    const result = await authService.signUp({ email: sanitizedEmail, password, displayName: sanitizedDisplayName });



    res.status(201).json({
      success: true,
      data: {
        user: result.user,
        token: result.token,
        message:
          "Account created successfully. Please check your email to verify your account.",
      },
    });
  } catch (error: any) {
    console.error("Signup error:", error);
    res.status(400).json({
      success: false,
      error: error.message || "Failed to create account",
    });
  }
});

// Sign in endpoint
router.post("/signin", csrfProtection, async (req, res) => {
  try {
    const { email, password } = req.body;
    const sanitizedEmail = sanitizeInput(email);

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Email and password are required",
      });
    }

    const result = await authService.signIn({ email: sanitizedEmail, password });



    res.json({
      success: true,
      data: {
        user: result.user,
        token: result.token,
        message: "Signed in successfully",
      },
    });
  } catch (error: any) {
    console.error("Signin error:", error);
    res.status(401).json({
      success: false,
      error: error.message || "Invalid credentials",
    });
  }
});

// Verify email endpoint
router.post("/verify-email", csrfProtection, async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        error: "Verification token is required",
      });
    }

    res.json({
      success: true,
      data: {
        message: "Email verification not required",
      },
    });
  } catch (error: any) {
    console.error("Email verification error:", error);
    res.status(400).json({
      success: false,
      error: error.message || "Invalid verification token",
    });
  }
});

// Request password reset
router.post("/request-password-reset", csrfProtection, async (req, res) => {
  try {
    const { email } = req.body;
    const sanitizedEmail = sanitizeInput(email);

    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Email is required",
      });
    }

    res.json({
      success: true,
      data: {
        message: "Password reset not available",
      },
    });
  } catch (error: any) {
    console.error("Password reset request error:", error);
    res.status(400).json({
      success: false,
      error: error.message || "Failed to process password reset request",
    });
  }
});

// Reset password
router.post("/reset-password", csrfProtection, async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        error: "Reset token and new password are required",
      });
    }

    // Validate password strength
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        error: "Password must be at least 8 characters long",
      });
    }

    res.json({
      success: true,
      data: {
        message: "Password reset not available",
      },
    });
  } catch (error: any) {
    console.error("Password reset error:", error);
    res.status(400).json({
      success: false,
      error: error.message || "Failed to reset password",
    });
  }
});

// Change password (for logged-in users)
router.post("/change-password", csrfProtection, authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.userId;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: "Current password and new password are required",
      });
    }

    // Validate password strength
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        error: "New password must be at least 8 characters long",
      });
    }

    await authService.changePassword(userId, currentPassword, newPassword);

    res.json({
      success: true,
      data: {
        message: "Password changed successfully",
      },
    });
  } catch (error: any) {
    console.error("Change password error:", error);
    res.status(400).json({
      success: false,
      error: error.message || "Failed to change password",
    });
  }
});

// Get current user profile
router.get("/profile", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await authService.getUserById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    res.json({
      success: true,
      data: { user },
    });
  } catch (error: any) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to get user profile",
    });
  }
});

// Validate token endpoint
router.post("/validate-token", csrfProtection, async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        error: "Token is required",
      });
    }

    const decoded = authService.verifyToken(token);
    const user = await authService.getUserById(decoded.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    res.json({
      success: true,
      data: { user, valid: true },
    });
  } catch (error: any) {
    res.status(401).json({
      success: false,
      error: "Invalid token",
      valid: false,
    });
  }
});

export default router;
