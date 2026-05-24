import { useState, useEffect, useRef } from "react";
import DashboardLayout from "../layouts/DashboardLayout";

const mockConversations = [
  { id: "1", name: "Rahul Sharma", role: "Client", avatar: "R", lastMsg: "Can we discuss the timeline?", time: "2m", unread: 2, online: true },
  { id: "2", name: "Priya Design", role: "Freelancer", avatar: "P", lastMsg: "Sending mockups now...", time: "14m", unread: 0, online: true },
  { id: "3", name: "TechCorp Ltd", role: "Client", avatar: "T", lastMsg: "Payment has been released.", time: "1h", unread: 1, online: false },
  { id: "4", name: "Amit Kumar", role: "Freelancer", avatar: "A", lastMsg: "Project complete ✓", time: "3h", unread: 0, online: false },
  { id: "5", name: "Support Team", role: "Admin", avatar: "S", lastMsg: "Your dispute has been resolved.", time: "1d", unread: 0, online: true },
];

const mockMessages = {
  "1": [
    { id: "m1", sender: "them", text: "Hi! I saw your proposal for the design system.", time: "10:14 AM", status: "read" },
    { id: "m2", sender: "me", text: "Thanks! I'd love to work on it. I have 5+ years experience with design systems.", time: "10:16 AM", status: "read" },
    { id: "m3", sender: "them", text: "Great. Can we discuss the timeline? We need it in 3 weeks.", time: "10:18 AM", status: "read" },
    { id: "m4", sender: "me", text: "3 weeks is doable. I'll need the design files and brand guidelines to start.", time: "10:19 AM", status: "read" },
    { id: "m5", sender: "them", text: "Can we discuss the timeline?", time: "10:22 AM", status: "delivered" },
  ],
  "2": [
    { id: "m1", sender: "them", text: "The wireframes are done! Sending mockups now...", time: "9:00 AM", status: "read" },
    { id: "m2", sender: "me", text: "Amazing, looking forward to reviewing them.", time: "9:05 AM", status: "read" },
  ],
  "3": [
    { id: "m1", sender: "them", text: "Payment has been released. Thank you for the excellent work!", time: "Yesterday", status: "read" },
    { id: "m2", sender: "me", text: "Thank you! It was a pleasure working with TechCorp.", time: "Yesterday", status: "read" },
  ],
};

