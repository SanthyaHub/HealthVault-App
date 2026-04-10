import { useEffect, useState } from "react";
import api from "../api/axios";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import adminBg from "../assets/admin.jpg"; 

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  
  const [editingUser, setEditingUser] = useState(null);
  const [editFormData, setEditFormData] = useState({ 
    name: "", 
    email: "", 
    role: "Patient", 
    phone: "",
    password: "" 
  });

  const adminName = localStorage.getItem("userName");
  const adminId = localStorage.getItem("userId");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = () => {
    setLoading(true);
    api.get("/users/all")
      .then(res => {
        setUsers(res.data);
        setLoading(false);
      })
      .catch(err => {
        toast.error("Failed to load user list.");
        setLoading(false);
      });
  };

  const confirmDelete = () => {
    api.delete(`/users/${deleteId}`)
      .then(() => {
        setUsers(prev => prev.filter(u => u.userID !== deleteId));
        toast.success("User and associated records deleted successfully.");
        setDeleteId(null);
      })
      .catch(err => {
        const msg = err.response?.data?.message || err.message;
        if (msg.toLowerCase().includes("foreign key")) {
          toast.error("Cannot delete: User has active medical records.");
        } else {
          toast.error("Delete failed: " + msg);
        }
        setDeleteId(null);
      });
  };

  const startEdit = (user) => {
    setEditingUser(user.userID);
    setEditFormData({ 
      name: user.name, 
      email: user.email, 
      role: user.role, 
      phone: user.phone || "",
      password: "" 
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    const payload = {
      name: editFormData.name,
      email: editFormData.email,
      phone: editFormData.phone,
      role: editFormData.role,
      password: editFormData.password.length >= 6 ? editFormData.password : "NoChange123" 
    };

    api.put(`/users/${editingUser}`, payload)
      .then(res => {
        setUsers(users.map(u => u.userID === editingUser ? res.data : u));
        setEditingUser(null);
        toast.success("User profile updated successfully!");
      })
      .catch(err => {
        if (err.response?.status === 403) {
          toast.error("Access Denied: Admin privileges required.");
        } else {
          toast.error("Update failed. Please check your inputs.");
        }
      });
  };

  // --- Styles ---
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
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  };

  const inputStyle = {
    width: '100%',
    padding: '10px', // Tightened padding
    borderRadius: '6px',
    border: '1px solid #dfe6e9',
    marginTop: '4px', // Reduced gap between label and input
    fontSize: '0.95rem',
    boxSizing: 'border-box'
  };

  const tableHeaderStyle = {
    padding: '12px 15px',
    textAlign: 'left',
    borderBottom: '2px solid #edf2f7',
    color: '#4a5568',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  };

  return (
    <div style={containerStyle}>
      <ToastContainer position="top-center" autoClose={3000} />

      <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto', fontFamily: 'Segoe UI, sans-serif' }}>
        
        {/* HEADER SECTION */}
        <header style={{ ...cardStyle, borderLeft: '5px solid #90acdfff', padding: '20px' }}>
          <h2 style={{ margin: '0 0 10px 0', color: '#2c3e50' }}>User Control Panel</h2>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <p style={{ margin: 0, fontSize: '1.1rem' }}>
              Welcome, <strong>{adminName || "Administrator"}</strong>
            </p>
            <p style={{ margin: 0, color: '#7f8c8d' }}><strong>ID:</strong> {adminId}</p>
          </div>
        </header>

        {/* EDIT SECTION - Tightened Grid */}
        {editingUser && (
          <section style={{ ...cardStyle, border: '1px solid #0b8cdcff' }}>
            <h3 style={{ marginTop: 0, color: '#0f1010ff', borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '15px' }}>
              Edit Profile: User #{editingUser}
            </h3>
            <form onSubmit={handleUpdate}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}> {/* Reduced gap between boxes */}
                <div>
                  <label style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Full Name</label>
                  <input style={inputStyle} type="text" value={editFormData.name} onChange={(e) => setEditFormData({...editFormData, name: e.target.value})} required />
                </div>
                <div>
                  <label style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Email Address</label>
                  <input style={inputStyle} type="email" value={editFormData.email} onChange={(e) => setEditFormData({...editFormData, email: e.target.value})} required />
                </div>
                <div>
                  <label style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Phone Number</label>
                  <input style={inputStyle} type="text" value={editFormData.phone} onChange={(e) => setEditFormData({...editFormData, phone: e.target.value})} required />
                </div>
                <div>
                  <label style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>System Role</label>
                  <select style={inputStyle} value={editFormData.role} onChange={(e) => setEditFormData({...editFormData, role: e.target.value})}>
                    <option value="Patient">Patient</option>
                    <option value="Doctor">Doctor</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Account Password </label>
                  <input style={inputStyle} type="password" value={editFormData.password} onChange={(e) => setEditFormData({...editFormData, password: e.target.value})} placeholder="Enter new password (min. 6 chars)" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" style={{ flex: 1, padding: '12px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Save Changes</button>
                <button type="button" onClick={() => setEditingUser(null)} style={{ flex: 1, padding: '12px', background: '#95a5a6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
              </div>
            </form>
          </section>
        )}

        {/* REGISTERED USERS LIST - Neat Table Layout */}
        <section style={cardStyle}>
          <h3 style={{ marginTop: 0, color: '#2c3e50', borderBottom: '2px solid #eee', paddingBottom: '10px', marginBottom: '20px' }}>
            👥 Registered System Users
          </h3>
          
          {loading ? (
            <p style={{ textAlign: 'center', color: '#7f8c8d', padding: '20px' }}>Loading directory...</p>
          ) : (
            <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid #edf2f7' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white' }}>
                <thead>
                  <tr style={{ background: '#f7fafc' }}>
                    <th style={tableHeaderStyle}>ID</th>
                    <th style={tableHeaderStyle}>Name</th>
                    <th style={tableHeaderStyle}>Role</th>
                    <th style={{ ...tableHeaderStyle, textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user, idx) => (
                    <tr key={user.userID} style={{ borderBottom: '1px solid #edf2f7', transition: 'background 0.2s' }}>
                      <td style={{ padding: '12px 15px', fontWeight: '500', color: '#4a5568' }}>#{user.userID}</td>
                      <td style={{ padding: '12px 15px', color: '#2d3748' }}>{user.name}</td>
                      <td style={{ padding: '12px 15px' }}>
                        <span style={{ 
                          padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '800',
                          background: user.role === 'Admin' ? '#ebf8ff' : user.role === 'Doctor' ? '#f0fff4' : '#fffaf0',
                          color: user.role === 'Admin' ? '#2b6cb0' : user.role === 'Doctor' ? '#2f855a' : '#c05621',
                          display: 'inline-block', minWidth: '70px', textAlign: 'center'
                        }}>
                          {user.role}
                        </span>
                      </td>
                      <td style={{ padding: '12px 15px', textAlign: 'center' }}>
                        <button onClick={() => startEdit(user)} style={{ background: '#4299e1', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', marginRight: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem' }}>Edit</button>
                        <button onClick={() => setDeleteId(user.userID)} style={{ background: '#f56565', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem' }}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* CUSTOM DELETE MODAL */}
        {deleteId && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000 }}>
            <div style={{ background: 'white', padding: '30px', borderRadius: '12px', width: '380px', textAlign: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
              <h3 style={{ color: '#e74c3c', marginTop: 0 }}>Confirm Delete</h3>
              <p style={{ color: '#34495e' }}>Are you sure you want to permanently remove this user and all associated records?</p>
              <div style={{ display: 'flex', gap: '10px', marginTop: '25px' }}>
                <button onClick={confirmDelete} style={{ flex: 1, padding: '12px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Delete</button>
                <button onClick={() => setDeleteId(null)} style={{ flex: 1, padding: '12px', background: '#bdc3c7', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}