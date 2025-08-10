import express from "express";
import {
  signup,
  login,
  logout,
  updateprofile,
  getprofile,
} from "../controllers/auth.controller.js";
import { protectroute } from "../middleware/protectroute.js";
const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);

router.put("/updateprofile", protectroute, updateprofile);
router.get("/profile", protectroute, getprofile);
export default router;
