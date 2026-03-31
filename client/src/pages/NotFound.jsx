import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="notfound">
      <h1 className="section-title notfound-title">404</h1>
      <p className="text-muted">We couldn't find that page.</p>
      <Link to="/dashboard" className="btn btn-primary">
        Back to Dashboard
      </Link>
    </div>
  );
};

export default NotFound;
