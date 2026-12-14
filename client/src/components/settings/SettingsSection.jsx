const SettingsSection = ({
  title,
  description,
  children,
}) => {
  return (
    <section className="
      bg-white border border-slate-200
      rounded-2xl shadow-sm overflow-hidden
    ">
      <div className="
        px-5 sm:px-7 py-5
        border-b border-slate-100
      ">
        <h2 className="text-lg font-bold text-slate-900">
          {title}
        </h2>

        <p className="text-sm text-slate-500 mt-2">
          {description}
        </p>
      </div>

      <div className="p-5 sm:p-7">
        {children}
      </div>
    </section>
  );
};

export default SettingsSection;