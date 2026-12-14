import { useId } from "react";

const Input = ({
  label,
  error,
  icon: Icon,
  className = "",
  ...props
}) => {
  const id = useId();

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-700"
        >
          {label}

          {props.required && (
            <span className="text-red-500 ml-1">*</span>
          )}
        </label>
      )}

      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
        )}

        <input
          id={id}
          className={`
            w-full rounded-xl border
            bg-white px-3.5 py-3
            text-sm text-slate-800
            placeholder:text-slate-400
            focus:border-indigo-500
            focus:ring-4 focus:ring-indigo-500/10
            transition-all duration-200
            ${Icon ? "pl-11" : ""}
            ${error ? "border-red-500" : "border-slate-200"}
            ${className}
          `}
          {...props}
        />
      </div>

      {error && (
        <p className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;