import { useEffect, useRef } from "react";
import { useChatStore } from "../store/useChatStore";
import ChatHeader from "./ChatHeader";
import MessagesSkeleton from "../components/skeletons/MessagesSkeleton";
import MessageInput from "./MessageInput";
import { useAuthStore } from "../store/useAuthStore";
import { formatmessagetime } from "../lib/utils";

function ChatContainer() {
  const {
    messages,
    getmessages,
    ismessagesloading,
    selecteduser,
    subscribetomessages,
    unsubscribefrommessages,
  } = useChatStore();
  const { authuser } = useAuthStore();
  const messageEndReference = useRef(null);

  // Fetch messages and set up subscriptions
  useEffect(() => {
    getmessages(selecteduser._id);
    subscribetomessages();

    return () => unsubscribefrommessages();
  }, [
    selecteduser._id,
    getmessages,
    subscribetomessages,
    unsubscribefrommessages,
  ]);

  // Sort messages by timestamp
  const sortedMessages = [...messages].sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  );

  // Scroll to the latest message
  useEffect(() => {
    if (messageEndReference.current) {
      messageEndReference.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [sortedMessages]);

  if (ismessagesloading)
    return (
      <div className="flex-1 flex-col flex overflow-auto">
        <ChatHeader />
        <MessagesSkeleton />
      </div>
    );

  return (
    <div className="flex-1 flex flex-col overflow-auto">
      <ChatHeader />
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {sortedMessages.map((message) => (
          <div
            key={message._id}
            className={`chat ${
              message.senderid === authuser._id ? "chat-end" : "chat-start"
            }`}
          >
            <div className="chat-image avatar">
              <div className="size-10 rounded-full border">
                <img
                  src={
                    message.senderid === authuser._id
                      ? authuser.profilepic || "/avatar.png"
                      : selecteduser.profilepic || "/avatar.png"
                  }
                  alt=""
                />
              </div>
            </div>
            <div className="chat-header mb-1">
              <time className="text-xs opacity-50 ml-">
                {formatmessagetime(message.createdAt)}
              </time>
            </div>
            <div className="chat-bubble flex flex-col">
              {message.image && (
                <img
                  src={message.image}
                  alt=""
                  className="sm:max-w-[200px] rounded-md mb-2"
                />
              )}
              {message.text && <p>{message.text}</p>}{" "}
            </div>
          </div>
        ))}
        {/* Attach the ref here to ensure scrolling works correctly */}
        <div ref={messageEndReference} />
      </div>
      <MessageInput />
    </div>
  );
}

export default ChatContainer;
