const DependencyList = ({ dependencies }) => {
  if (!dependencies || dependencies.length === 0) {
    return <p className="text-tiny text-muted">No dependencies</p>;
  }

  return (
    <ul className="stack-sm text-tiny text-muted">
      {dependencies.map((dep) => (
        <li key={dep._id} className="row row-between">
          <span>{dep.title}</span>
          <span
            className={`status ${
              dep.status === "Completed" ? "status-completed" : "status-warning"
            }`}
          >
            {dep.status}
          </span>
        </li>
      ))}
    </ul>
  );
};

export default DependencyList;
