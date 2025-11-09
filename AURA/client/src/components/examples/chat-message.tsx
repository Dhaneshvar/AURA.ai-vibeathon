import { ChatMessage } from '../chat-message';

export default function ChatMessageExample() {
  return (
    <div className="p-4 bg-background space-y-4">
      <ChatMessage
        type="user"
        message="I found a water leak on MG Road"
        timestamp="10:32 AM"
      />
      <ChatMessage
        type="ai"
        message="Thank you for reporting. I've detected this as a water infrastructure issue. Adding marker to the map and notifying BWSSB."
        timestamp="10:32 AM"
      />
    </div>
  );
}
