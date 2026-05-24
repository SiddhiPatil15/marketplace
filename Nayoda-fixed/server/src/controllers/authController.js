import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createAndEmitNotification } from "../services/notificationService.js";

export const registerUser = async (req, res) => {

  try {

    console.log("Register request received:", req.body);

    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    const token = jwt.sign(
  {
    id: user._id,
    role: user.role,
  },
  process.env.JWT_SECRET,
  {
    expiresIn: "7d",
  }
);

// Send welcome notification
await createAndEmitNotification({
  userId: user._id,
  type: "admin_alert",
  title: "Welcome to Nayoda! 🎉",
  message: `Hello ${user.name}, welcome to our platform! Your account has been successfully created.`,
  priority: "medium",
  data: { userId: user._id },
});

res.status(201).json({
  message: "User registered successfully",
  token,
  user,
});

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

export const loginUser = async (req, res) => {

  try {

    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

export const getCurrentUser = async (req, res) => {

  try {

    res.status(200).json({
      message: "Protected Route Accessed",
      user: req.user,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};