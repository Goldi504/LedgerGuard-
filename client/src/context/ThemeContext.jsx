import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const ThemeContext = createContext(null);

const STORAGE_KEY = "ledgerguard-theme";

const VALID_THEMES = [
  "light",
  "dark",
  "system",
];

// Get system theme

const getSystemTheme = () => {
  return window.matchMedia(
    "(prefers-color-scheme: dark)"
  ).matches
    ? "dark"
    : "light";
};

// Get previously saved theme

const getSavedTheme = () => {
  try {
    const savedTheme =
      localStorage.getItem(STORAGE_KEY);

    return VALID_THEMES.includes(savedTheme)
      ? savedTheme
      : "system";
  } catch {
    return "system";
  }
};

// Theme provider

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(
    getSavedTheme
  );

  const [systemTheme, setSystemTheme] =
    useState(getSystemTheme);

  const resolvedTheme =
    theme === "system"
      ? systemTheme
      : theme;

  // Listen for system theme changes

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    const handleSystemChange = (event) => {
      setSystemTheme(
        event.matches ? "dark" : "light"
      );
    };

    mediaQuery.addEventListener(
      "change",
      handleSystemChange
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleSystemChange
      );
    };
  }, []);

  // Apply theme to entire application

  useEffect(() => {
    const root = document.documentElement;

    root.classList.toggle(
      "dark",
      resolvedTheme === "dark"
    );

    root.setAttribute(
      "data-theme",
      resolvedTheme
    );

    root.style.colorScheme = resolvedTheme;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        theme
      );
    } catch {
      // Theme continues working if storage is unavailable.
    }
  }, [theme, resolvedTheme]);

  // Change theme preference

  const changeTheme = (newTheme) => {
    if (VALID_THEMES.includes(newTheme)) {
      setTheme(newTheme);
    }
  };

  // Toggle between light and dark

  const toggleTheme = () => {
    setTheme(
      resolvedTheme === "dark"
        ? "light"
        : "dark"
    );
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        resolvedTheme,
        changeTheme,
        toggleTheme,
        isDark: resolvedTheme === "dark",
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

// Custom theme hook

export const useTheme = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme must be used inside ThemeProvider"
    );
  }

  return context;
};

export default ThemeProvider;