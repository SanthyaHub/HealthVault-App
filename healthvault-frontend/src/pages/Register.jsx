import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import "../styles/auth.css";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    // If user starts fixing a field, clear the error for that field
    if (errors[e.target.name]) {
      const newErrors = { ...errors };
      delete newErrors[e.target.name];
      setErrors(newErrors);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrors({});
    setSuccessMsg("");

    try {
      await api.post("/users/register", form);
      setSuccessMsg("Registration Successful! Redirecting...");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      if (err.response && err.response.data) {
        // This will capture the "Name is not valid" or 
        // "Name must contain only alphabets" message from your DTO
        setErrors(err.response.data);
      } else {
        setErrors({ general: "Registration failed. Please try again." });
      }
    }
  };

  return (
    <div className="auth-bg">
      <form className="auth-card" onSubmit={handleRegister}>
        <h2>Join HealthVault</h2>
        <p>Create your secure account</p>

        {successMsg && <div className="success-banner">{successMsg}</div>}
        {errors.general && <div className="error-text global">{errors.general}</div>}

        {/* Name Field */}
        <div className="input-group">
          <input 
            name="name" 
            placeholder="Full Name" 
            onChange={handleChange} 
            style={{ borderColor: errors.name ? '#e74c3c' : '#ddd' }}
            required 
          />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>

        <select name="role" value={form.role} onChange={handleChange} required>
          <option value="" disabled hidden>Role</option>
          <option value="Patient">Patient</option>
          <option value="Doctor">Doctor</option>
        </select>
        {errors.role && <span className="error-text">{errors.role}</span>}

        <input name="email" type="email" placeholder="Email" onChange={handleChange} required />
        {errors.email && <span className="error-text">{errors.email}</span>}

        <input name="phone" placeholder="Phone (10 digits)" onChange={handleChange} required />
        {errors.phone && <span className="error-text">{errors.phone}</span>}

        <input name="password" type="password" placeholder="Password" onChange={handleChange} required />
        {errors.password && <span className="error-text">{errors.password}</span>}
        
        <button type="submit">Create Account</button>
        <p className="footer-link">Already a member? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
}