function ChatPage() {
  const [selectedConv, setSelectedConv] = useState(mockConversations[0]);
  const [messages, setMessages] = useState(mockMessages["1"]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [search, setSearch] = useState("");
  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const selectConversation = (conv) => {
    setSelectedConv(conv);
    setMessages(mockMessages[conv.id] || []);
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    const newMsg = {
      id: `m${Date.now()}`,
      sender: "me",
      text: inputText.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "sent",
    };
    setMessages((prev) => [...prev, newMsg]);
    setInputText("");

    // Simulate reply
    setTimeout(() => {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setMessages((prev) => [...prev, {
          id: `m${Date.now()}`,
          sender: "them",
          text: "Got it! I'll get back to you shortly.",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          status: "delivered",
        }]);
      }, 2000);
    }, 1000);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const filtered = mockConversations.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="flex h-[calc(100vh-140px)] overflow-hidden rounded-[32px] border border-white/10 bg-slate-900/70 shadow-[0_30px_80px_-50px_rgba(15,23,42,0.9)]">
        {/* Sidebar */}
        <aside className="flex w-80 flex-col border-r border-white/10 bg-slate-950/60">
          <div className="border-b border-white/10 p-5">
            <p className="text-xs uppercase tracking-[0.32em] text-cyan-300/70">Conversations</p>
            <h2 className="mt-1 text-xl font-semibold text-white">Messages</h2>
            <div className="mt-4">
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:border-cyan-400/50 focus:outline-none"
                placeholder="Search conversations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto py-3">
            {filtered.map((conv) => (
              <button
                key={conv.id}
                onClick={() => selectConversation(conv)}
                className={`w-full px-4 py-3.5 text-left transition-all hover:bg-white/5 ${selectedConv.id === conv.id ? "bg-cyan-400/8 border-r-2 border-cyan-400" : ""}`}
              >
                <div className="flex items-start gap-3">
                  <div className="relative mt-0.5 flex-shrink-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/20 to-indigo-500/20 text-sm font-bold text-cyan-200">
                      {conv.avatar}
                    </div>
                    {conv.online && (
                      <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-slate-950 bg-emerald-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white truncate">{conv.name}</span>
                      <span className="flex-shrink-0 text-xs text-slate-500">{conv.time}</span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-slate-400">{conv.lastMsg}</p>
                      {conv.unread > 0 && (
                        <span className="flex-shrink-0 flex h-5 w-5 items-center justify-center rounded-full bg-cyan-400 text-xs font-bold text-slate-950">
                          {conv.unread}
                        </span>
                      )}
                    </div>
                    <span className="mt-1 text-xs text-slate-600">{conv.role}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* Chat Area */}
        <div className="flex flex-1 flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/20 to-indigo-500/20 text-sm font-bold text-cyan-200">
                  {selectedConv.avatar}
                </div>
                {selectedConv.online && (
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-slate-900 bg-emerald-400" />
                )}
              </div>
              <div>
                <p className="font-semibold text-white">{selectedConv.name}</p>
                <p className="text-xs text-slate-400">
                  {selectedConv.online ? (
                    <span className="text-emerald-400">● Online</span>
                  ) : (
                    "Last seen recently"
                  )}
                  {" · "}{selectedConv.role}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="rounded-2xl border border-white/10 bg-slate-800/80 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800 transition">
                📎 Files
              </button>
              <button className="rounded-2xl border border-white/10 bg-slate-800/80 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800 transition">
                📞 Call
              </button>
              <button className="rounded-2xl border border-white/10 bg-slate-800/80 px-2 py-2 text-slate-400 hover:bg-slate-800 transition">
                ⋯
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
            <div className="flex justify-center">
              <span className="rounded-full bg-slate-800/80 px-3 py-1 text-xs text-slate-500">Today</span>
            </div>

            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}>
                {msg.sender === "them" && (
                  <div className="mr-2 mt-auto flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400/20 to-indigo-500/20 text-xs font-bold text-cyan-200">
                    {selectedConv.avatar}
                  </div>
                )}
                <div className={`max-w-[65%] ${msg.sender === "me" ? "items-end" : "items-start"} flex flex-col gap-1`}>
                  <div className={`rounded-[18px] px-4 py-2.5 text-sm leading-relaxed ${
                    msg.sender === "me"
                      ? "rounded-br-sm bg-gradient-to-r from-cyan-500 to-indigo-500 text-white"
                      : "rounded-bl-sm bg-slate-800/80 text-slate-200 border border-white/5"
                  }`}>
                    {msg.text}
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-slate-600">{msg.time}</span>
                    {msg.sender === "me" && (
                      <span className="text-xs text-slate-500">
                        {msg.status === "read" ? "✓✓" : msg.status === "delivered" ? "✓✓" : "✓"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400/20 to-indigo-500/20 text-xs font-bold text-cyan-200">
                  {selectedConv.avatar}
                </div>
                <div className="rounded-[18px] rounded-bl-sm bg-slate-800/80 border border-white/5 px-4 py-3">
                  <div className="flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-white/10 px-6 py-4">
            <div className="flex items-end gap-3">
              <button className="mb-1 flex-shrink-0 rounded-2xl border border-white/10 bg-slate-800/80 p-2.5 text-slate-400 hover:text-slate-200 transition">
                📎
              </button>
              <div className="flex-1 rounded-[20px] border border-white/10 bg-slate-800/80 px-4 py-2.5">
                <textarea
                  className="w-full resize-none bg-transparent text-sm text-slate-200 placeholder-slate-500 focus:outline-none"
                  placeholder="Write a message..."
                  rows={1}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  style={{ maxHeight: "120px", overflowY: "auto" }}
                />
              </div>
              <button
                onClick={handleSend}
                disabled={!inputText.trim()}
                className="mb-1 flex-shrink-0 rounded-2xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Send →
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default ChatPage;
