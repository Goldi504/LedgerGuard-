import { LoaderCircle } from "lucide-react";

const Button = ({
  children,
  type = "button",
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
  ...props
}) => {
  const variants = {
    primary:
      "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm",

    secondary:
      "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50",

    danger:
      "bg-red-600 text-white hover:bg-red-700",

    success:
      "bg-emerald-600 text-white hover:bg-emerald-700",
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center
        gap-2 rounded-xl px-4 py-2.5
        text-sm font-semibold
        transition-all duration-200
        focus-visible:ring-2 focus-visible:ring-indigo-500
        focus-visible:ring-offset-2
        ${variants[variant]}
        ${className}
      `}
      {...props}
    >
      {loading && (
        <LoaderCircle
          size={18}
          className="animate-spin"
        />
      )}

      {children}
    </button>
  );
};

export default Button;