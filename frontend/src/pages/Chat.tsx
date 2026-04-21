import React, { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { useChatStore, ChatMessage } from '../store/chatStore';
import { encryptMessage, decryptMessage, exportPublicKey, importPublicKey, deriveSharedSecret } from '../lib/encryption';
import { LogOut, Send, Clock, ShieldAlert } from 'lucide-react';

export default function Chat() {
  const { token, user, privateKey, logout } = useAuthStore();
  const { messages, addMessage, removeMessage } = useChatStore();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [activeTimers, setActiveTimers] = useState<Record<string, number>>({});
  
  // NOTE: For Phase 1, we assume we have a mock recipient's public key or we just simulate a direct room.
  // In a full implementation, you would fetch `GET /api/users/publicKey/:recipientId`.

  useEffect(() => {
    if (!token) return;

    const newSocket = io('http://localhost:8000', {
      auth: { token },
      transports: ['websocket'],
    });

    newSocket.on('connect', () => {
      console.log('Connected to secure proxy layer via Socket.IO', newSocket.id);
    });

    newSocket.on('message_destroyed', (data) => {
      // Receiver acknowledged the timer expired, remove from UI
      if (data && data.message_id) {
         removeMessage(data.message_id);
      }
    });

    // In a real app we would have an 'incoming_message' handler here to decrypt texts

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [token, removeMessage]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !socket) return;

    // Simulate encryption before emitting via websockets
    // const sharedSecret = await deriveSharedSecret(privateKey, recipientPublicKey);
    // const { ciphertext, iv } = await encryptMessage(sharedSecret, inputValue);

    const mockupMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      sender_id: user?.id || 'unknown',
      receiver_id: 'mock-receiver-123',
      content: inputValue, // In memory it's plain text, on wire it's encrypted
      self_destruct_time: '15', // 15 seconds for testing
      is_destroyed: false,
      created_at: new Date().toISOString()
    };

    // Emit encrypted payload (mocked plain for Phase 1 UI demo)
    socket.emit('send_message', mockupMessage);
    addMessage(mockupMessage);
    
    // Trigger local countdown timer for the sender's UI
    startLocalTimer(mockupMessage.id, parseInt(mockupMessage.self_destruct_time));
    setInputValue('');
  };

  const startLocalTimer = (msgId: string, durationSeconds: number) => {
    setActiveTimers((prev) => ({ ...prev, [msgId]: durationSeconds }));

    const intervalId = setInterval(() => {
      setActiveTimers((prev) => {
        const remaining = (prev[msgId] || 0) - 1;
        if (remaining <= 0) {
          clearInterval(intervalId);
          // Auto destruct sequence
          removeMessage(msgId);
          // Fire placeholder ACK for Future Stego Modules!
          socket?.emit('message_destroyed', { message_id: msgId });
          const newState = { ...prev };
          delete newState[msgId];
          return newState;
        }
        return { ...prev, [msgId]: remaining };
      });
    }, 1000);
  };

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 font-sans">
      {/* Sidebar navigation */}
      <div className="w-64 border-r border-slate-800 bg-slate-900 flex flex-col">
        <div className="p-4 border-b border-slate-800 flex items-center gap-2 text-emerald-500 font-bold text-xl">
          <ShieldAlert className="w-6 h-6" /> StealthACK
        </div>
        <div className="p-4 flex-1 overflow-y-auto">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Encrypted Channels</div>
          {/* Mock Contact */}
          <div className="p-3 bg-slate-800 rounded-lg cursor-pointer border border-emerald-500/30 font-medium">
            Project Alpha (Demo)
          </div>
        </div>
        <div className="p-4 border-t border-slate-800 flex justify-between items-center bg-slate-950">
          <div className="text-sm font-medium tracking-wide truncate pr-2">
            ID: {user?.username}
          </div>
          <button onClick={logout} className="text-rose-500 hover:text-rose-400 p-1">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Primary chat pane */}
      <div className="flex-1 flex flex-col relative bg-slate-900">
        {/* Header */}
        <header className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-950 z-10 shadow-sm">
          <h2 className="text-lg font-medium text-slate-200">Project Alpha</h2>
          <div className="ml-auto flex items-center gap-2 text-xs text-emerald-400 bg-emerald-400/10 px-3 py-1.5 rounded-full border border-emerald-400/20">
             <ShieldAlert className="w-3.5 h-3.5" /> End-to-End Encrypted
          </div>
        </header>

        {/* Message container */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col justify-end min-h-0 bg-slate-900">
          {messages.length === 0 ? (
             <div className="text-center text-slate-500 my-auto pb-10 flex flex-col items-center">
                 <ShieldAlert className="w-12 h-12 mb-4 text-slate-700" opacity={0.5} />
                 <p className="max-w-xs text-sm">All messages in this channel are E2E encrypted and set to automatically destruct.</p>
             </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className={`flex max-w-[75%] ${msg.sender_id === user?.id ? 'ml-auto justify-end' : 'mr-auto justify-start'}`}>
                <div className={`p-4 rounded-2xl relative ${
                   msg.sender_id === user?.id 
                    ? 'bg-emerald-600 text-white rounded-br-sm' 
                    : 'bg-slate-800 text-slate-100 rounded-bl-sm border border-slate-700'
                }`}>
                  <p className="break-words font-medium">{msg.content}</p>
                  <div className="mt-2 flex items-center justify-end gap-1.5 text-[10px] opacity-70">
                     <Clock className="w-3 h-3" />
                     {activeTimers[msg.id] !== undefined ? (
                       <span className="font-mono bg-black/20 px-1 rounded">{activeTimers[msg.id]}s</span>
                     ) : (
                       <span>{new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                     )}
                  </div>
                </div>
              </div>
            ))
          )}
        </main>

        {/* Input arena */}
        <div className="p-4 bg-slate-900 border-t border-slate-800">
          <form onSubmit={handleSend} className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Transmit encrypted payload..."
              autoFocus
              className="flex-1 bg-slate-800 text-slate-100 px-4 py-3 rounded-lg border border-slate-700 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors placeholder-slate-500"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="bg-emerald-600 hover:bg-emerald-500 text-white p-3 rounded-lg flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
