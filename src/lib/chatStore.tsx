import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ChatMessage, Conversation } from "@/types";
import { uid } from "@/lib/format";
import { DEMO_CONVERSATIONS } from "@/data/demoChats";

const STORAGE_KEY = "zenos.chat.v1";

interface ChatStoreValue {
  conversations: Conversation[];
  activeId: string | null;
  active: Conversation | null;
  setActiveId: (id: string | null) => void;
  newChat: () => string;
  deleteChat: (id: string) => void;
  setMessages: (
    id: string,
    updater: (messages: ChatMessage[]) => ChatMessage[],
  ) => void;
}

const ChatContext = createContext<ChatStoreValue | null>(null);

function load(): Conversation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Conversation[]) : [];
  } catch {
    return [];
  }
}

const DEMO_IDS = new Set(DEMO_CONVERSATIONS.map((conversation) => conversation.id));

function mergeDemo(stored: Conversation[]): Conversation[] {
  const others = stored.filter((conversation) => !DEMO_IDS.has(conversation.id));
  return [...DEMO_CONVERSATIONS, ...others];
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>(() => mergeDemo(load()));
  // Land on the Pulse hero stage by default; demo chats remain 1 click away.
  const [activeId, setActiveIdState] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch {
      // ignore storage errors
    }
  }, [conversations]);

  const setMessages = useCallback(
    (id: string, updater: (messages: ChatMessage[]) => ChatMessage[]) => {
      setConversations((prev) =>
        prev.map((conversation) => {
          if (conversation.id !== id) return conversation;
          const messages = updater(conversation.messages);
          const firstUser = messages.find((message) => message.role === "user");
          return {
            ...conversation,
            messages,
            title: firstUser ? firstUser.content : conversation.title,
            updatedAt: Date.now(),
          };
        }),
      );
    },
    [],
  );

  const newChat = useCallback(() => {
    const id = uid();
    const now = Date.now();
    const conversation: Conversation = {
      id,
      title: "Obrolan baru",
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    setConversations((prev) => [conversation, ...prev]);
    setActiveIdState(id);
    return id;
  }, []);

  const deleteChat = useCallback((id: string) => {
    setConversations((prev) => prev.filter((conversation) => conversation.id !== id));
    setActiveIdState((prev) => (prev === id ? null : prev));
  }, []);

  const setActiveId = useCallback((id: string | null) => {
    setActiveIdState(id);
  }, []);

  const active = useMemo(
    () => conversations.find((conversation) => conversation.id === activeId) ?? null,
    [conversations, activeId],
  );

  const value = useMemo<ChatStoreValue>(
    () => ({
      conversations,
      activeId,
      active,
      setActiveId,
      newChat,
      deleteChat,
      setMessages,
    }),
    [conversations, activeId, active, setActiveId, newChat, deleteChat, setMessages],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatStoreValue {
  const context = useContext(ChatContext);
  if (!context) throw new Error("useChat harus dipakai di dalam ChatProvider.");
  return context;
}
