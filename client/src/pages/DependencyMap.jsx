import { useEffect, useState } from "react";
import { fetchTasks } from "../services/taskService.js";
import useAuth from "../hooks/useAuth.js";

const DependencyMap = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";

  const statusStyles = {
    Pending: "status status-pending",
    "In Progress": "status status-progress",
    Completed: "status status-completed",
    Blocked: "status status-blocked",
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await fetchTasks();
        setTasks(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const buildTrees = (userTasks) => {
    const map = new Map();
    userTasks.forEach((task) => {
      map.set(task._id, { ...task, children: [] });
    });
    userTasks.forEach((task) => {
      task.dependencies?.forEach((dep) => {
        const parent = map.get(dep._id || dep);
        const child = map.get(task._id);
        if (parent && child) {
          parent.children.push(child);
        }
      });
    });
    const roots = [];
    map.forEach((task) => {
      const hasParent =
        task.dependencies?.some((dep) => map.has(dep._id || dep)) || false;
      if (!hasParent) roots.push(task);
    });
    return roots;
  };

  const renderTree = (node, depth = 0) => (
    <div key={node._id} className="stack-sm">
      <div className="dep-node" style={{ marginLeft: depth * 16 }}>
        <div className="row row-wrap row-between gap-sm">
          <p className="text-strong">{node.title}</p>
          <span className={statusStyles[node.effectiveStatus || node.status]}>
            {node.effectiveStatus || node.status}
          </span>
        </div>
        <p className="text-tiny text-muted">
          Depends on:{" "}
          {node.dependencies?.length
            ? node.dependencies.map((dep) => dep.title).join(", ")
            : "None"}
        </p>
      </div>
      {node.children?.length > 0 && (
        <div className="dep-children stack-sm">
          {node.children.map((child) => renderTree(child, depth + 1))}
        </div>
      )}
    </div>
  );

  const normalizedSearch = search.trim().toLowerCase();
  const filteredTasks = normalizedSearch
    ? tasks.filter((task) => {
        if (isAdmin) {
          const name = task.assignedTo?.name || "";
          const email = task.assignedTo?.email || "";
          return (
            name.toLowerCase().includes(normalizedSearch) ||
            email.toLowerCase().includes(normalizedSearch)
          );
        }
        return (task.title || "").toLowerCase().includes(normalizedSearch);
      })
    : tasks;

  return (
    <div className="page">
      <section className="section">
        <h1 className="section-title">Dependency Map</h1>
        <p className="subtitle text-small">
          Visual list of parent-child dependencies across tasks.
        </p>
      </section>

      <section className="section stack-md">
        <div className="row row-wrap gap-sm toolbar">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isAdmin ? "Search user..." : "Search task..."}
            className="input input-pill"
          />
          {search && (
            <button onClick={() => setSearch("")} className="btn btn-outline">
              Clear
            </button>
          )}
        </div>
        {loading && <p className="text-small text-muted">Loading dependencies...</p>}
        {!loading && tasks.length === 0 && (
          <p className="text-small text-muted">No tasks yet.</p>
        )}
        {!loading && filteredTasks.length > 0 && (
          <div className={isAdmin ? "dep-grid" : "stack-lg"}>
            {Object.entries(
              filteredTasks.reduce((acc, task) => {
                const key = task.assignedTo?._id || "unassigned";
                const label = task.assignedTo
                  ? `${task.assignedTo.name}`
                  : "Unassigned";
                if (!acc[key]) acc[key] = { label, tasks: [] };
                acc[key].tasks.push(task);
                return acc;
              }, {})
            ).map(([key, group]) => {
              const roots = buildTrees(group.tasks);
              return (
                <div key={key} className={isAdmin ? "dep-card" : "stack-sm"}>
                  {isAdmin && (
                    <div className="row row-between">
                      <div className="text-small text-strong">{group.label}</div>
                      <div className="text-tiny text-muted">
                        {group.tasks.length} tasks
                      </div>
                    </div>
                  )}
                  {roots.length === 0 && (
                    <p className="text-tiny text-muted">
                      No root tasks found.
                    </p>
                  )}
                  {roots.map((node) => renderTree(node))}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default DependencyMap;
