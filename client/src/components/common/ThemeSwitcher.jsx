import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Sun,
  Moon,
  Monitor,
  Check,
  ChevronDown,
} from "lucide-react";

import {
  useTheme,
} from "../../context/ThemeContext";

const themes = [
  {
    value: "light",
    label: "Light",
    description: "Use light appearance",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    description: "Use dark appearance",
    icon: Moon,
  },
  {
    value: "system",
    label: "System",
    description: "Follow device settings",
    icon: Monitor,
  },
];

const ThemeSwitcher = () => {
  const {
    theme,
    resolvedTheme,
    changeTheme,
  } = useTheme();

  const [open, setOpen] = useState(false);

  const dropdownRef = useRef(null);

  const triggerRef = useRef(null);

  const ActiveIcon =
    resolvedTheme === "dark"
      ? Moon
      : Sun;

  // Close dropdown when clicking outside

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(
          event.target
        )
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [open]);

  const handleThemeChange = (value) => {
    changeTheme(value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div
      ref={dropdownRef}
      className="relative"
    >
      {/* Theme button */}

      <button
        ref={triggerRef}
        type="button"
        aria-label="Change appearance"
        aria-expanded={open}
        onClick={() =>
          setOpen((previous) => !previous)
        }
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-600 hover:bg-slate-50 transition-colors"
      >
        <ActiveIcon size={19} />

        <span className="hidden sm:block text-sm font-medium capitalize">
          {theme}
        </span>

        <ChevronDown
          size={15}
          className={`transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown */}

      {open && (
        <div className="absolute right-0 top-full mt-3 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-[100]">

          <div className="px-3 py-2">

            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Appearance
            </p>

          </div>

          {themes.map((item) => {
            const Icon = item.icon;

            const selected =
              theme === item.value;

            return (
              <button
                type="button"
                key={item.value}
                aria-pressed={selected}
                onClick={() =>
                  handleThemeChange(item.value)
                }
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${
                  selected
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon size={20} />

                <div className="flex-1">

                  <p className="text-sm font-semibold">
                    {item.label}
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    {item.description}
                  </p>

                </div>

                {selected && (
                  <Check size={17} />
                )}

              </button>
            );
          })}

        </div>
      )}
    </div>
  );
};

export default ThemeSwitcher;