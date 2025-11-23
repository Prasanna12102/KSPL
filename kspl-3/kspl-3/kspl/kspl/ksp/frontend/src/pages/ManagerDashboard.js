import React, { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const ManagerDashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/manager-dashboard");
        const data = await res.json();
        setStats(data);
      } catch (err) {
        console.error("Error loading manager dashboard", err);
      }
    };
    fetchStats();
  }, []);

  if (!stats) return <p>Loading manager dashboard...</p>;

  const chartData = [
    { name: "Week", Permissions: stats.permissions.week, Shifts: stats.shifts.week },
    { name: "Month", Permissions: stats.permissions.month, Shifts: stats.shifts.month },
    { name: "Year", Permissions: stats.permissions.year, Shifts: stats.shifts.year },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>📊 Manager Dashboard</h1>

      {/* Summary cards */}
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

      {/* Bar Chart */}
      <h2 style={styles.sectionTitle}>Activity Trends</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="Permissions" fill="#8884d8" />
          <Bar dataKey="Shifts" fill="#82ca9d" />
        </BarChart>
      </ResponsiveContainer>

      {/* Recent Activity */}
      <h2 style={styles.sectionTitle}>Recent Activity</h2>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {stats.recentActivities.map((item) => (
          <li key={item.id} style={styles.activityItem}>
            <span>{item.action}</span>
            <small style={styles.activityTime}>{item.time}</small>
          </li>
        ))}
      </ul>
    </div>
  );
};

const styles = {
  container: { maxWidth: "1200px", margin: "auto", padding: "20px" },
  title: { fontSize: "2rem", color: "#003366", marginBottom: "20px" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px" },
  card: { background: "#f1f5f9", borderRadius: "8px", padding: "20px", textAlign: "center" },
  sectionTitle: { fontSize: "1.5rem", color: "#003366", marginTop: "30px" },
  activityItem: {
    padding: "10px 0",
    borderBottom: "1px solid #ccc",
    display: "flex",
    justifyContent: "space-between",
  },
  activityTime: { color: "#999", fontSize: "0.85rem" },
};

export default ManagerDashboard;