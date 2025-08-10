import { getrecieversocketid } from "../lib/socket.js";
import socket from "../lib/socket.js";
const { io } = socket;
import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import { v2 as cloudinary } from "cloudinary";
export const getusersforsidebar = async (req, res) => {
  try {
    const loggedinuserid = req.user._id;
    const filteredusers = await User.find({
      _id: { $ne: loggedinuserid },
    }).select("-password");
    return res.status(200).json(filteredusers);
  } catch (error) {
    console.log("error in getusersforsidebar", error);
    return res.status(500).json("internal server error");
  }
};
export const getmessages = async (req, res) => {
  try {
    const { id: usertochatid } = req.params;
    const myid = req.user.id;
    const message = await Message.find({
      $or: [
        { senderid: myid, recieverid: usertochatid },
        { senderid: usertochatid, recieverid: myid },
      ],
    }).sort({ createdAt: -1 });
    return res.status(200).json(message);
  } catch (error) {
    console.log("error in getmessages", error);
    return res.status(500).json("internal server error");
  }
};

export const sendmessage = async (req, res) => {
  try {
    const { text, image } = req.body;
    const { id: recieverid } = req.params;
    const senderid = req.user.id;
    let imageurl;
    if (image) {
      const uploadresponse = await cloudinary.uploader.upload(image);
      imageurl = uploadresponse.secure_url;
    }
    const newmessage = new Message({
      senderid,
      recieverid,
      text,
      image: imageurl,
    });

    await newmessage.save();
    const recieversocketid = getrecieversocketid(recieverid);
    if (recieversocketid) {
      io.to(recieversocketid).emit("newmessage", newmessage);
    }
    return res.status(201).json(newmessage);
  } catch (error) {
    console.log("error in send message", error);
    return res.status(500).json("internal server error");
  }
};
