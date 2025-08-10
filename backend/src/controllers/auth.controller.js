import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { generatetoken } from "../lib/utils.js";
import cloudinary from "../lib/cloudinary.js";
export const signup = async (req, res) => {
  const { fullname, email, password } = req.body;

  try {
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }
    if ((!email, !password, !fullname)) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const userexist = await User.findOne({ email });
    if (userexist) {
      return res.status(400).json({ message: "User already exist" });
    }
    const salt = await bcrypt.genSalt(10);
    const hashpass = await bcrypt.hash(password, salt);
    const newuser = new User({
      email,
      fullname,
      password: hashpass,
    });
    if (newuser) {
      await newuser.save();
      generatetoken(newuser._id, res);
      return res.status(200).json({
        message: "User created successfully",
        user: {
          ...newuser._doc,
          password: null,
        },
      });
    } else {
      return res.status(400).json({ message: "invalid user data" });
    }
  } catch (error) {
    console.log("error in singup", error);
    return res.status(500).json({ message: error.message });
  }
};
export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }
    const ismatch = await bcrypt.compare(password, user.password);
    if (!ismatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
    generatetoken(user._id, res);

    return res.status(200).json({
      message: "Login success",
      user: { ...user._doc, password: null },
    });
  } catch (error) {
    console.log("error in login", error);
    return res.status(500).json({ message: error.message });
  }
};
export const logout = async (req, res) => {
  try {
    res.clearCookie("chatjwt");
    return res.status(200).json({ message: "Logout success" });
  } catch (error) {
    console.log("error in logout", error);
    return res.status(500).json({ message: error.message });
  }
};
export const updateprofile = async (req, res) => {
  try {
    const { profilepic } = req.body;
    const userid = req.user._id;
    if (!profilepic) {
      return res.status(400).json({ message: "Profile pic is required" });
    }
    const uploadresponse = await cloudinary.uploader.upload(profilepic);
    const updateduser = await User.findByIdAndUpdate(
      userid,
      { profilepic: uploadresponse.secure_url },
      { new: true }
    );

    res.status(200).json(updateduser);
  } catch (error) {
    console.log("error in logout", error);
    return res.status(500).json({ message: error.message });
  }
};

export const getprofile = async (req, res) => {
  try {
    return res.status(200).json(req.user);
  } catch (error) {
    console.log("error in checkauth", error);
    return res.status(500).json({ message: error.message });
  }
};
