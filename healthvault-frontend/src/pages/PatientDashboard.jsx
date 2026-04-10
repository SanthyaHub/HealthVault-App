import { useEffect, useState } from "react";
import api from "../api/axios";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import patientBg from "../assets/patient.jpg";

export default function PatientDashboard() {
  const [requests, setRequests] = useState([]);
  const [records, setRecords] = useState([]);
  const patientId = localStorage.getItem("userId");
  const patientName = localStorage.getItem("userName");

  useEffect(() => {
    if (patientId) {
      fetchRequests();
      fetchMedicalHistory();
    }
  }, [patientId]);

  const fetchRequests = async () => {
    try {
      const res = await api.get(`/access/patient/${patientId}`);
      setRequests(res.data);
    } catch (err) {
      console.error("Error fetching requests:", err);
    }
  };

  const fetchMedicalHistory = async () => {
    try {
      const res = await api.get(`/records/patient/${patientId}`);
      setRecords(res.data);
    } catch (err) {
      console.error("Error fetching history:", err);
    }
  };

  const handleAction = async (requestId, status) => {
    try {
      await api.put(`/access/respond`, { 
        accessID: requestId,
        status: status 
      });
      
      if(status === 'Approved') {
        toast.success("Access Approved successfully!");
      } else {
        toast.info("Access Request Denied.");
      }
      
      fetchRequests();
    } catch (err) {
      toast.error("Action failed. Please try again.");
    }
  };

  const downloadFile = async (recordId) => {
    try {
      const response = await api.get(`/records/patient/${patientId}/record/${recordId}/download`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `medical_report_${recordId}.pdf`); 
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Report downloaded successfully!");
    } catch (err) {
      toast.error("Download failed.");
    }
  };

  // --- UPDATED STYLES FOR WIDTH MATCHING ---
  const containerStyle = {
    minHeight: '100vh',
    backgroundImage: `url(${patientBg})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
    padding: '40px 0'
  };

  const glassCardStyle = {
    background: 'rgba(255, 255, 255, 0.85)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    padding: '25px',
    borderRadius: '12px', // Matched to Doctor Dashboard
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)', // Matched to Doctor Dashboard
    border: '1px solid rgba(255, 255, 255, 0.3)',
    marginBottom: '30px'
  };

  const headerStyle = {
    ...glassCardStyle,
    borderLeft: '5px solid #f26f61', // Matched thickness to Doctor Dashboard (5px)
    background: 'rgba(255, 255, 255, 0.92)',
    padding: '20px' // Matched to Doctor Dashboard
  };

  const tableHeaderStyle = { 
    background: 'rgba(248, 249, 250, 0.7)', 
    color: '#2c3e50',
    borderBottom: '2px solid rgba(0,0,0,0.05)'
  };

  const thStyle = { padding: '15px', textAlign: 'left' };
  const tdStyle = { padding: '15px', borderBottom: '1px solid rgba(0,0,0,0.05)' };

  return (
    <div style={containerStyle}>
      <ToastContainer position="top-center" autoClose={3000} />

      {/* Width set to 1000px to match Doctor Dashboard */}
      <div style={{ padding: '0 20px', maxWidth: '1000px', margin: '0 auto', fontFamily: 'Segoe UI, Tahoma, sans-serif' }}>
        
        {/* HEADER SECTION */}
        <header style={headerStyle}>
          <h2 style={{ margin: '0 0 10px 0', color: '#2c3e50' }}>Patient Personal Dashboard</h2>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ margin: 0, fontSize: '1.1rem' }}>Welcome, <strong>{patientName || "User"}</strong></p>
            <p style={{ margin: 0, color: '#7f8c8d' }}><strong>ID:</strong> {patientId}</p>
          </div>
        </header>

        {/* PENDING REQUESTS SECTION */}
        <section style={glassCardStyle}>
          <h3 style={{ color: '#2c3e50', marginTop: 0, borderBottom: '2px solid #f26f61', paddingBottom: '10px', display: 'inline-block' }}>
            🔔 Pending Access Requests
          </h3>
          <div style={{ overflowX: 'auto', marginTop: '15px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', background: 'transparent' }}>
              <thead>
                <tr style={tableHeaderStyle}>
                  <th style={thStyle}>Doctor Name</th>
                  <th style={{ ...thStyle, textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.filter(r => r.status === 'Pending').length === 0 ? (
                  <tr><td colSpan="2" style={{ padding: '40px', textAlign: 'center', color: '#7f8c8d' }}>No pending requests found.</td></tr>
                ) : (
                  requests.filter(r => r.status === 'Pending').map((req, idx) => (
                    <tr key={req.accessID} style={{ background: idx % 2 === 0 ? 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.2)' }}>
                      <td style={tdStyle}>
                        <span style={{ fontWeight: '600', color: '#2c3e50' }}>Dr. {req.doctorName}</span>
                        <br/><small style={{color: '#636e72'}}>Wants to view your history</small>
                      </td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>
                        <button 
                          onClick={() => handleAction(req.accessID, 'Approved')} 
                          style={{ background: '#2ecc71', color: 'white', border: 'none', padding: '10px 22px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', transition: '0.3s' }}
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => handleAction(req.accessID, 'Denied')} 
                          style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '10px 22px', borderRadius: '8px', cursor: 'pointer', marginLeft: '10px', fontWeight: '600', transition: '0.3s' }}
                        >
                          Deny
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* MEDICAL HISTORY SECTION */}
        <section style={glassCardStyle}>
          <h3 style={{ marginTop: 0, color: '#2c3e50', borderBottom: '2px solid #3498db', paddingBottom: '10px', display: 'inline-block' }}>
            📜 My Medical History
          </h3>
          <div style={{ overflowX: 'auto', marginTop: '15px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', background: 'transparent' }}>
              <thead>
                <tr style={tableHeaderStyle}>
                  <th style={thStyle}>Date</th>
                  <th style={thStyle}>Diagnosis</th>
                  <th style={thStyle}>Prescription</th>
                  <th style={{ ...thStyle, textAlign: 'center' }}>Report</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr><td colSpan="4" style={{ textAlign: 'center', padding: '40px', color: '#7f8c8d' }}>No medical history records available.</td></tr>
                ) : (
                  records.map((rec, index) => (
                    <tr key={rec.recordID} style={{ background: index % 2 === 0 ? 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.2)' }}>
                      <td style={tdStyle}>{new Date(rec.createdAt).toLocaleDateString()}</td>
                      <td style={{ ...tdStyle, fontWeight: '600', color: '#2c3e50' }}>{rec.diagnosis}</td>
                      <td style={tdStyle}>{rec.prescription}</td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>
                        {rec.reportFile ? (
                          <button 
                            onClick={() => downloadFile(rec.recordID)}
                            style={{ background: '#3498db', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}
                          >
                            Download PDF
                          </button>
                        ) : (
                          <span style={{ color: '#95a5a6', fontSize: '13px', fontStyle: 'italic' }}>No File</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}