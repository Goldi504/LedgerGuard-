const StatusBadge = ({ status }) => {
  const value = String(
    status || "unknown"
  ).toLowerCase();

  const colors = {

    // Invoice statuses

    paid: "bg-emerald-50 text-emerald-700",

    pending: "bg-amber-50 text-amber-700",

    overdue: "bg-red-50 text-red-700",

    draft: "bg-slate-100 text-slate-600",

    cancelled: "bg-rose-50 text-rose-700",

    // Transaction statuses

    completed: "bg-emerald-50 text-emerald-700",

    success: "bg-emerald-50 text-emerald-700",

    failed: "bg-red-50 text-red-700",

    reversed: "bg-orange-50 text-orange-700",

    // Customer statuses

    active: "bg-emerald-50 text-emerald-700",

    inactive: "bg-slate-100 text-slate-600",

    // User roles

    admin: "bg-indigo-50 text-indigo-700",

    member: "bg-blue-50 text-blue-700",
  };

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        rounded-full px-2.5 py-1
        text-xs font-semibold capitalize

        ${
          colors[value] ||
          "bg-slate-100 text-slate-600"
        }
      `}
    >

      <span className="w-1.5 h-1.5 rounded-full bg-current" />

      {value.replaceAll("_", " ")}

    </span>
  );
};

export default StatusBadge;