import { useEffect, useState } from "react";
import api from "../api/axios";

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    api.get("/audit/all")
      .then(res => setLogs(res.data))
      .catch(() => alert("Unauthorized access to audit logs."));
  }, []);

  return (
    <div className="dashboard-container">
      <h1>Security Audit Trail</h1>
      <table className="data-table">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>User</th>
            <th>Action</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          {logs.map(log => (
            <tr key={log.id}>
              <td>{new Date(log.timestamp).toLocaleString()}</td>
              <td>{log.userEmail}</td>
              <td><span className="badge-action">{log.action}</span></td>
              <td>{log.details}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}