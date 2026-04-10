import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout"; 
import Login from "./pages/Login";
import Register from "./pages/Register";
import PatientDashboard from "./pages/PatientDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import UserManagement from "./pages/UserManagement"; 
import Home from './pages/Home';

function App() {
  const isAuthenticated = () => !!localStorage.getItem("token");
  const getRole = () => localStorage.getItem("role");

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Protected Routes (Wrapped in Layout) */}
        <Route element={<Layout />}>
          <Route 
            path="/patient-dashboard" 
            element={isAuthenticated() && getRole() === "Patient" ? <PatientDashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/doctor-dashboard" 
            element={isAuthenticated() && getRole() === "Doctor" ? <DoctorDashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin-dashboard" 
            element={isAuthenticated() && getRole() === "Admin" ? <AdminDashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin-users" 
            element={isAuthenticated() && getRole() === "Admin" ? <UserManagement /> : <Navigate to="/login" />} 
          />
        </Route>

        {/* Fallback Route */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;