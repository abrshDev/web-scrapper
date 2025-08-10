import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
const BASE_URL = "http://localhost:1900";
export const useAuthStore = create((set, get) => ({
  authuser: null,
  ischeckingauth: true,
  isloggingin: false,
  issigningup: false,
  onlineusers: [],
  isupdatingprofile: false,
  socket: null,

  checkauth: async () => {
    try {
      const res = await axiosInstance.get("/auth/profile");
      set({ authuser: res.data });
      get().connectsocket();
    } catch (error) {
      set({ authUser: null });
    } finally {
      set({ ischeckingauth: false });
    }
  },
  signup: async (data) => {
    set({ issigningup: true });
    try {
      const res = await axiosInstance.post("/auth/signup", data);
      set({ authuser: res.data.user });

      toast.success("Account created successfully");
      get().connectsocket();
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Signup failed";
      toast.error(errorMessage);
    } finally {
      set({ issigningup: false });
    }
  },
  logout: async () => {
    try {
      await axiosInstance.post("/auth/logout");
      set({ authuser: null });

      toast.success("user logged out successfully!");
      get().disconnectsocket();
    } catch (error) {
      toast.error(error.data?.response?.message || "something went wrong");
    }
  },
  updateprofile: async (data) => {
    set({ isupdatingprofile: true });
    try {
      const res = await axiosInstance.put("/auth/updateprofile", data);
      get().getuser();
      set({ authuser: res.data });
      toast.success("Profile updated successfully");
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "something went wrong";
      toast.error(errorMessage);
    } finally {
      set({ isupdatingprofile: false });
    }
  },
  login: async (data) => {
    set({ isloggingin: true });
    try {
      const res = await axiosInstance.post("/auth/login", data);

      set({ authuser: res.data.user });
      toast.success("user logged in successfully!");
      get().connectsocket();
    } catch (error) {
      set({ authuser: null });
      const errorMessage =
        error.response?.data?.message || "something went wrong";
      toast.error(errorMessage);
    } finally {
      set({ isloggingin: false });
    }
  },
  connectsocket: () => {
    const { authuser } = get();
    if (!authuser || get().socket?.connected) return;
    const socket = io(BASE_URL, {
      query: {
        userid: authuser._id,
      },
    });

    socket.connect();
    set({ socket: socket });
    socket.on("onlineusers", (userids) => {
      set({ onlineusers: userids });
    });
  },
  disconnectsocket: () => {
    if (get().socket?.connected) get().socket?.disconnect();
  },
}));
