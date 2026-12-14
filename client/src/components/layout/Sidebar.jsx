
import { NavLink } from "react-router-dom";

import {
  ShieldCheck,
  LayoutDashboard,
  FileText,
  Users,
  ArrowLeftRight,
  Settings,
  ChartColumn,
  UsersRound,
  X,
  LockKeyhole,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

// ============================================
// NAVIGATION MENU
// ============================================

const menuItems = [
  {
    label: "Overview",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Invoices",
    path: "/invoices",
    icon: FileText,
  },
  {
    label: "Customers",
    path: "/customers",
    icon: Users,
  },
  {
    label: "Transactions",
    path: "/ledger",
    icon: ArrowLeftRight,
  },
  {
    label: "Reports",
    path: "/reports",
    icon: ChartColumn,
    adminOnly: true,
  },
  {
    label: "Team",
    path: "/team",
    icon: UsersRound,
    adminOnly: true,
  },
  {
    label: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

// ============================================
// SIDEBAR COMPONENT
// ============================================

const Sidebar = ({ open, onClose }) => {

  // Get currently logged-in user

  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  // Filter menu according to user role

  const visibleNavigation = menuItems.filter(
    (item) => !item.adminOnly || isAdmin
  );

  return (
    <>
      {/* ====================================
          MOBILE OVERLAY
      ==================================== */}

      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/50 z-40 lg:hidden print:hidden"
        />
      )}

      {/* ====================================
          SIDEBAR CONTAINER
      ==================================== */}

      <aside
        className={`
          fixed top-0 left-0 z-50
          h-dvh w-64 bg-slate-900
          text-white flex flex-col
          transition-transform duration-300
          lg:translate-x-0 print:hidden
          ${
            open
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >

        {/* ==================================
            BRAND LOGO
        ================================== */}

        <div className="flex items-center justify-between px-5 py-7">

          <div className="flex items-center gap-3">

            <div className="bg-indigo-600 p-2.5 rounded-xl">

              <ShieldCheck size={25} />

            </div>

            <div>

              <h1 className="font-bold text-lg tracking-tight">
                LedgerGuard
              </h1>

              <p className="text-xs text-slate-400">
                Billing workspace
              </p>

            </div>

          </div>

          {/* Mobile close button */}

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-white transition-colors"
          >

            <X size={22} />

          </button>

        </div>

        {/* ==================================
            WORKSPACE HEADING
        ================================== */}

        <div className="px-5 mt-5 mb-3">

          <p className="text-[10px] tracking-[0.2em] font-semibold text-slate-500">
            WORKSPACE
          </p>

        </div>

        {/* ==================================
            ROLE-BASED NAVIGATION
        ================================== */}

        <nav
          aria-label="Workspace navigation"
          className="flex-1 min-h-0 overflow-y-auto px-3 space-y-1.5"
        >

          {visibleNavigation.map((item) => (

            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              onClick={onClose}
              className={({ isActive }) => `
                flex items-center gap-3
                px-4 py-3 rounded-xl
                text-sm font-medium
                transition-colors duration-200
                ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-950/30"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }
              `}
            >

              <item.icon
                size={20}
                className="shrink-0"
              />

              <span>{item.label}</span>

            </NavLink>

          ))}

        </nav>

        {/* ==================================
            SECURITY INFORMATION
        ================================== */}

        <div className="m-4 shrink-0 rounded-2xl bg-slate-800 border border-slate-700 p-4">

          <LockKeyhole
            size={20}
            className="text-indigo-400 mb-3"
          />

          <h3 className="text-sm font-semibold">
            Secure workspace
          </h3>

          <p className="text-xs text-slate-400 leading-relaxed mt-2">
            Tenant-based access and financial
            audit tracking.
          </p>

          {/* Current user role */}

          {user && (

            <div className="flex items-center gap-2 border-t border-slate-700 mt-4 pt-3">

              <ShieldCheck
                size={15}
                className="text-indigo-400"
              />

              <span className="text-xs text-slate-300 font-medium">

                {isAdmin
                  ? "Administrator access"
                  : "Member access"}

              </span>

            </div>

          )}

        </div>

        {/* ==================================
            SIDEBAR FOOTER
        ================================== */}

        <div className="px-6 pb-5 shrink-0 text-xs text-slate-500">

          LedgerGuard · v1.0

        </div>

      </aside>
    </>
  );
};

export default Sidebar;
