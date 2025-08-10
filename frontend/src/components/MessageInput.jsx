import { useRef, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { X, Image, Send } from "lucide-react";
import toast from "react-hot-toast";
function MessageInput() {
  const [text, settext] = useState("");
  const [imagepreview, setimagepreview] = useState(null);
  const inputref = useRef(null);
  const { sendmessages } = useChatStore();
  const handleimagechange = (e) => {
    e.preventDefault();
    const file = e.target.files[0];
    if (!file.type.startsWith("image/")) {
      toast.error("please select an image file");
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setimagepreview(reader.result);
    };
    reader.readAsDataURL(file);
  };
  const handlesendmessage = async (e) => {
    e.preventDefault();

    if (!text.trim() && !imagepreview) return;

    try {
      await sendmessages({ text: text.trim(), image: imagepreview });
      settext("");
      setimagepreview(null);
    } catch (error) {
      console.log("failed to fetch messages :", error);
    }
  };
  const removeimage = () => {
    setimagepreview(null);
    if (inputref.current) inputref.current.value = "";
  };

  return (
    <div className="p-4 w-full">
      {imagepreview && (
        <div className="mb-3 flex items-center gap-2">
          <div className="relative">
            <img
              src={imagepreview}
              alt="Preview"
              className="w-20 h-20 object-cover rounded-lg border border-zinc-700"
              value={imagepreview}
            />
            <button
              onClick={removeimage}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-base-300
              flex items-center justify-center"
              type="button"
            >
              <X className="size-3" />
            </button>
          </div>
        </div>
      )}
      <form
        className="flex items-center gap-2"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="flex-1 flex gap-2">
          <input
            type="text"
            className="w-full input input-bordered rounded-lg input-sm  sm:input-md"
            placeholder="type a message"
            onChange={(e) => settext(e.target.value)}
            value={text}
          />
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleimagechange}
            ref={inputref}
          />
          <button
            onClick={() => inputref.current?.click()}
            className={`hidden sm:flex  btn btn-circle ${
              imagepreview ? "text-emerald-500" : "text-zinc-400"
            }`}
          >
            <Image size={20} />
          </button>
        </div>
        <button
          onClick={handlesendmessage}
          className="btn-sm btn btn-circle "
          disabled={!imagepreview && !text.trim()}
        >
          <Send size={22} />
        </button>
      </form>
    </div>
  );
}

export default MessageInput;
