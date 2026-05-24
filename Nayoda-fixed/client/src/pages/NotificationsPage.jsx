import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSocket } from "../hooks/useSocket.jsx";
import DashboardLayout from "../layouts/DashboardLayout";

import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  addNotification,
} from "../store/slices/notificationsSlice";

const timeAgo = (timestamp) => {
  const now = new Date();
  const notifTime = new Date(timestamp);
  const seconds = Math.floor((now - notifTime) / 1000);

  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;

  return notifTime.toLocaleDateString();
};

const typeConfig = {
  proposal_accepted: {
    icon: "✅",
    color: "text-emerald-300",
    bg: "bg-emerald-500/12",
  },
  payment_received: {
    icon: "💰",
    color: "text-amber-300",
    bg: "bg-amber-500/12",
  },
  new_message: {
    icon: "💬",
    color: "text-cyan-300",
    bg: "bg-cyan-500/12",
  },
  new_proposal: {
    icon: "📋",
    color: "text-indigo-300",
    bg: "bg-indigo-500/12",
  },
  review_received: {
    icon: "⭐",
    color: "text-yellow-300",
    bg: "bg-yellow-500/12",
  },
  payment_released: {
    icon: "🏦",
    color: "text-emerald-300",
    bg: "bg-emerald-500/12",
  },
  dispute_raised: {
    icon: "⚠️",
    color: "text-red-300",
    bg: "bg-red-500/12",
  },
  gig_completed: {
    icon: "🎯",
    color: "text-violet-300",
    bg: "bg-violet-500/12",
  },
  admin_alert: {
    icon: "🔔",
    color: "text-slate-300",
    bg: "bg-slate-500/12",
  },
};

const priorityBadge = {
  urgent: "bg-red-500/20 text-red-300 border-red-400/30",
  high: "bg-amber-500/15 text-amber-300 border-amber-400/20",
  medium: "bg-cyan-500/15 text-cyan-300 border-cyan-400/20",
  low: "bg-slate-500/15 text-slate-400 border-slate-600/20",
};

