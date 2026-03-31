import { Link } from "react-router-dom";
import DependencyList from "./DependencyList.jsx";

const statusStyles = {
  Pending: "status status-pending",
  "In Progress": "status status-progress",
  Completed: "status status-completed",
  Blocked: "status status-blocked",
};

const TaskCard = ({
  task,
  onComplete,
  onRequestComplete,
  onRejectComplete,
  onDelete,
  isAdmin,
  canEdit = true,
}) => {
  const status = task.effectiveStatus || task.status;
  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  const overdue = dueDate && dueDate < new Date() && status !== "Completed";
  const labels = task.labels || [];

  return (
    <div className="task-card">
      <div className="task-header">
        <div>
          <h3 className="section-title task-title">{task.title}</h3>
          <p className="task-desc">{task.description}</p>
          {task.completionRequested && status !== "Completed" && (
            <span className="badge badge-info">Awaiting admin approval</span>
          )}
          <div className="row row-wrap gap-sm task-tags">
            {labels.map((label) => (
              <span key={label} className="badge label-badge">
                {label}
              </span>
            ))}
          </div>
        </div>
        <span className={statusStyles[status]}>{status}</span>
      </div>
      <div className="task-meta">
        <div>
          <p className="label">Dependencies</p>
          <DependencyList dependencies={task.dependencies} />
        </div>
        <div className="task-due">
          <p className="label">Due</p>
          <p className={`text-small ${overdue ? "text-danger" : "text-muted"}`}>
            {dueDate ? dueDate.toLocaleDateString() : "No due date"}
          </p>
          {overdue && <p className="text-tiny text-danger">Overdue reminder</p>}
        </div>
      </div>
      <div className="task-actions">
        {isAdmin ? (
          <>
            <button
              onClick={() => onComplete(task._id)}
              className="btn btn-success"
              disabled={
                status === "Completed" ||
                status === "Blocked" ||
                !task.completionRequested ||
                task.completionReviewStatus !== "pending"
              }
            >
              Approve Completion
            </button>
            <button
              onClick={() => onRejectComplete?.(task._id)}
              className="btn btn-danger"
              disabled={
                !task.completionRequested ||
                task.completionReviewStatus !== "pending"
              }
            >
              Reject
            </button>
          </>
        ) : (
          <button
            onClick={() => onRequestComplete(task._id)}
            className="btn btn-primary"
            disabled={
              status === "Completed" ||
              status === "Blocked" ||
              task.completionRequested
            }
          >
            {task.completionRequested ? "Requested" : "Request Completion"}
          </button>
        )}
        {canEdit && (
          <>
            <Link to={`/tasks/${task._id}/edit`} className="btn btn-outline">
              Edit
            </Link>
            <button
              onClick={() => onDelete(task._id)}
              className="btn btn-danger"
            >
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
