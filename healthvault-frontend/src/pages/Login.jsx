import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios"; 
import "../styles/auth.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    try {
      // Endpoint updated to /api/users/login as per your latest UserController
      const res = await api.post("/users/login", { email, password });
      
      // Store user details in localStorage
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("userId", res.data.userId);
      localStorage.setItem("userName", res.data.name);

      setSuccessMsg("Login Successful! Redirecting...");

      // Small delay to show the success message inside the card
      setTimeout(() => {
        const role = res.data.role.toLowerCase();
        window.location.href = `/${role}-dashboard`;
      }, 1500);

    } catch (err) {
      // Display specific error message instead of an alert
      setError("Invalid email or password. Please try again.");
      console.error(err);
    }
  };

  return (
    <div className="auth-bg">
      <form className="auth-card" onSubmit={handleLogin}>
        <h2>HealthVault</h2>
        <p>Login to your secure health account</p>
        
        {/* Success Banner - Matches Register.jsx style */}
        {successMsg && <div className="success-banner">{successMsg}</div>}
        
        {/* Error Message - Matches Register.jsx style */}
        {error && <div className="error-text global">{error}</div>}
        
        <input 
          type="email" 
          value={email} 
          onChange={e => {
            setEmail(e.target.value);
            if (error) setError(""); // Clear error when typing
          }} 
          placeholder="Email" 
          required 
        />
        
        <input 
          type="password" 
          value={password} 
          onChange={e => {
            setPassword(e.target.value);
            if (error) setError(""); // Clear error when typing
          }} 
          placeholder="Password" 
          required 
        />
        
        <button type="submit">Login</button>
        <p className="footer-link">New user? <Link to="/register">Register here</Link></p>
      </form>
    </div>
  );
}