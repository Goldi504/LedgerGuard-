const StatCard = ({
  title,
  value,
  icon: Icon,
  color = "indigo",
  description,
}) => {
  const styles = {
    indigo: {
      background: "bg-indigo-50",
      icon: "text-indigo-600",
      accent: "bg-indigo-500",
    },

    emerald: {
      background: "bg-emerald-50",
      icon: "text-emerald-600",
      accent: "bg-emerald-500",
    },

    amber: {
      background: "bg-amber-50",
      icon: "text-amber-600",
      accent: "bg-amber-500",
    },

    blue: {
      background: "bg-blue-50",
      icon: "text-blue-600",
      accent: "bg-blue-500",
    },

    red: {
      background: "bg-red-50",
      icon: "text-red-600",
      accent: "bg-red-500",
    },
  };

  const style = styles[color] || styles.indigo;

  return (
    <article
      className="relative overflow-hidden min-w-0 h-full
      bg-white border border-slate-200 rounded-2xl
      p-4 xl:p-5 shadow-sm hover:shadow-md
      transition-all duration-300"
    >
      {/* Top accent */}

      <div
        className={`absolute left-0 top-0 h-1 w-full
        ${style.accent}`}
      />

      {/* Icon */}

      <div
        className={`w-11 h-11 rounded-xl flex items-center
        justify-center ${style.background} ${style.icon}`}
      >
        {Icon && <Icon size={22} />}
      </div>

      {/* Card title */}

      <p className="text-sm text-slate-500 font-medium mt-4">
        {title}
      </p>

      {/* Card value */}

      <h3 className="text-xl xl:text-2xl font-extrabold
      text-slate-900 mt-2 break-words tracking-tight">
        {value ?? "—"}
      </h3>

      {/* Description */}

      {description && (
        <p className="text-xs text-slate-400
        leading-relaxed mt-3">
          {description}
        </p>
      )}
    </article>
  );
};

export default StatCard;