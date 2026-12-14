import { useState } from "react";

import {
  Menu,
  ChevronDown,
  LogOut,
  UserRound,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";

import ThemeSwitcher from "../common/ThemeSwitcher";

// ==========================================
// NAVBAR COMPONENT
// ==========================================

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const [dropdown, setDropdown] = useState(false);

  // ========================================
  // HANDLE LOGOUT
  // ========================================

  const handleLogout = async () => {
    try {
      await logout();

      toast.success("Logged out successfully");
    } catch {
      toast.error(
        "Server logout failed. Check your session."
      );
    } finally {
      setDropdown(false);

      navigate("/login", { replace: true });
    }
  };

  // ========================================
  // NAVBAR USER INTERFACE
  // ========================================

  return (
    <header
      className="
        sticky top-0 z-30
        h-18
        bg-white/95
        backdrop-blur
        border-b border-slate-200
        flex items-center justify-between
        gap-3
        px-4 sm:px-8
        dark:bg-slate-800/95
        dark:border-slate-700
      "
    >

      {/* ==================================
          LEFT SECTION
      ================================== */}

      <div className="flex items-center gap-3 sm:gap-4 min-w-0">

        {/* Mobile sidebar menu */}

        <button
          type="button"
          aria-label="Open menu"
          onClick={onMenuClick}
          className="
            lg:hidden
            shrink-0
            p-2
            rounded-lg
            hover:bg-slate-100
            transition-colors
          "
        >
          <Menu size={24} />
        </button>

        {/* Workspace heading */}

        <div className="min-w-0">

          <h2 className="font-semibold text-sm text-slate-800 truncate">
            Billing workspace
          </h2>

          <p className="hidden sm:block text-xs text-slate-400 mt-0.5">
            Manage your financial operations
          </p>

        </div>

      </div>

      {/* ==================================
          RIGHT SECTION
      ================================== */}

      <div className="ml-auto flex shrink-0 items-center justify-end gap-2 sm:gap-4">

        {/* Theme dropdown - FIRST */}

        <ThemeSwitcher />

        {/* Account dropdown - SECOND */}

        <div className="relative">

          {/* Account button */}

          <button
            type="button"
            aria-label="Open account menu"
            aria-expanded={dropdown}
            onClick={() =>
              setDropdown((previous) => !previous)
            }
            className="
              flex items-center
              gap-2 sm:gap-3
              rounded-xl
              p-1.5 sm:p-2
              hover:bg-slate-50
              transition-colors
              duration-200
            "
          >

            {/* User avatar */}

            <div
              className="
                h-9 w-9 sm:h-10 sm:w-10
                shrink-0
                bg-indigo-100
                rounded-full
                flex items-center justify-center
                font-bold
                text-indigo-700
              "
            >
              {user?.name?.charAt(0).toUpperCase() ||
                "U"}
            </div>

            {/* User name and role */}

            <div className="hidden sm:block text-left">

              <p className="text-sm font-semibold">
                {user?.name}
              </p>

              <p className="text-xs text-slate-500 capitalize">
                {user?.role}
              </p>

            </div>

            {/* Dropdown arrow */}

            <ChevronDown
              size={16}
              className={`text-slate-400 transition-transform duration-200 ${
                dropdown ? "rotate-180" : ""
              }`}
            />

          </button>

          {/* ==================================
              ACCOUNT DROPDOWN MENU
          ================================== */}

          {dropdown && (

            <div
              className="
                absolute right-0
                top-full mt-2
                w-56
                bg-white
                border border-slate-200
                rounded-xl
                shadow-xl
                p-2
                z-50
              "
            >

              {/* Account information */}

              <div className="px-3 py-3 border-b border-slate-100 mb-2">

                <p className="text-sm font-semibold truncate">
                  {user?.name}
                </p>

                <p className="text-xs text-slate-500 truncate mt-1">
                  {user?.email}
                </p>

                <p className="text-xs text-indigo-600 capitalize mt-1">
                  {user?.role}
                </p>

              </div>

              {/* Account settings */}

              <Link
                to="/settings"
                onClick={() => setDropdown(false)}
                className="
                  flex items-center gap-3
                  px-3 py-2.5
                  text-sm
                  rounded-lg
                  hover:bg-slate-50
                  transition-colors
                "
              >

                <UserRound size={17} />

                Account settings

              </Link>

              {/* Logout button */}

              <button
                type="button"
                onClick={handleLogout}
                className="
                  flex items-center gap-3
                  w-full
                  px-3 py-2.5
                  text-sm
                  rounded-lg
                  text-red-600
                  hover:bg-red-50
                  transition-colors
                "
              >

                <LogOut size={17} />

                Logout

              </button>

            </div>

          )}

        </div>

      </div>

    </header>
  );
};

export default Navbar;