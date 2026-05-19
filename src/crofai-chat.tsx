import React, { useState } from "react";
import { List, getPreferenceValues, Icon } from "@raycast/api";

interface Preferences {
  apiKey: string;
  defaultModel: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Command() {
  const prefs = getPreferenceValues<Preferences>();
  const apiKey = prefs.apiKey || "";
  const defaultModel = prefs.defaultModel || "kimi-k2.6";

  // Simple state management for messages
  const [messages, setMessages] = useState<Message[]>([]);

  const sendMessage = async (content: string) => {
    const userMessage: Message = { role: "user", content };
    setMessages((prev) => [...prev, userMessage]);

    console.log("Sending message:", content);
  };

  const clearMessages = () => setMessages([]);

  if (messages.length === 0) {
    return (
      <List>
        <List.EmptyView
          icon={Icon.Message}
          title="CrofAI Chat"
          description="Start a conversation"
        />
      </List>
    );
  }

  return (
    <List>
      <List.Section title="Conversation">
        {messages.map((msg, idx) => (
          <List.Item
            key={idx}
            title={msg.role === "user" ? "You" : "CrofAI"}
            subtitle={
              msg.content.slice(0, 50) + (msg.content.length > 50 ? "..." : "")
            }
          />
        ))}
      </List.Section>
    </List>
  );
}
