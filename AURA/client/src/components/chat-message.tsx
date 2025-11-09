import { Bot, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface ChatMessageProps {
  type: "user" | "ai";
  message: string;
  timestamp: string;
}

export function ChatMessage({ type, message, timestamp }: ChatMessageProps) {
  const isAI = type === "ai";

  return (
    <div className={`flex gap-3 ${isAI ? 'flex-row' : 'flex-row-reverse'}`}>
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarFallback className={isAI ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"}>
          {isAI ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
        </AvatarFallback>
      </Avatar>
      <div className={`flex-1 ${isAI ? '' : 'flex flex-col items-end'}`}>
        <div
          className={`rounded-lg p-3 max-w-[85%] ${
            isAI
              ? 'bg-card border border-border'
              : 'bg-primary text-primary-foreground'
          }`}
        >
          <p className="text-sm">{message}</p>
        </div>
        <p className="text-xs text-muted-foreground mt-1">{timestamp}</p>
      </div>
    </div>
  );
}