function NotificationsPage() {
  const dispatch = useDispatch();

  const socket = useSocket();

  const {
    notifications = [],
    unreadCount = 0,
    isLoading,
    pagination = {},
  } = useSelector((state) => state.notifications);

  const { token, isAuthenticated } = useSelector((state) => state.auth);

  const [filter, setFilter] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [page, setPage] = useState(1);

  // FETCH NOTIFICATIONS
  useEffect(() => {
    if (!token || !isAuthenticated) return;

    dispatch(
      fetchNotifications({
        page,
        limit: 20,
        unread: filter === "unread" ? "true" : undefined,
      })
    );
  }, [dispatch, page, filter, token, isAuthenticated]);

  // SOCKET LISTENER
  useEffect(() => {
    if (!socket || !socket.connected) {
      return;
    }

    console.log("📡 Notification listener active");

    const handleNotification = (notification) => {
      console.log("🔔 Realtime notification:", notification);

      dispatch(
        addNotification({
          ...notification,
          isRead: false,
          priority: notification.priority || "medium",
        })
      );

      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(notification.title, {
          body: notification.message,
        });
      }
    };

    socket.on("new_notification", handleNotification);

    return () => {
      socket.off("new_notification", handleNotification);
    };
  }, [socket, dispatch]);

  // REQUEST BROWSER PERMISSION
  useEffect(() => {
    if ("Notification" in window) {
      Notification.requestPermission();
    }
  }, []);

  const markRead = (id) => {
    dispatch(markNotificationRead(id));
  };

  const markAllRead = () => {
    dispatch(markAllNotificationsRead());
  };

  const deleteNotif = (id) => {
    dispatch(deleteNotification(id));
  };

  const filtered = notifications.filter((n) => {
    const readFilter =
      filter === "all"
        ? true
        : filter === "unread"
        ? !n.isRead
        : n.isRead;

    const typeFilter =
      selectedType === "all" ? true : n.type === selectedType;

    return readFilter && typeFilter;
  });

  const types = [
    "all",
    ...new Set(notifications.map((n) => n.type)),
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* HEADER */}
        <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">

            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/70">
                Notification Centre
              </p>

              <h1 className="mt-2 text-2xl font-semibold text-white">
                Notifications

                {unreadCount > 0 && (
                  <span className="ml-3 rounded-full bg-cyan-400 px-2.5 py-0.5 text-sm font-bold text-slate-950">
                    {unreadCount}
                  </span>
                )}
              </h1>
            </div>

            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="rounded-2xl border border-white/10 bg-slate-800/80 px-4 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-slate-800 transition"
              >
                Mark all as read
              </button>
            )}
          </div>
        </div>

        {/* FILTERS */}
        <div className="flex flex-wrap gap-3 items-center">

          <div className="flex gap-1 rounded-2xl border border-white/10 bg-slate-900/70 p-1">
            {["all", "unread", "read"].map((f) => (
              <button
                key={f}
                onClick={() => {
                  setFilter(f);
                  setPage(1);
                }}
                className={`rounded-xl px-4 py-2 text-xs font-medium capitalize transition ${
                  filter === f
                    ? "bg-cyan-400/15 text-cyan-300"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="flex gap-2 flex-wrap">
            {types.slice(0, 5).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`rounded-xl border px-3 py-1.5 text-xs capitalize transition ${
                  selectedType === type
                    ? "border-cyan-400/30 bg-cyan-400/10 text-cyan-300"
                    : "border-white/10 text-slate-400 hover:text-slate-300"
                }`}
              >
                {type === "all"
                  ? "All Types"
                  : type.replace(/_/g, " ")}
              </button>
            ))}
          </div>
        </div>

        {/* LIST */}
        <div className="rounded-[32px] border border-white/10 bg-slate-900/70 overflow-hidden">

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin text-3xl">⏳</div>
              <p className="mt-4 text-slate-400">
                Loading notifications...
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <span className="text-5xl">🔔</span>
              <p className="mt-4 text-slate-400">
                No notifications found
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">

              {filtered.map((notif) => {
                const config =
                  typeConfig[notif.type] || typeConfig.admin_alert;

                return (
                  <div
                    key={notif._id}
                    className={`group flex items-start gap-4 px-6 py-5 transition hover:bg-white/2 ${
                      !notif.isRead ? "bg-cyan-400/3" : ""
                    }`}
                  >

                    <div
                      className={`flex-shrink-0 mt-0.5 flex h-11 w-11 items-center justify-center rounded-2xl text-xl ${config.bg}`}
                    >
                      {config.icon}
                    </div>

                    <div className="min-w-0 flex-1">

                      <div className="flex items-start justify-between gap-4">

                        <div className="min-w-0">

                          <div className="flex items-center gap-2 flex-wrap">

                            <p
                              className={`font-semibold ${
                                !notif.isRead
                                  ? "text-white"
                                  : "text-slate-300"
                              }`}
                            >
                              {notif.title}
                            </p>

                            {!notif.isRead && (
                              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 flex-shrink-0" />
                            )}

                            <span
                              className={`rounded-full border px-2 py-0.5 text-xs font-medium ${
                                priorityBadge[notif.priority]
                              }`}
                            >
                              {notif.priority}
                            </span>
                          </div>

                          <p className="mt-1 text-sm text-slate-400 leading-relaxed">
                            {notif.message}
                          </p>

                          <p className="mt-1.5 text-xs text-slate-600">
                            {timeAgo(notif.createdAt)}
                          </p>
                        </div>

                        <div className="flex flex-shrink-0 items-center gap-2 opacity-0 group-hover:opacity-100 transition">

                          {!notif.isRead && (
                            <button
                              onClick={() => markRead(notif._id)}
                              className="rounded-xl border border-white/10 bg-slate-800/80 px-3 py-1.5 text-xs text-slate-300 hover:text-white transition"
                            >
                              ✓
                            </button>
                          )}

                          <button
                            onClick={() => deleteNotif(notif._id)}
                            className="rounded-xl border border-red-400/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-400 hover:text-red-300 transition"
                          >
                            ✕
                          </button>
                        </div>

                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default NotificationsPage;