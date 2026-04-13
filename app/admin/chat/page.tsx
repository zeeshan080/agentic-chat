import { ChatInterface } from "@/components/chat/chat-interface";

export default function AdminChatPage() {
  return (
    <div className="h-[calc(100vh-7.5rem)]">
      <ChatInterface variant="page" role="admin" />
    </div>
  );
}
