import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fetchTasks, updateTask } from "../services/taskService.js";
import { fetchUsers } from "../services/adminService.js";

const EditTask = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [taskOptions, setTaskOptions] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "Pending",
    dueDate: "",
    dependencies: [],
    assignedTo: "",
  });
  const [labelsText, setLabelsText] = useState("");

  useEffect(() => {
    const load = async () => {
      const { data } = await fetchTasks();
      setTaskOptions(data);
      const task = data.find((t) => t._id === id);
      if (task) {
        setForm({
          title: task.title,
          description: task.description,
          status: task.status,
          dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
          dependencies: task.dependencies?.map((dep) => dep._id) || [],
          assignedTo: task.assignedTo?._id || "",
        });
        setLabelsText((task.labels || []).join(", "));
      }
    };
    load();

    const loadUsers = async () => {
      try {
        const { data } = await fetchUsers();
        setUsers(data);
      } catch (error) {
        console.error(error);
      }
    };
    loadUsers();
  }, [id]);

  useEffect(() => {
    const loadDependencies = async () => {
      if (!form.assignedTo) {
        setTaskOptions([]);
        return;
      }
      const { data } = await fetchTasks({ assignedTo: form.assignedTo });
      setTaskOptions(data);
    };
    loadDependencies();
  }, [form.assignedTo]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDependencies = (e) => {
    const selected = Array.from(e.target.selectedOptions).map(
      (opt) => opt.value
    );
    setForm((prev) => ({ ...prev, dependencies: selected }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateTask(id, {
      ...form,
      labels: labelsText
        .split(",")
        .map((label) => label.trim())
        .filter(Boolean),
      dueDate: form.dueDate ? new Date(form.dueDate) : null,
    });
    navigate("/dashboard");
  };

  return (
    <div className="form-card">
      <h2 className="section-title">Edit Task</h2>
      <form onSubmit={handleSubmit} className="form-grid">
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Task title"
          className="input"
          required
        />
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description"
          className="input"
          rows="4"
        />
        <div className="grid-2">
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="input"
          >
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
          <input
            type="date"
            name="dueDate"
            value={form.dueDate}
            onChange={handleChange}
            className="input"
          />
        </div>
        <div className="stack-sm">
          <label className="form-label">Labels</label>
          <input
            value={labelsText}
            onChange={(e) => setLabelsText(e.target.value)}
            placeholder="e.g. frontend, urgent"
            className="input"
          />
        </div>
        <div className="stack-sm">
          <label className="form-label">Assign To</label>
          <select
            name="assignedTo"
            value={form.assignedTo || ""}
            onChange={handleChange}
            className="input"
            required
          >
            <option value="" disabled>
              Select a user
            </option>
            {users.map((user) => (
              <option key={user._id} value={user._id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
        </div>
        <div className="stack-sm">
          <label className="form-label">Dependencies</label>
          <select
            multiple
            value={form.dependencies}
            onChange={handleDependencies}
            className="input"
          >
            {taskOptions
              .filter((task) => task._id !== id)
              .map((task) => (
                <option key={task._id} value={task._id}>
                  {task.title}
                </option>
              ))}
          </select>
        </div>
        <div className="row gap-sm">
          <button type="submit" className="btn btn-primary">
            Update Task
          </button>
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="btn btn-outline"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditTask;
