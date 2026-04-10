import { useState, useEffect } from "react";
import api from "../api/axios";

export default function NotificationDropdown({ notifications, refresh, close }) {
  // Initialize state from LocalStorage so hidden items stay hidden after refresh
  const [hiddenIds, setHiddenIds] = useState(() => {
    const saved = localStorage.getItem("hidden_notifications");
    return saved ? JSON.parse(saved) : [];
  });

  // Whenever hiddenIds changes, save the new list to LocalStorage
  useEffect(() => {
    localStorage.setItem("hidden_notifications", JSON.stringify(hiddenIds));
  }, [hiddenIds]);

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      refresh(); 
    } catch (err) {
      console.error("Failed to mark as read", err);
    }
  };

  const handleHide = (id) => {
    // Add the ID to our hidden list
    setHiddenIds((prev) => [...prev, id]);
  };

  // Filter out any notifications whose ID is in our "hiddenIds" list
  const visibleNotifications = notifications.filter(
    (n) => !hiddenIds.includes(n.notificationID)
  );

  return (
    <div style={{ 
      minWidth: '320px', 
      maxHeight: '450px', 
      overflowY: 'auto', 
      background: 'white', 
      borderRadius: '12px',
      boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
      border: '1px solid #eee' 
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '15px', 
        borderBottom: '1px solid #eee',
        position: 'sticky',
        top: 0,
        background: 'white',
        zIndex: 10
      }}>
        <h4 style={{ margin: 0, color: '#2c3e50' }}>Notifications</h4>
        <button onClick={close} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#999' }}>&times;</button>
      </div>

      <div className="notif-list">
        {visibleNotifications.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '20px', color: '#888' }}>No notifications yet</p>
        ) : (
          visibleNotifications.map(n => (
            <div 
              key={n.notificationID} 
              style={{ 
                position: 'relative', 
                padding: '15px', 
                borderBottom: '1px solid #f0f0f0',
                transition: '0.3s',
                backgroundColor: n.status === "UNREAD" ? '#e7f3ff' : '#ffffff', 
                borderLeft: n.status === "UNREAD" ? '4px solid #3498db' : '4px solid transparent'
              }}
            >
              {/* DELETE (HIDE) BUTTON */}
              <button 
                onClick={() => handleHide(n.notificationID)}
                title="Hide notification"
                style={{ 
                  position: 'absolute', 
                  right: '10px', 
                  top: '10px', 
                  background: 'none', 
                  border: 'none', 
                  cursor: 'pointer', 
                  color: '#e74c3c',
                  fontSize: '16px'
                }}
              >
                🗑
              </button>

              <div style={{ paddingRight: '30px' }}>
                <p style={{ 
                  margin: '0 0 5px 0', 
                  fontSize: '14px', 
                  fontWeight: n.status === "UNREAD" ? '600' : '400', 
                  color: '#2c3e50',
                  lineHeight: '1.4'
                }}>
                  {n.message}
                </p>
                <small style={{ color: '#aaa' }}>{new Date(n.createdAt).toLocaleString()}</small>
              </div>
              
              {n.status === "UNREAD" && (
                <div style={{ marginTop: '8px' }}>
                  <button 
                    onClick={() => markAsRead(n.notificationID)}
                    style={{ 
                      background: 'none', 
                      border: 'none', 
                      color: '#3498db', 
                      fontSize: '12px', 
                      cursor: 'pointer', 
                      fontWeight: 'bold',
                      padding: 0
                    }}
                  >
                    Mark as read
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Optional: Clear all hidden history button */}
      {hiddenIds.length > 0 && (
        <div style={{ padding: '10px', textAlign: 'center', borderTop: '1px solid #eee' }}>
            <button 
                onClick={() => setHiddenIds([])}
                style={{ fontSize: '11px', color: '#999', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
            >
                Reset hidden notifications
            </button>
        </div>
      )}
    </div>
  );
}