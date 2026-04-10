import { useState } from "react";
import api from "../api/axios";
import { ToastContainer, toast } from 'react-toastify'; 
import 'react-toastify/dist/ReactToastify.css'; 

// IMPORT THE IMAGE DIRECTLY
import doctorBg from "../assets/doctor.jpg"; 

export default function DoctorDashboard() {
  const [emailQuery, setEmailQuery] = useState(""); 
  const [foundUser, setFoundUser] = useState(null);
  const [records, setRecords] = useState([]);
  const [isApproved, setIsApproved] = useState(false);
  const [viewMode, setViewMode] = useState(null); 

  const [diagnosis, setDiagnosis] = useState("");
  const [prescription, setPrescription] = useState("");
  const [file, setFile] = useState(null);

  const [editingRecord, setEditingRecord] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const doctorId = localStorage.getItem("userId");
  const doctorName = localStorage.getItem("userName");

  const handleSearch = async () => {
    if (!emailQuery) return toast.warn("Please enter a Patient Email or ID.");
    try {
      const isNumber = !isNaN(emailQuery) && emailQuery.trim() !== "";
      const queryParam = isNumber ? `id=${emailQuery}` : `email=${emailQuery}`;
      const res = await api.get(`/users/search?${queryParam}`);
      const userData = res.data;
      if (userData) {
        userData.userId = userData.userID || userData.userId || userData.id;
        setFoundUser(userData);
        setRecords([]);
        setIsApproved(false);
        setViewMode(null);
        toast.info(`Patient found: ${userData.name}`);
      }
    } catch (err) {
      setFoundUser(null);
      toast.error("Patient not found.");
    }
  };

  const requestAccess = async () => {
    try {
      const payload = { patientId: Number(foundUser.userId), doctorId: Number(doctorId) };
      await api.post("/access/request", payload);
      toast.success(`Access request sent to ${foundUser.name}!`);
    } catch (err) {
      toast.info("Request already exists.");
    }
  };

  const checkAccessStatus = async () => {
    try {
      await api.get(`/records/provider/${doctorId}/patient/${foundUser.userId}`);
      setIsApproved(true);
      toast.success("Access Verified!");
    } catch (err) {
      setIsApproved(false);
      toast.warning("Access Denied: Pending approval.");
    }
  };

  const loadHistory = async () => {
    try {
      const res = await api.get(`/records/provider/${doctorId}/patient/${foundUser.userId}`);
      setRecords(res.data);
      setViewMode('history');
    } catch (err) {
      toast.error("Access revoked.");
    }
  };

  const handleAddRecord = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("diagnosis", diagnosis);
    formData.append("prescription", prescription);
    if (file) formData.append("file", file);
    try {
      await api.post(`/records/provider/${doctorId}/add/${foundUser.userId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      toast.success("Record added!");
      setDiagnosis(""); setPrescription(""); setFile(null);
      loadHistory();
    } catch (err) {
      toast.error("Upload failed.");
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/records/provider/${doctorId}/record/${deleteId}/delete`);
      toast.success("Record deleted.");
      setDeleteId(null);
      loadHistory(); 
    } catch (err) {
      toast.error("Delete failed.");
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const payload = { diagnosis: editingRecord.diagnosis, prescription: editingRecord.prescription };
      await api.put(`/records/provider/${doctorId}/record/${editingRecord.recordID}/update`, payload);
      toast.success("Record updated!");
      setEditingRecord(null);
      loadHistory();
    } catch (err) {
      toast.error("Update failed.");
    }
  };

  return (
    <div 
      className="dashboard-container"
      style={{
        backgroundImage: `url(${doctorBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        width: '100%'
      }}
    >
      <ToastContainer position="top-center" autoClose={3000} />

      <div style={{ padding: '40px 20px', maxWidth: '1000px', margin: '0 auto', fontFamily: 'Segoe UI, Tahoma, sans-serif' }}>
        
        <header style={{ 
          background: 'rgba(255, 255, 255, 0.95)', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          marginBottom: '20px', borderLeft: '5px solid #38de6aff'
        }}>
          <h2 style={{ margin: '0 0 10px 0', color: '#2c3e50' }}>Doctor Management Dashboard</h2>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p style={{ margin: 0, fontSize: '1.1rem' }}>Welcome, <strong>Dr. {doctorName}</strong></p>
              <p style={{ margin: 0, color: '#7f8c8d' }}><strong>ID:</strong> {doctorId}</p>
          </div>
        </header>

        <section style={{ background: 'rgba(255, 255, 255, 0.95)', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginTop: 0, color: '#0e0e0eff' }}>Step 1: Patient Search</h3>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input 
                placeholder="Enter Patient Email or ID" 
                value={emailQuery} 
                onChange={e => setEmailQuery(e.target.value)}
                style={{ padding: '12px', flex: 1, borderRadius: '6px', border: '1px solid #dfe6e9', fontSize: '1rem' }}
              />
              <button onClick={handleSearch} style={{ padding: '12px 25px', background: '#3498db', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Search</button>
          </div>

          {foundUser && (
            <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '15px' }}>
              <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
                <p style={{ margin: '5px 0', color: '#2c3e50' }}><strong>Patient Name:</strong> {foundUser.name}</p>
                <p style={{ margin: '5px 0', color: '#2c3e50' }}><strong>Patient ID:</strong> {foundUser.userId}</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={requestAccess} style={{ backgroundColor: '#9b59b6', color: 'white', border: 'none', padding: '10px 15px', cursor: 'pointer', borderRadius: '5px', fontWeight: '600' }}>Request New Access</button>
                  <button onClick={checkAccessStatus} style={{ backgroundColor: '#2ecc71', color: 'white', border: 'none', padding: '10px 15px', cursor: 'pointer', borderRadius: '5px', fontWeight: '600' }}>Verify Approval</button>
              </div>
            </div>
          )}
        </section>

        {isApproved && (
          <section style={{ marginTop: '30px', textAlign: 'center' }}>
            <h3 style={{ color: '#2d3436', background: 'rgba(255,255,255,0.9)', display: 'inline-block', padding: '5px 15px', borderRadius: '20px' }}>Step 2: Actions for {foundUser?.name}</h3>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '15px' }}>
              <button onClick={loadHistory} style={{ padding: '20px', width: '220px', background: viewMode === 'history' ? '#2980b9' : '#3498db', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }}>📜 Medical History</button>
              <button onClick={() => setViewMode('add')} style={{ padding: '20px', width: '220px', background: viewMode === 'add' ? '#27ae60' : '#2ecc71', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }}>➕ Add Record</button>
            </div>
          </section>
        )}

        <section style={{ marginTop: '30px' }}>
          {isApproved && viewMode === 'history' && (
            <div style={{ background: 'rgba(255, 255, 255, 0.95)', padding: '25px', borderRadius: '12px', boxShadow: '0 8px 30px rgba(0,0,0,0.2)', border: '1px solid #eee' }}>
              <h3 style={{ marginTop: 0, color: '#2c3e50', borderBottom: '2px solid #3498db', paddingBottom: '10px' }}>Patient Medical History</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                  <thead>
                    <tr style={{ background: '#f8f9fa' }}>
                      <th style={{ padding: '15px', textAlign: 'left' }}>Date</th>
                      <th style={{ padding: '15px', textAlign: 'left' }}>Diagnosis</th>
                      <th style={{ padding: '15px', textAlign: 'left' }}>Prescription</th>
                      <th style={{ padding: '15px', textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.length === 0 ? (
                        <tr><td colSpan="4" style={{ textAlign: 'center', padding: '30px' }}>No records found.</td></tr>
                    ) : (
                        records.map((r, index) => (
                          <tr key={r.recordID} style={{ borderBottom: '1px solid #eee', background: index % 2 === 0 ? '#ffffff' : '#fcfcfc' }}>
                            <td style={{ padding: '15px' }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                            <td style={{ padding: '15px' }}>{r.diagnosis}</td>
                            <td style={{ padding: '15px' }}>{r.prescription}</td>
                            <td style={{ padding: '15px', textAlign: 'center' }}>
                              <button onClick={() => setEditingRecord(r)} style={{ background: '#f1c40f', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', marginRight: '5px' }}>Edit</button>
                              <button onClick={() => setDeleteId(r.recordID)} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>Delete</button>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* DELETE MODAL */}
          {deleteId && (
            <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
              <div style={{ background: 'white', padding: '30px', borderRadius: '15px', width: '400px', textAlign: 'center' }}>
                <h3 style={{ color: '#e74c3c' }}>Are you sure?</h3>
                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                  <button onClick={confirmDelete} style={{ flex: 1, padding: '12px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Yes, Delete</button>
                  <button onClick={() => setDeleteId(null)} style={{ flex: 1, padding: '12px', background: '#bdc3c7', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancel</button>
                </div>
              </div>
            </div>
          )}

          {/* EDIT MODAL */}
          {editingRecord && (
            <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
              <div style={{ background: 'white', padding: '30px', borderRadius: '15px', width: '450px' }}>
                <h4>Edit Medical Record</h4>
                <form onSubmit={handleUpdate}>
                  <label>Diagnosis</label>
                  <input style={{ width: '100%', padding: '10px', margin: '10px 0' }} value={editingRecord.diagnosis} onChange={e => setEditingRecord({...editingRecord, diagnosis: e.target.value})} required />
                  <label>Prescription</label>
                  <textarea style={{ width: '100%', height: '100px', padding: '10px', margin: '10px 0' }} value={editingRecord.prescription} onChange={e => setEditingRecord({...editingRecord, prescription: e.target.value})} required />
                  <button type="submit" style={{ width: '100%', padding: '12px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '6px' }}>Update Record</button>
                  <button type="button" onClick={() => setEditingRecord(null)} style={{ width: '100%', padding: '12px', background: '#95a5a6', color: 'white', border: 'none', borderRadius: '6px', marginTop: '10px' }}>Cancel</button>
                </form>
              </div>
            </div>
          )}

          {isApproved && viewMode === 'add' && (
            <div style={{ background: 'rgba(255, 255, 255, 0.95)', padding: '25px', borderRadius: '12px', boxShadow: '0 8px 30px rgba(0,0,0,0.2)', maxWidth: '600px', margin: '0 auto' }}>
              <h3 style={{ color: '#0e0e0e' }}>Create New Health Record</h3>
              <form onSubmit={handleAddRecord}>
                <label>Diagnosis</label>
                <input value={diagnosis} onChange={e => setDiagnosis(e.target.value)} required style={{ width: '100%', padding: '12px', margin: '10px 0' }} />
                <label>Prescription</label>
                <textarea value={prescription} onChange={e => setPrescription(e.target.value)} required style={{ width: '100%', height: '120px', padding: '12px', margin: '10px 0' }} />
                <label>Upload Medical Report</label>
                <input type="file" onChange={e => setFile(e.target.files[0])} style={{ display: 'block', margin: '15px 0' }} />
                <button type="submit" style={{ width: '100%', padding: '14px', background: '#2c3e50', color: 'white', border: 'none', borderRadius: '6px' }}>Submit Health Record</button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}