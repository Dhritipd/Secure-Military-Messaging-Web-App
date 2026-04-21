import { create } from 'zustand';

export interface ChatMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string; // The DECRYPTED plain text content in memory
  self_destruct_time?: string; 
  is_destroyed: boolean;
  created_at: string;
}

interface ChatState {
  messages: ChatMessage[];
  addMessage: (msg: ChatMessage) => void;
  removeMessage: (id: string) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  removeMessage: (id) => set((state) => ({
    messages: state.messages.filter((m) => m.id !== id)
  })),
}));
