import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

export const useChatStore = create((set, get) => ({
  messages: [],
  users: [],
  selecteduser: null,
  isusersloading: false,
  ismessagesloading: false,
  ismessagesending: false,
  getuser: async () => {
    set({ isusersloading: true });
    try {
      const res = await axiosInstance.get("/message/users");
      set({ users: res.data });
    } catch (error) {
      toast.error(error.response.data.message || "something went wrong");
    } finally {
      set({ isusersloading: false });
    }
  },
  getmessages: async (userid) => {
    set({ ismessagesloading: true });
    try {
      const res = await axiosInstance.get(`/message/${userid}`);
      set({ messages: res.data });
    } catch (error) {
      toast.error(error.response.data.message || "something went wrong");
    } finally {
      set({ ismessagesloading: false });
    }
  },
  sendmessages: async (messagedata) => {
    console.log(messagedata);
    set({ ismessagesending: true });
    const { selecteduser, messages } = get();
    console.log("selected user :", selecteduser);
    try {
      const response = await axiosInstance.post(
        `/message/send/${selecteduser._id}`,
        messagedata
      );
      set({ messages: [...messages, response.data] });
    } catch (error) {
      toast.error(error.response.data.message || "something went wrong");
    }
  },
  subscribetomessages: () => {
    const { selecteduser } = get().selecteduser;
    const socket = useAuthStore.getState().socket;
    socket.on("newmessage", (data) => {
      const ismessageselectedfromselecteduser =
        data.senderid === selecteduser._id;
      if (!ismessageselectedfromselecteduser) return;
      set({ messages: [...get().messages, data] });
    });
  },
  unsubscribefrommessages: () => {
    const socket = useAuthStore.getState().socket;
    socket.off("newmessage");
  },
  setselecteduser: (selecteduser) => set({ selecteduser }),
}));
