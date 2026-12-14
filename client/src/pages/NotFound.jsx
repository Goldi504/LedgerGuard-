import { Link } from "react-router-dom";
import { ShieldQuestion, ArrowLeft } from "lucide-react";

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
      <div className="text-center max-w-md">
        <div className="mx-auto w-24 h-24 rounded-3xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
          <ShieldQuestion size={48} />
        </div>

        <h1 className="text-7xl font-extrabold text-slate-900 mt-8">
          404
        </h1>

        <h2 className="text-2xl font-bold mt-4">
          Page not found
        </h2>

        <p className="text-slate-500 text-sm leading-relaxed mt-4">
          The page you are looking for does not exist
          or may have been moved.
        </p>

        <Link
          to="/"
          className="inline-flex items-center gap-2 mt-7 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-white text-sm font-semibold px-6 py-3"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFound;