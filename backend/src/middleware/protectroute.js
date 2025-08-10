import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
export const protectroute = async (req, res, next) => {
  try {
    const token = req.cookies.chatjwt;
    if (!token) {
      return res.status(401).json({ message: "Not authorized" });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userid).select("-password");
    req.user = user;
    next();
  } catch (error) {
    console.log("error in protect route", error);
  }
};
