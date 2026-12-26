
const User = require("../models/user");
const bcrypt = require("bcrypt");
const OTP = require("../models/OTP");
const { sendOTPEmail } = require("../utils/email");
const jwt = require("jsonwebtoken");

const generateAuthToken = (user) => {
  return jwt.sign(
    { _id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
};

// Register user
exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "user",
      isverified: false
    });

    const otp = Math.floor(100000 + Math.random() * 900000);

    await OTP.create({
      email,
      otp,
      action: "account_verification"
    });

    await sendOTPEmail(email, otp, "account_verification");

    res.status(201).json({
      message: "User registered successfully. Please verify your email.",
      user: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      }
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login user
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });

    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      existingUser.password
    );

    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (!existingUser.isverified && existingUser.role === "user") {
      const otp = Math.floor(100000 + Math.random() * 900000);

      await OTP.deleteMany({
        email,
        action: "account_verification"
      });

      await OTP.create({
        email,
        otp,
        action: "account_verification"
      });

      await sendOTPEmail(email, otp, "account_verification");

      return res.status(400).json({
        message: "Please verify your email to complete login."
      });
    }

    res.json({
      message: "Login successful",
      _id: existingUser._id,
      name: existingUser.name,
      email: existingUser.email,
      role: existingUser.role,
      token: generateAuthToken(existingUser)
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Verify OTP
exports.verifyotp = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const otpRecord = await OTP.findOne({
      email,
      otp,
      action: "account_verification"
    });

    if (!otpRecord) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const verifiedUser = await User.findOneAndUpdate(
      { email },
      { $set: { isverified: true } },
      { new: true }
    );

    if (!verifiedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    await OTP.deleteMany({
      email,
      action: "account_verification"
    });

    res.json({
      message: "Email verified successfully",
      _id: verifiedUser._id,
      name: verifiedUser.name,
      email: verifiedUser.email,
      role: verifiedUser.role,
      token: generateAuthToken(verifiedUser)
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
