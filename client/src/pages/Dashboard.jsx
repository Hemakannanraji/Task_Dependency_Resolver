import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchTasks,
  completeTask,
  deleteTask,
  requestCompleteTask,
  rejectCompleteTask,
} from "../services/taskService.js";
import { fetchUsers } from "../services/adminService.js";
import useAuth from "../hooks/useAuth.js";
import TaskCard from "../components/TaskCard.jsx";

const filters = ["All", "Pending", "In Progress", "Completed", "Blocked", "Overdue", "Due Tomorrow"];

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [userQuery, setUserQuery] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [showPendingOnly, setShowPendingOnly] = useState(false);
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState("");

  const loadTasks = async (assignedTo) => {
    setLoading(true);
    try {
      const { data } = await fetchTasks(
        assignedTo ? { assignedTo } : undefined
      );
      setTasks(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    if (user?.role !== "Admin") return;
    const loadUsers = async () => {
      try {
        const { data } = await fetchUsers();
        setUsers(data);
      } catch (error) {
        console.error(error);
      }
    };
    loadUsers();
  }, [user]);

  useEffect(() => {
    if (user?.role !== "Admin") return;
    loadTasks(selectedUserId || undefined);
  }, [selectedUserId, user?.role]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(
      (t) => (t.effectiveStatus || t.status) === "Completed"
    ).length;
    const blocked = tasks.filter(
      (t) => (t.effectiveStatus || t.status) === "Blocked"
    ).length;
    const pending = tasks.filter(
      (t) => (t.effectiveStatus || t.status) === "Pending"
    ).length;
    return { total, completed, pending, blocked };
  }, [tasks]);

  const dueTomorrow = useMemo(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const start = new Date(
      tomorrow.getFullYear(),
      tomorrow.getMonth(),
      tomorrow.getDate()
    );
    const end = new Date(
      tomorrow.getFullYear(),
      tomorrow.getMonth(),
      tomorrow.getDate() + 1
    );
    return tasks.filter((t) => {
      if (!t.dueDate) return false;
      const due = new Date(t.dueDate);
      return (
        due >= start &&
        due < end &&
        (t.effectiveStatus || t.status) !== "Completed"
      );
    });
  }, [tasks]);

  const overdueTasks = useMemo(() => {
    const now = new Date();
    return tasks.filter((t) => {
      if (!t.dueDate) return false;
      const due = new Date(t.dueDate);
      return due < now && (t.effectiveStatus || t.status) !== "Completed";
    });
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    if (activeFilter === "All") return tasks;
    if (activeFilter === "Overdue") return overdueTasks;
    if (activeFilter === "Due Tomorrow") return dueTomorrow;
    return tasks.filter(
      (task) => (task.effectiveStatus || task.status) === activeFilter
    );
  }, [tasks, activeFilter, overdueTasks, dueTomorrow]);

  const pendingRequests = useMemo(() => {
    if (user?.role !== "Admin") return [];
    return tasks.filter(
      (t) =>
        t.completionRequested &&
        (t.effectiveStatus || t.status) !== "Completed"
    );
  }, [tasks, user?.role]);

  const visibleTasks = useMemo(() => {
    if (!showPendingOnly) return filteredTasks;
    return filteredTasks.filter(
      (t) => t.completionRequested && t.completionReviewStatus === "pending"
    );
  }, [filteredTasks, showPendingOnly]);

  const handleComplete = async (id) => {
    try {
      await completeTask(id);
      loadTasks();
      setActionMessage("Task marked as completed.");
    } catch (error) {
      setActionMessage(
        error.response?.data?.message || "Unable to complete task."
      );
    }
  };

  const handleRequestComplete = async (id) => {
    try {
      await requestCompleteTask(id);
      loadTasks();
      setActionMessage("Completion request submitted for admin review.");
    } catch (error) {
      setActionMessage(
        error.response?.data?.message || "Unable to request completion."
      );
    }
  };

  const handleRejectComplete = async (id) => {
    try {
      await rejectCompleteTask(id);
      loadTasks();
      setActionMessage("Completion request rejected.");
    } catch (error) {
      setActionMessage(
        error.response?.data?.message || "Unable to reject completion."
      );
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this task?")) return;
    try {
      await deleteTask(id);
      loadTasks();
    } catch (error) {
      setActionMessage(error.response?.data?.message || "Unable to delete task.");
    }
  };

  return (
    <div className="page">
      {dueTomorrow.length > 0 && (
        <button
          type="button"
          className="notice notice-warning notice-button"
          onClick={() => setActiveFilter("Due Tomorrow")}
          aria-label="Show tasks due tomorrow"
          title="Show tasks due tomorrow"
        >
          <span className="text-strong">Reminder:</span> {dueTomorrow.length} task
          {dueTomorrow.length > 1 ? "s are" : " is"} due tomorrow.
        </button>
      )}
      {user?.role === "Admin" && pendingRequests.length > 0 && (
        <section className="section">
          <h2 className="section-title">Completion Requests</h2>
          <p className="subtitle text-small">
            Approve or review tasks submitted by users.
          </p>
          <div className="stack-md">
            {pendingRequests.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onComplete={handleComplete}
                onRequestComplete={handleRequestComplete}
                onRejectComplete={handleRejectComplete}
                onDelete={handleDelete}
                isAdmin
              />
            ))}
          </div>
        </section>
      )}
      {user?.role !== "Admin" && overdueTasks.length > 0 && (
        <>
          <section className="notice notice-danger">
            <span className="text-strong">Overdue:</span> {overdueTasks.length} task
            {overdueTasks.length > 1 ? "s are" : " is"} past due.
          </section>
          <section className="section">
          <h2 className="section-title">Overdue Tasks</h2>
          <p className="subtitle text-small">
            These tasks are past due. Please review and take action.
          </p>
          <div className="stack-md">
            {overdueTasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onComplete={handleComplete}
                onRequestComplete={handleRequestComplete}
                onRejectComplete={handleRejectComplete}
                onDelete={handleDelete}
                isAdmin={false}
                canEdit={false}
              />
            ))}
          </div>
          </section>
        </>
      )}
      {actionMessage && (
        <div className="notice notice-info">{actionMessage}</div>
      )}
      <section className="stats-grid">
        {[
          { label: "Total Tasks", value: stats.total },
          { label: "Completed", value: stats.completed },
          { label: "Pending", value: stats.pending },
          { label: "Blocked", value: stats.blocked },
        ].map((stat) => (
          <div key={stat.label} className="stat-card">
            <p className="label">{stat.label}</p>
            <p className="stat-value">{stat.value}</p>
          </div>
        ))}
      </section>

      <section className="toolbar">
        <div className="row row-wrap gap-sm">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`chip ${
                activeFilter === filter ? "chip-active" : ""
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
        {user?.role === "Admin" && (
          <button
            onClick={() => setShowPendingOnly((prev) => !prev)}
            className={`chip ${
              showPendingOnly ? "chip-active" : ""
            }`}
          >
            {showPendingOnly ? "Showing Pending" : "Show Pending Only"}
          </button>
        )}
        {user?.role === "Admin" && (
          <div className="row row-wrap gap-sm">
            <input
              list="user-list"
              value={userQuery}
              onChange={(e) => {
                const value = e.target.value;
                setUserQuery(value);
                if (!value) {
                  setSelectedUserId("");
                  return;
                }
                const match = users.find(
                  (u) =>
                    u.name.toLowerCase() === value.toLowerCase() ||
                    u.email.toLowerCase() === value.toLowerCase()
                );
                setSelectedUserId(match?._id || "");
              }}
              placeholder="Search user..."
              className="input input-pill"
            />
            <datalist id="user-list">
              {users.map((u) => (
                <option key={u._id} value={u.name} />
              ))}
              {users.map((u) => (
                <option key={`${u._id}-email`} value={u.email} />
              ))}
            </datalist>
            {userQuery && (
              <button
                onClick={() => {
                  setUserQuery("");
                  setSelectedUserId("");
                }}
                className="btn btn-outline"
              >
                Clear
              </button>
            )}
          </div>
        )}
        {user?.role === "Admin" && (
          <Link to="/tasks/new" className="btn btn-warning">
            Create Task
          </Link>
        )}
      </section>

      <section className="stack-lg">
        {loading && <p className="text-small text-muted">Loading tasks...</p>}
        {!loading && visibleTasks.length === 0 && (
          <p className="text-small text-muted">No tasks yet.</p>
        )}
        {!loading && visibleTasks.length > 0 && user?.role === "Admin" && (
          <div className="stack-lg">
            {Object.entries(
              visibleTasks.reduce((acc, task) => {
                const key = task.assignedTo?._id || "unassigned";
                const label = task.assignedTo
                  ? `${task.assignedTo.name}`
                  : "Unassigned";
                if (!acc[key]) acc[key] = { label, tasks: [] };
                acc[key].tasks.push(task);
                return acc;
              }, {})
            ).map(([key, group]) => (
              <div key={key} className="stack-md">
                <div className="row row-between">
                  <h2 className="section-title">{group.label}</h2>
                  <span className="text-tiny text-muted">
                    {group.tasks.length} tasks
                  </span>
                </div>
                <div className="stack-md">
                  {group.tasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onComplete={handleComplete}
                      onRequestComplete={handleRequestComplete}
                      onRejectComplete={handleRejectComplete}
                      onDelete={handleDelete}
                      isAdmin
                      canEdit
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        {!loading && visibleTasks.length > 0 && user?.role !== "Admin" && (
          <div className="stack-md">
            {visibleTasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onComplete={handleComplete}
                onRequestComplete={handleRequestComplete}
                onRejectComplete={handleRejectComplete}
                onDelete={handleDelete}
                isAdmin={user?.role === "Admin"}
                canEdit={user?.role === "Admin"}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
