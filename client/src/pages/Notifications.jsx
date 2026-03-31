import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notificationService.js";

const Notifications = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [freshIds, setFreshIds] = useState([]);
  const knownIdsRef = useRef(new Set());
  const hasInitializedRef = useRef(false);
  const freshTimersRef = useRef({});

  const load = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const { data } = await fetchNotifications();
      setItems(data);

      const currentIds = new Set(data.map((item) => item._id));
      if (hasInitializedRef.current) {
        const newItems = data.filter((item) => !knownIdsRef.current.has(item._id));
        if (newItems.length > 0) {
          const newIds = newItems.map((item) => item._id);
          setFreshIds((prev) => [...new Set([...prev, ...newIds])]);
          newIds.forEach((id) => {
            if (freshTimersRef.current[id]) {
              clearTimeout(freshTimersRef.current[id]);
            }
            freshTimersRef.current[id] = setTimeout(() => {
              setFreshIds((prev) => prev.filter((itemId) => itemId !== id));
              delete freshTimersRef.current[id];
            }, 12000);
          });
        }
      } else {
        hasInitializedRef.current = true;
      }

      knownIdsRef.current = currentIds;
    } catch (error) {
      console.error(error);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(() => load(false), 15000);
    return () => {
      clearInterval(timer);
      Object.values(freshTimersRef.current).forEach((timeoutId) =>
        clearTimeout(timeoutId)
      );
    };
  }, []);

  const handleMarkAll = async () => {
    await markAllNotificationsRead();
    await load();
    window.dispatchEvent(new Event("notifications:updated"));
  };

  const handleMarkOne = async (id) => {
    await markNotificationRead(id);
    await load();
    window.dispatchEvent(new Event("notifications:updated"));
  };

  const handleView = async (item) => {
    if (!item.link) return;
    if (!item.isRead) {
      await markNotificationRead(item._id);
      await load();
      window.dispatchEvent(new Event("notifications:updated"));
    }
    navigate(item.link);
  };

  const formatDate = (value) =>
    new Date(value).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const formatTime = (value) =>
    new Date(value).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  const parseCompletionMessage = (message = "") => {
    const match = message.match(/^(.+?)\s+requested completion:\s*(.+)$/i);
    if (!match) return null;
    return {
      name: match[1].trim(),
      taskTitle: match[2].trim(),
    };
  };

  return (
    <div className="page">
      <section className="section">
        <div className="row row-between">
          <div>
            <h1 className="section-title">Notifications</h1>
            <p className="subtitle text-small">
              Updates about assignments and approvals.
            </p>
          </div>
          <button className="btn btn-outline" onClick={handleMarkAll}>
            Mark all read
          </button>
        </div>
      </section>

      {loading && <p className="text-small text-muted">Loading notifications...</p>}
      {!loading && items.length === 0 && (
        <p className="text-small text-muted">No notifications yet.</p>
      )}
      {!loading && items.length > 0 && (
        <div className="stack-md">
          {items.map((item) => {
            const completionDetails =
              item.type === "completion_requested"
                ? parseCompletionMessage(item.message)
                : null;
            return (
              <div
                key={item._id}
                className={`notice notice-card ${
                  item.isRead ? "notice-read" : "notice-unread"
                } ${freshIds.includes(item._id) ? "notice-new" : ""}`}
              >
                <div className="stack-sm">
                  <div className="notice-head">
                    <div className="notice-title-group">
                      <div className="text-strong">{item.title}</div>
                      {freshIds.includes(item._id) && (
                        <span className="badge badge-new">New</span>
                      )}
                    </div>
                    <div className="notice-time text-tiny text-muted">
                      <span>{formatDate(item.createdAt)}</span>
                      <span>{formatTime(item.createdAt)}</span>
                    </div>
                  </div>
                  {completionDetails ? (
                    <div className="stack-sm">
                      <p className="text-small text-strong notice-line">
                        {completionDetails.name}
                      </p>
                      <p className="text-small notice-line">
                        Requested completion: {completionDetails.taskTitle}
                      </p>
                    </div>
                  ) : (
                    <p className="text-small notice-line">{item.message}</p>
                  )}
                </div>
                <div className="row gap-sm">
                  {item.link && (
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => handleView(item)}
                    >
                      View
                    </button>
                  )}
                  {!item.isRead && (
                    <button
                      className="btn btn-outline"
                      onClick={() => handleMarkOne(item._id)}
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Notifications;
