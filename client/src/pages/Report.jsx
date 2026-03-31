import { useEffect, useMemo, useState } from "react";
import { fetchReport } from "../services/reportService.js";

const Report = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await fetchReport();
        setReport(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const maxTrend = useMemo(() => {
    if (!report) return 0;
    const created = report.trends.createdByWeek.map((i) => i.count);
    const completed = report.trends.completedByWeek.map((i) => i.count);
    return Math.max(1, ...created, ...completed);
  }, [report]);

  return (
    <div className="page">
      <section className="section">
        <h1 className="section-title">Reports</h1>
        <p className="subtitle text-small">
          Performance overview, dependencies, and completion trends.
        </p>
      </section>

      {loading && <p className="text-small text-muted">Loading report...</p>}

      {!loading && report && (
        <>
          <section className="grid-3">
            {[
              { label: "Total Tasks", value: report.totals.totalTasks },
              { label: "Completed", value: report.totals.completed },
              { label: "Blocked", value: report.totals.blocked },
              { label: "Pending", value: report.totals.pending },
              { label: "Overdue", value: report.totals.overdue },
              {
                label: "Completion Rate",
                value: `${report.totals.completionRate}%`,
              },
            ].map((item) => (
              <div key={item.label} className="card">
                <p className="label">{item.label}</p>
                <p className="stat-value">{item.value}</p>
              </div>
            ))}
          </section>

          <section className="grid-2">
            <div className="section">
              <h2 className="section-title">Status Breakdown</h2>
              <div className="stack-md text-small">
                {[
                  { label: "Completed", value: report.totals.completed },
                  { label: "In Progress", value: report.totals.inProgress },
                  { label: "Pending", value: report.totals.pending },
                  { label: "Blocked", value: report.totals.blocked },
                ].map((row) => (
                  <div key={row.label} className="stack-sm">
                    <div className="row row-between">
                      <span>{row.label}</span>
                      <span>{row.value}</span>
                    </div>
                    <div className="table-meter">
                      <span
                        className="bar-primary"
                        style={{
                          width: `${
                            report.totals.totalTasks === 0
                              ? 0
                              : Math.round(
                                  (row.value / report.totals.totalTasks) * 100
                                )
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="section">
              <h2 className="section-title">Dependency Health</h2>
              <div className="stack-sm text-small">
                <p>Blocked %: {report.dependencyHealth.blockedPercent}%</p>
                <p>
                  Average dependencies per task:{" "}
                  {report.dependencyHealth.avgDependencies}
                </p>
              </div>
              <div className="stack-sm">
                <p className="label">Top Blocking Tasks</p>
                <ul className="stack-sm text-small">
                  {report.dependencyHealth.topBlocking.length === 0 && (
                    <li className="text-muted">No dependencies yet.</li>
                  )}
                  {report.dependencyHealth.topBlocking.map((task) => (
                    <li key={task.taskId} className="list-row">
                      <span className="truncate">{task.title}</span>
                      <span className="text-tiny text-muted">
                        {task.dependents} dependents
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="grid-2">
            <div className="section">
              <h2 className="section-title">Tasks Created (Weekly)</h2>
              <div className="stack-md text-small">
                {report.trends.createdByWeek.map((row) => (
                  <div key={row._id} className="stack-sm">
                    <div className="row row-between">
                      <span>{row._id}</span>
                      <span>{row.count}</span>
                    </div>
                    <div className="table-meter">
                      <span
                        className="bar-primary"
                        style={{
                          width: `${Math.round((row.count / maxTrend) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="section">
              <h2 className="section-title">Tasks Completed (Weekly)</h2>
              <div className="stack-md text-small">
                {report.trends.completedByWeek.map((row) => (
                  <div key={row._id} className="stack-sm">
                    <div className="row row-between">
                      <span>{row._id}</span>
                      <span>{row.count}</span>
                    </div>
                    <div className="table-meter">
                      <span
                        className="bar-success"
                        style={{
                          width: `${Math.round((row.count / maxTrend) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="section">
            <h2 className="section-title">User Performance</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Total Tasks</th>
                    <th>Completed</th>
                    <th>Overdue</th>
                    <th>Completion</th>
                  </tr>
                </thead>
                <tbody>
                  {report.perUser.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="text-strong">{u.name}</div>
                        <div className="text-tiny text-muted">{u.email}</div>
                      </td>
                      <td>{u.role}</td>
                      <td>{u.totalTasks}</td>
                      <td>{u.completedTasks}</td>
                      <td>{u.overdueTasks}</td>
                      <td>
                        <div className="table-meter">
                          <span
                            className="bar-primary"
                            style={{ width: `${u.completionRate}%` }}
                          />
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
        </>
      )}
    </div>
  );
};

export default Report;
