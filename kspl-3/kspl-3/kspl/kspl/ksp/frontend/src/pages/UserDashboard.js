import React, { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const UserDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;
      try {
        const res = await fetch(`http://localhost:5000/api/userdashboard/${user.id}`);
        const data = await res.json();
        setStats(data);
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      }
    };
    fetchStats();
  }, [user]);

  if (!stats) return <p>Loading dashboard...</p>;

  const chartData = [
    { name: "Week", Permissions: stats.permissions.week, Shifts: stats.shifts.week },
    { name: "Month", Permissions: stats.permissions.month, Shifts: stats.shifts.month },
    { name: "Year", Permissions: stats.permissions.year, Shifts: stats.shifts.year },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>📊 User Dashboard</h1>

      <div style={styles.grid}>
        {["week", "month", "year"].map((period) => (
          <React.Fragment key={period}>
            <div style={styles.card}>
              <h3>{period.toUpperCase()} Permissions</h3>
              <p>{stats.permissions[period]}</p>
            </div>
            <div style={styles.card}>
              <h3>{period.toUpperCase()} Shift Adjustments</h3>
              <p>{stats.shifts[period]}</p>
            </div>
          </React.Fragment>
        ))}
      </div>

      <div style={{ marginTop: "40px" }}>
        <h2 style={styles.sectionTitle}>Activity Overview</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="Permissions" fill="#8884d8" />
            <Bar dataKey="Shifts" fill="#82ca9d" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ marginTop: "40px" }}>
        <h2 style={styles.sectionTitle}>Recent Activity</h2>
        <ul style={{ listStyle: "none", padding: 0 }}>
          {stats.recentActivities.map((act) => (
            <li key={act.id} style={styles.activityItem}>
              <span>{act.action}</span>
              <small style={styles.activityTime}>{act.time}</small>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const styles = {
  container: { maxWidth: "1200px", margin: "auto", padding: "20px" },
  title: { color: "#003366", fontSize: "2rem", marginBottom: "20px" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px" },
  card: { background: "#f1f5f9", borderRadius: "8px", padding: "20px", textAlign: "center" },
  sectionTitle: { fontSize: "1.5rem", color: "#003366", marginBottom: "10px" },
  activityItem: {
    padding: "10px 0",
    borderBottom: "1px solid #ccc",
    display: "flex",
    justifyContent: "space-between",
  },
  activityTime: { color: "#999", fontSize: "0.85rem" },
};

export default UserDashboard;
