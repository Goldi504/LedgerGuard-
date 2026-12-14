import { LoaderCircle } from "lucide-react";

const Loader = () => {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <LoaderCircle
        size={35}
        className="animate-spin text-indigo-600"
      />

      <p className="text-sm font-medium text-slate-500">
        Loading your workspace...
      </p>
    </div>
  );
};

export default Loader;