import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import adminBg from "../assets/admin.jpg"; // Ensure this image exists in your assets

export default function AdminDashboard() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const navigate = useNavigate();

  const adminId = localStorage.getItem("userId");
  const adminName = localStorage.getItem("userName");

  const fetchLogs = (pageNumber = 0) => {
    setLoading(true);
    api.get(`/audit/logs?page=${pageNumber}&size=10`)
      .then(res => {
        setLogs(res.data.content);
        setTotalPages(res.data.totalPages);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch audit logs", err);
        toast.error("Failed to load audit logs");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchLogs(page);
  }, [page]);

  // Consistent Styling across all dashboards
  const containerStyle = {
    minHeight: '100vh',
    backgroundImage: `url(${adminBg})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
    padding: '20px 0'
  };

  const cardStyle = {
    background: 'white',
    padding: '25px',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(78, 182, 46, 0.1)',
    marginBottom: '20px'
  };

  const headerStyle = {
    ...cardStyle,
    borderLeft: '5px solid #90acdfff', // Professional Dark Blue for Admin
    marginBottom: '20px'
  };

  const thStyle = { 
    padding: '15px', 
    textAlign: 'left', 
    color: '#2c3e50', 
    borderBottom: '2px solid #eee',
    background: '#f8f9fa' 
  };
  
  const tdStyle = { padding: '15px', borderBottom: '1px solid #f1f1f1' };

  return (
    <div style={containerStyle}>
      <ToastContainer position="top-center" autoClose={3000} />

      <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto', fontFamily: 'Segoe UI, Tahoma, sans-serif' }}>
        
        {/* HEADER SECTION */}
        <header style={headerStyle}>
          <h2 style={{ margin: '0 0 10px 0', color: '#2c3e50' }}>Admin Control Center</h2>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ margin: 0, fontSize: '1.1rem' }}>Welcome, <strong>{adminName || "Administrator"}</strong></p>
            <p style={{ margin: 0, color: '#7f8c8d' }}><strong>ID:</strong> {adminId}</p>
          </div>
        </header>

        {/* AUDIT LOGS SECTION */}
        <section style={{ ...cardStyle, boxShadow: '0 8px 30px rgba(0,0,0,0.15)' }}>
          <h3 style={{ marginTop: 0, color: '#2c3e50', borderBottom: '2px solid #2c3e50', paddingBottom: '10px' }}>
            🛡️ Security Audit Logs
          </h3>
          
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#7f8c8d' }}>
              <p>Loading system activity logs...</p>
            </div>
          ) : (
            <>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                  <thead>
                    <tr>
                      <th style={thStyle}>Log ID</th>
                      <th style={thStyle}>User ID</th>
                      <th style={thStyle}>Action Performed</th>
                      <th style={thStyle}>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.length === 0 ? (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center', padding: '30px', color: '#95a5a6' }}>
                          No activity logs found in the system.
                        </td>
                      </tr>
                    ) : (
                      logs.map((log, index) => (
                        <tr key={log.logID} style={{ background: index % 2 === 0 ? '#ffffff' : '#fcfcfc' }}>
                          <td style={tdStyle}><span style={{ fontWeight: '600' }}>#{log.logID}</span></td>
                          <td style={tdStyle}>User {log.userID}</td>
                          <td style={tdStyle}>
                            <span style={{ 
                              padding: '4px 8px', 
                              borderRadius: '4px', 
                              fontSize: '0.85rem',
                              background: log.action.includes('Delete') ? '#fff5f5' : '#f0f7ff',
                              color: log.action.includes('Delete') ? '#e74c3c' : '#3498db',
                              fontWeight: '500'
                            }}>
                              {log.action}
                            </span>
                          </td>
                          <td style={tdStyle}>{new Date(log.timestamp).toLocaleString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION CONTROLS */}
              <div style={{ 
                marginTop: '30px', 
                display: 'flex', 
                justifyContent: 'center', 
                gap: '20px', 
                alignItems: 'center' 
              }}>
                <button 
                  disabled={page === 0} 
                  onClick={() => setPage(prev => prev - 1)}
                  style={{ 
                    padding: '10px 20px', 
                    borderRadius: '8px', 
                    cursor: page === 0 ? 'not-allowed' : 'pointer', 
                    background: page === 0 ? '#dfe6e9' : '#2c3e50', 
                    color: 'white', 
                    border: 'none',
                    fontWeight: '600',
                    transition: '0.3s'
                  }}
                >
                  Previous
                </button>
                
                <span style={{ color: '#2c3e50', fontWeight: 'bold' }}>
                  Page {page + 1} of {totalPages || 1}
                </span>

                <button 
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage(prev => prev + 1)}
                  style={{ 
                    padding: '10px 20px', 
                    borderRadius: '8px', 
                    cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer', 
                    background: page >= totalPages - 1 ? '#dfe6e9' : '#2c3e50', 
                    color: 'white', 
                    border: 'none',
                    fontWeight: '600',
                    transition: '0.3s'
                  }}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}