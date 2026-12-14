
import { useEffect, useState } from "react";

import {
  Settings as SettingsIcon,
  UserRound,
  ShieldCheck,
  Building2,
  Wallet,
  Bell,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import { settingsAPI } from "../services/api";

import Loader from "../components/common/Loader";
import Button from "../components/common/Button";

import ProfileSettings
  from "../components/settings/ProfileSettings";

import SecuritySettings
  from "../components/settings/SecuritySettings";

import OrganizationSettings
  from "../components/settings/OrganizationSettings";

import BillingSettings
  from "../components/settings/BillingSettings";

import NotificationSettings
  from "../components/settings/NotificationSettings";

// ============================================
// SETTINGS NAVIGATION
// ============================================

const tabs = [
  {
    id: "profile",
    label: "My profile",
    description: "Personal information",
    icon: UserRound,
  },

  {
    id: "security",
    label: "Security",
    description: "Password management",
    icon: ShieldCheck,
  },

  {
    id: "organization",
    label: "Organization",
    description: "Workspace information",
    icon: Building2,
  },

  {
    id: "billing",
    label: "Billing preferences",
    description: "Currency, tax and branding",
    icon: Wallet,
    adminOnly: true,
  },

  {
    id: "notifications",
    label: "Notifications",
    description: "Activity preferences",
    icon: Bell,
  },
];

const Settings = () => {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  const [activeTab, setActiveTab] =
    useState("profile");

  const [settings, setSettings] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [refresh, setRefresh] =
    useState(0);

  // ==========================================
  // FETCH SETTINGS
  // ==========================================

  useEffect(() => {
    let active = true;

    const fetchSettings = async () => {
      setLoading(true);

      setError("");

      try {
        const { data } =
          await settingsAPI.getSettings();

        if (active) {
          setSettings(data.data);
        }
      } catch (error) {
        if (active) {
          setError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchSettings();

    return () => {
      active = false;
    };
  }, [refresh]);

  const reload = () => {
    setRefresh((previous) => previous + 1);
  };

  // ==========================================
  // UPDATE LOCAL SETTINGS
  // ==========================================

  const updateProfile = (profile) => {
    setSettings((previous) => ({
      ...previous,

      profile,
    }));
  };

  const updateOrganization = (organization) => {
    setSettings((previous) => ({
      ...previous,

      organization,
    }));
  };

  const visibleTabs = tabs.filter(
    (tab) => !tab.adminOnly || isAdmin
  );

  // ==========================================
  // RENDER ACTIVE SETTINGS TAB
  // ==========================================

  const renderContent = () => {
    if (!settings) return null;

    switch (activeTab) {
      case "security":

        return <SecuritySettings />;

      case "organization":

        return (
          <OrganizationSettings
            organization={settings.organization}
            isAdmin={isAdmin}
            onUpdate={updateOrganization}
          />
        );

      case "billing":

        return isAdmin ? (
          <BillingSettings
            organization={settings.organization}
            onUpdate={updateOrganization}
          />
        ) : (
          <p className="text-sm text-red-600">
            Administrator access required.
          </p>
        );

      case "notifications":

        return (
          <NotificationSettings
            profile={settings.profile}
            onUpdate={updateProfile}
          />
        );

      case "profile":
      default:

        return (
          <ProfileSettings
            profile={settings.profile}
            onUpdate={updateProfile}
          />
        );
    }
  };

  // ==========================================
  // PAGE CONTENT
  // ==========================================

  return (
    <div className="space-y-7">

      {/* PAGE HEADER */}

      <div className="
        flex flex-col sm:flex-row
        sm:items-center justify-between gap-4
      ">

        <div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Settings
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Manage your account and workspace preferences.
          </p>

        </div>

        <Button
          variant="secondary"
          onClick={reload}
        >

          <RefreshCw size={18} />

          Refresh

        </Button>

      </div>

      {/* SETTINGS BANNER */}

      <section className="
        relative overflow-hidden
        rounded-2xl bg-linear-to-r
        from-slate-950 to-indigo-700
        text-white p-6 sm:p-8
      ">

        <div className="
          absolute -right-20 -top-20
          w-72 h-72 rounded-full bg-white/5
        " />

        <div className="
          relative flex items-center
          justify-between gap-4
        ">

          <div>

            <p className="text-xs font-semibold tracking-widest text-indigo-300">
              WORKSPACE CONFIGURATION
            </p>

            <h2 className="text-2xl sm:text-3xl font-bold mt-3">
              Make LedgerGuard yours.
            </h2>

            <p className="
              text-sm text-indigo-100
              leading-relaxed mt-4 max-w-xl
            ">
              Customize your profile, protect
              your account and configure your
              organization's billing experience.
            </p>

          </div>

          <div className="
            hidden md:flex w-24 h-24
            rounded-2xl bg-white/10
            items-center justify-center
          ">

            <SettingsIcon size={46} />

          </div>

        </div>

      </section>

      {/* SETTINGS CONTENT */}

      {loading ? (

        <Loader />

      ) : error ? (

        <div className="
          bg-white rounded-xl border
          border-red-200 p-8 text-center
        ">

          <p className="text-sm text-red-600">
            {error}
          </p>

          <Button
            onClick={reload}
            className="mt-4"
          >
            Try again
          </Button>

        </div>

      ) : (

        <div className="
          grid grid-cols-1
          xl:grid-cols-[260px_minmax(0,1fr)]
          gap-6 items-start
        ">

          {/* SETTINGS MENU */}

          <aside className="
            bg-white border border-slate-200
            rounded-2xl p-3 shadow-sm
          ">

            <p className="
              text-xs font-semibold
              tracking-wider text-slate-400
              px-3 pt-3 pb-4
            ">
              PREFERENCES
            </p>

            <nav
              aria-label="Settings navigation"
              className="
                grid grid-cols-1
                sm:grid-cols-2 xl:grid-cols-1 gap-2
              "
            >

              {visibleTabs.map((tab) => (

                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-3
                    text-left p-3 rounded-xl
                    transition-colors w-full
                    ${
                      activeTab === tab.id
                        ? "bg-indigo-600 text-white"
                        : "hover:bg-slate-100 text-slate-600"
                    }
                  `}
                >

                  <tab.icon
                    size={20}
                    className="shrink-0"
                  />

                  <div className="flex-1 min-w-0">

                    <p className="font-semibold text-sm">
                      {tab.label}
                    </p>

                    <p className={`
                      text-[11px] mt-1
                      ${
                        activeTab === tab.id
                          ? "text-indigo-200"
                          : "text-slate-400"
                      }
                    `}>

                      {tab.description}

                    </p>

                  </div>

                  <ChevronRight
                    size={16}
                    className="shrink-0"
                  />

                </button>

              ))}

            </nav>

          </aside>

          {/* ACTIVE SETTINGS FORM */}

          <main className="min-w-0">

            {renderContent()}

          </main>

        </div>

      )}

    </div>
  );
};

export default Settings;
