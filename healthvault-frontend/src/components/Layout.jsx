import { Outlet, Navigate } from "react-router-dom";
import Navbar from "./Navbar";

export default function Layout() {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="app-wrapper">
      <Navbar />
      <main className="content-area">
        <Outlet /> 
      </main>
    </div>
  );
}