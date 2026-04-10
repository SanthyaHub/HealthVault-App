import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../api/axios";
import NotificationDropdown from "../pages/NotificationDropdown";

export default function Navbar() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  
  const role = localStorage.getItem("role");
  const name = localStorage.getItem("userName");
  const userId = localStorage.getItem("userId");

  const fetchNotifications = async () => {
    if (!userId || role === "Admin") return;
    try {
      const res = await api.get(`/notifications/${userId}`);
      setNotifications(res.data);
    } catch (err) {
      console.error("Error fetching notifications", err);
    }
  };

  useEffect(() => {
    if (userId && role !== "Admin") {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [userId, role]);

  const unreadCount = notifications.filter(n => n.status === "UNREAD").length;

  const handleLogout = () => {
    localStorage.clear();
    navigate("/", { replace: true });
    window.location.reload(); 
  };

  // --- ADJUSTED STYLES ---
  const navStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 40px',
    background: 'rgba(199, 221, 231, 0.95)',
    backdropFilter: 'blur(10px)',
    boxShadow: '0 2px 15px rgba(0,0,0,0.08)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    height: '62px',              // Increased breadth slightly (Perfect middle ground)
    fontFamily: "'Poppins', 'Segoe UI', sans-serif"
  };

  const btnStyle = {
    padding: '8px 18px',
    borderRadius: '8px',
    border: 'none',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    fontSize: '0.9rem'
  };

  return (
    <nav style={navStyle}>
      {/* LOGO */}
      <div 
        style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1157a7ff', cursor: 'pointer' }} 
        onClick={() => navigate('/')}
      >
        <span style={{ color: '#2c3e50' }}>Health</span>Vault 🏥
      </div>

      {/* RIGHT SECTION */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '22px' }}>
        {name ? (
          <>
            {role === "Admin" && (
              <button 
                style={{ ...btnStyle, background: '#f8f9fa', color: '#2c3e50', border: '1px solid #dee2e6' }} 
                onClick={() => navigate('/admin-users')}
              >
                👥 Manage Users
              </button>
            )}

            {/* NOTIFICATIONS */}
            {role !== "Admin" && (
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span 
                  onClick={() => setShowDropdown(!showDropdown)} 
                  style={{ fontSize: '1.3rem', cursor: 'pointer', position: 'relative' }}
                >
                  🔔 
                  {unreadCount > 0 && (
                    <span style={{
                      position: 'absolute', top: '-5px', right: '-8px', background: '#ff4757',
                      color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '0.7rem', fontWeight: 'bold'
                    }}>
                      {unreadCount}
                    </span>
                  )}
                </span>

                {showDropdown && (
                  <div style={{
                    position: 'absolute',
                    top: '40px',
                    right: '0',
                    width: '340px',
                    background: '#ffffff',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                    zIndex: 1100,
                    border: '1px solid #eee',
                    overflow: 'hidden'
                  }}>
                    <NotificationDropdown 
                      notifications={notifications} 
                      refresh={fetchNotifications} 
                      close={() => setShowDropdown(false)}
                    />
                  </div>
                )}
              </div>
            )}

            {/* USER INFO WITH ROLE */}
            <div style={{ color: '#57606f', fontSize: '0.95rem' }}>
              Welcome, <b style={{ color: '#2c3e50' }}>{name}</b> 
              <span style={{ marginLeft: '6px', opacity: 0.7, fontSize: '0.8rem', textTransform: 'uppercase' }}>
                ({role})
              </span>
            </div>
            
            <button 
              style={{ ...btnStyle, background: '#ff6b6b', color: 'white' }} 
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <div style={{ display: 'flex', gap: '12px' }}>
            <button style={{ ...btnStyle, background: 'transparent', color: '#007bff', border: '1px solid #007bff' }} onClick={() => navigate('/login')}>Login</button>
            <button style={{ ...btnStyle, background: '#007bff', color: 'white' }} onClick={() => navigate('/register')}>Register</button>
          </div>
        )}
      </div>
    </nav>
  );
}