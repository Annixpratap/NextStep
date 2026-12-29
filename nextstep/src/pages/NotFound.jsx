import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="wrap py-24 text-center">
      <h1 className="text-4xl font-bold">This page does not exist</h1>
      <p className="mt-3 text-soft">The link may be old or mistyped.</p>
      <Link to="/" className="btn mt-6">Go to the home page</Link>
    </div>
  );
}
