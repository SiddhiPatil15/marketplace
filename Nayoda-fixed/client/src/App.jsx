import { Routes, Route, useNavigate } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { io } from "socket.io-client";

import Home from "./pages/home";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import Dashboard from "./pages/Dashboard";
import GigListingPage from "./pages/GigListingPage";
import GigDetailPage from "./pages/GigDetailPage";
import ChatPage from "./pages/ChatPage";
import PaymentPage from "./pages/PaymentPage";
import NotificationsPage from "./pages/NotificationsPage";
import AdminPanel from "./pages/AdminPanel";
import ProposalsPage from "./pages/ProposalsPage";
import CreateGigPage from "./pages/CreateGigPage";
import ProtectedRoute from "./routes/ProtectedRoute";

import { addNotification } from "./store/slices/notificationsSlice";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

function App() {
  const { user, isAuthenticated, token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const socketRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated && user && token) {
      // Connect socket
      if (!socketRef.current) {
        console.log("🔌 Connecting to Socket.IO server at:", SOCKET_URL);
        socketRef.current = io(SOCKET_URL, {
          auth: { token },
          transports: ["websocket", "polling"],
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 5,
        });

        const socket = socketRef.current;

        socket.on("connect", () => {
          const userId = user.id || user._id;
          console.log("✅ Socket connected. User ID:", userId, "Socket ID:", socket.id);
          socket.emit("user_online", userId);
          socket.emit("join_notifications", userId);
        });

        // Real-time notification push
        socket.on("notification", (notification) => {
          console.log("🔔 Notification received in App.jsx:", notification);
          dispatch(addNotification(notification));
          
          // Show browser notification
          if ("Notification" in window && Notification.permission === "granted") {
            try {
              new Notification(notification.title, {
                body: notification.message,
                tag: notification._id,
                requireInteraction: false,
              });
            } catch (e) {
              console.log("Browser notification not available");
            }
          }
        });

        socket.on("admin_notification", (data) => {
          console.log("📢 Admin notification received:", data);
          dispatch(addNotification({
            _id: Date.now().toString(),
            title: "Admin Alert",
            message: data.message,
            type: data.type || "admin_alert",
            isRead: false,
            priority: "high",
            createdAt: data.timestamp || new Date(),
          }));
        });

        // Proposal accepted notification for freelancer
        socket.on("proposal_status_update", (data) => {
          console.log("📋 Proposal update received:", data);
          dispatch(addNotification({
            _id: Date.now().toString(),
            title: "Proposal Update",
            message: `Your proposal status changed to: ${data.status}`,
            type: "proposal_update",
            isRead: false,
            priority: "high",
            createdAt: new Date(),
          }));
        });

        // New message notification
        socket.on("receive_message", (message) => {
          console.log("💬 New message received:", message);
          dispatch(addNotification({
            _id: message._id || Date.now().toString(),
            title: "New Message",
            message: `New message received`,
            type: "new_message",
            isRead: false,
            priority: "medium",
            data: { conversationId: message.conversationId },
            createdAt: new Date(),
          }));
        });

        socket.on("connect_error", (error) => {
          console.error("❌ Socket connection error:", error);
        });

        socket.on("disconnect", () => {
          console.log("🔌 Socket disconnected");
        });

        socket.on("error", (error) => {
          console.error("❌ Socket error:", error);
        });
      }
    } else {
      // Disconnect on logout
      if (socketRef.current) {
        console.log("🔌 Disconnecting socket on logout");
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    }

    return () => {
      // Don't disconnect on re-renders, only on unmount
    };
  }, [isAuthenticated, user, token, dispatch]);

  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/gigs" element={<GigListingPage />} />
        <Route path="/gigs/create" element={<ProtectedRoute><CreateGigPage /></ProtectedRoute>} />
        <Route path="/gigs/:id" element={<GigDetailPage />} />
        <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
        <Route path="/payment" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/proposals" element={<ProtectedRoute><ProposalsPage /></ProtectedRoute>} />
      </Routes>
    </div>
  );
}

export default App;
