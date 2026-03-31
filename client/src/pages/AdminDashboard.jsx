import { useEffect, useState } from "react";
import { fetchAdminSummary } from "../services/adminService.js";

const AdminDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSummary = async () => {
      setLoading(true);
      try {
        const { data } = await fetchAdminSummary();
        setSummary(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadSummary();
  }, []);

  return (
    <div className="page">
      <section className="section">
        <h1 className="section-title">Admin Dashboard</h1>
        <p className="subtitle text-small">
          Admin-only overview of users and task completion.
        </p>
      </section>

      <section className="stack-md">
        {loading && (
          <p className="text-small text-muted">Loading admin summary...</p>
        )}
        {!loading && summary && (
          <div className="grid-3">
            <div className="card">
              <p className="label">Total Users</p>
              <p className="stat-value">{summary.totals.users}</p>
            </div>
            <div className="card">
              <p className="label">Total Tasks</p>
              <p className="stat-value">{summary.totals.tasks}</p>
            </div>
            <div className="card">
              <p className="label">Users Active</p>
              <p className="stat-value">
                {summary.perUser.filter((u) => u.totalTasks > 0).length}
              </p>
            </div>
          </div>
        )}
      </section>

      {!loading && summary && (
        <section className="section">
          <h2 className="section-title">User Completion</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Total Tasks</th>
                  <th>Completed</th>
                  <th>Completion</th>
                </tr>
              </thead>
              <tbody>
                {summary.perUser.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="text-strong">{u.name}</div>
                      <div className="text-tiny text-muted">{u.email}</div>
                    </td>
                    <td>{u.role}</td>
                    <td>{u.totalTasks}</td>
                    <td>{u.completedTasks}</td>
                    <td>
                      <div className="table-meter">
                        <span style={{ width: `${u.completionRate}%` }} />
                      </div>
                      <span className="text-tiny text-muted">
                        {u.completionRate}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};

export default AdminDashboard;
