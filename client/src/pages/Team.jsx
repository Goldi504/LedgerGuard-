
import { useEffect, useRef, useState } from "react";

import {
  Users,
  ShieldCheck,
  UserCheck,
  UserMinus,
  UserPlus,
  Search,
  Mail,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Shield,
  Power,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

import { teamAPI } from "../services/api";

import { formatDate } from "../utils/formatters";

import Button from "../components/common/Button";

import Loader from "../components/common/Loader";

import StatCard from "../components/dashboard/StatCard";

import StatusBadge from "../components/common/StatusBadge";

import InviteMember from "../components/team/InviteMember";

const Team = () => {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  const actionLock = useRef(false);

  const [members, setMembers] = useState([]);

  const [statistics, setStatistics] =
    useState({
      total: 0,
      administrators: 0,
      active: 0,
      inactive: 0,
    });

  const [search, setSearch] = useState("");

  const [role, setRole] = useState("");

  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);

  const [totalPages, setTotalPages] =
    useState(1);

  const [loading, setLoading] =
    useState(true);

  const [busyId, setBusyId] =
    useState(null);

  const [error, setError] =
    useState("");

  const [showInvite, setShowInvite] =
    useState(false);

  const [refresh, setRefresh] =
    useState(0);

  // ==========================================
  // FETCH TEAM MEMBERS
  // ==========================================

  useEffect(() => {
    if (!isAdmin) return;

    let active = true;

    setLoading(true);

    setError("");

    const timeout = setTimeout(async () => {
      try {
        const { data } = await teamAPI.getAll({
          search,

          role,

          status,

          page,

          limit: 20,
        });

        if (!active) return;

        setMembers(data.members || []);

        setStatistics(data.statistics);

        const pages = Math.max(
          data.pagination.totalPages,
          1
        );

        setTotalPages(pages);

        if (page > pages) {
          setPage(pages);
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
    }, 300);

    return () => {
      active = false;

      clearTimeout(timeout);
    };
  }, [isAdmin, search, role, status, page, refresh]);

  const reload = () => {
    setRefresh((previous) => previous + 1);
  };

  // ==========================================
  // TEAM MEMBER ACTIONS
  // ==========================================

  const runAction = async (member, action) => {
    if (actionLock.current) return;

    actionLock.current = true;

    setBusyId(member._id);

    try {
      const { data } = await action();

      toast.success(
        data.message || "Action completed"
      );

      reload();
    } catch (error) {
      toast.error(error.message);
    } finally {
      actionLock.current = false;

      setBusyId(null);
    }
  };

  const toggleStatus = (member) => {
    const nextStatus = !member.isActive;

    const confirmed = window.confirm(
      nextStatus
        ? `Activate ${member.name}?`
        : `Disable ${member.name}'s workspace access?`
    );

    if (!confirmed) return;

    runAction(member, () =>
      teamAPI.updateStatus(
        member._id,
        nextStatus
      )
    );
  };

  const resendInvitation = (member) => {
    runAction(member, () =>
      teamAPI.resend(member._id)
    );
  };

  const promote = (member) => {
    const confirmed = window.confirm(
      `Give ${member.name} administrator permissions? This action cannot be reversed from this page.`
    );

    if (!confirmed) return;

    runAction(member, () =>
      teamAPI.promote(member._id)
    );
  };

  // ==========================================
  // ADMIN ACCESS CONTROL
  // ==========================================

  if (!isAdmin) {
    return (
      <section className="rounded-2xl bg-white border border-slate-200 p-10 text-center">

        <ShieldCheck
          size={48}
          className="mx-auto text-indigo-600"
        />

        <h2 className="font-bold text-xl mt-5">
          Administrator access required
        </h2>

        <p className="text-sm text-slate-500 mt-3">
          Only workspace administrators can
          manage team members.
        </p>

      </section>
    );
  }

  const cards = [
    {
      title: "Total members",

      value: statistics.total,

      icon: Users,

      color: "indigo",

      description: "All workspace accounts",
    },

    {
      title: "Administrators",

      value: statistics.administrators,

      icon: ShieldCheck,

      color: "blue",

      description: "Workspace administrators",
    },

    {
      title: "Active users",

      value: statistics.active,

      icon: UserCheck,

      color: "emerald",

      description: "Enabled accounts, including invitations",
    },

    {
      title: "Inactive users",

      value: statistics.inactive,

      icon: UserMinus,

      color: "amber",

      description: "Disabled accounts",
    },
  ];

  // ==========================================
  // USER INTERFACE
  // ==========================================

  return (
    <div className="space-y-7">

      {/* PAGE HEADER */}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold tracking-tight">
            Team management
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Manage your workspace members
            and access permissions.
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          <Button
            variant="secondary"
            onClick={reload}
          >

            <RefreshCw size={18} />

            Refresh

          </Button>

          <Button
            onClick={() => setShowInvite(true)}
          >

            <UserPlus size={19} />

            Invite member

          </Button>

        </div>

      </div>

      {/* TEAM BANNER */}

      <section className="relative overflow-hidden bg-linear-to-r from-slate-950 to-indigo-700 rounded-2xl p-6 sm:p-8 text-white">

        <div className="absolute -right-24 -top-24 w-80 h-80 bg-white/5 rounded-full" />

        <div className="relative flex items-center justify-between gap-5">

          <div>

            <p className="text-xs text-indigo-300 font-semibold tracking-widest">
              WORKSPACE COLLABORATION
            </p>

            <h2 className="text-2xl sm:text-3xl font-bold mt-4">
              Better together.
              Secure by design.
            </h2>

            <p className="max-w-xl text-sm text-indigo-100 mt-4 leading-relaxed">
              Invite your employees, manage
              their responsibilities and control
              access to financial operations.
            </p>

          </div>

          <div className="hidden md:flex w-24 h-24 bg-white/10 rounded-2xl items-center justify-center">

            <Users size={48} />

          </div>

        </div>

      </section>

      {/* FOUR CARDS IN ONE DESKTOP ROW */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {cards.map((card) => (

          <StatCard
            key={card.title}
            {...card}
          />

        ))}

      </div>

      {/* SEARCH AND FILTERS */}

      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">

        <div className="flex flex-col lg:flex-row gap-4">

          <div className="relative flex-1">

            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              aria-label="Search members"
              placeholder="Search by name or email..."
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm"
            />

          </div>

          <select
            value={role}
            aria-label="Filter roles"
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            className="border border-slate-200 rounded-xl px-4 py-3 text-sm bg-white"
          >

            <option value="">All roles</option>

            <option value="admin">
              Administrator
            </option>

            <option value="member">
              Member
            </option>

          </select>

          <select
            value={status}
            aria-label="Filter account status"
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="border border-slate-200 rounded-xl px-4 py-3 text-sm bg-white"
          >

            <option value="">All statuses</option>

            <option value="active">Enabled</option>

            <option value="inactive">Disabled</option>

            <option value="invited">
              Pending invitation
            </option>

          </select>

        </div>

      </section>

      {/* TEAM DIRECTORY */}

      {loading ? (

        <Loader />

      ) : error ? (

        <div className="bg-white border border-red-200 rounded-xl p-6">

          <p className="text-sm text-red-600">
            {error}
          </p>

          <Button
            className="mt-4"
            onClick={reload}
          >
            Try again
          </Button>

        </div>

      ) : (

        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">

          <div className="p-6">

            <h2 className="font-bold text-lg">
              Team directory
            </h2>

            <p className="text-xs text-slate-500 mt-2">
              Manage employee access and permissions
            </p>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm whitespace-nowrap">

              <thead className="bg-slate-50 text-slate-500">

                <tr>

                  {[
                    "Member",
                    "Role",
                    "Status",
                    "Email verification",
                    "Created",
                    "Actions",
                  ].map((heading) => (

                    <th
                      key={heading}
                      className="px-5 py-4 font-medium"
                    >

                      {heading}

                    </th>

                  ))}

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {members.map((member) => {
                  const initials = member.name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((word) => word[0])
                    .join("")
                    .toUpperCase();

                  const isSelf =
                    String(user?.id || user?._id) ===
                    String(member._id);

                  const protectedAccount =
                    member.role === "admin" ||
                    isSelf;

                  const busy =
                    busyId === member._id;

                  return (
                    <tr
                      key={member._id}
                      className="hover:bg-slate-50"
                    >

                      {/* Member information */}

                      <td className="px-5 py-5">

                        <div className="flex items-center gap-3">

                          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center shrink-0">

                            {initials}

                          </div>

                          <div>

                            <p className="font-semibold">

                              {member.name}

                              {isSelf && (
                                <span className="ml-2 text-xs text-indigo-500">
                                  You
                                </span>
                              )}

                            </p>

                            <p className="text-xs text-slate-500 mt-1">
                              {member.email}
                            </p>

                          </div>

                        </div>

                      </td>

                      {/* Role */}

                      <td className="px-5 py-5">

                        <StatusBadge
                          status={member.role}
                        />

                      </td>

                      {/* Status */}

                      <td className="px-5 py-5">

                        <StatusBadge
                          status={
                            member.isActive
                              ? "active"
                              : "inactive"
                          }
                        />

                      </td>

                      {/* Email verification */}

                      <td className="px-5 py-5">

                        {member.isEmailVerified ? (

                          <span className="text-emerald-600 font-medium text-xs">

                            Verified

                          </span>

                        ) : (

                          <span className="text-amber-600 font-medium text-xs">

                            Invitation pending

                          </span>

                        )}

                      </td>

                      <td className="px-5 py-5 text-slate-500">

                        {formatDate(member.createdAt)}

                      </td>

                      {/* Actions */}

                      <td className="px-5 py-5">

                        {protectedAccount ? (

                          <span className="text-xs text-slate-400">
                            Protected account
                          </span>

                        ) : (

                          <div className="flex items-center gap-2">

                            {!member.isEmailVerified &&
                              member.isActive && (

                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() =>
                                    resendInvitation(member)
                                  }
                                  title="Resend invitation"
                                  aria-label="Resend invitation"
                                  className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                                >

                                  <Mail size={17} />

                                </button>

                              )}

                            {member.isEmailVerified &&
                              member.isActive && (

                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => promote(member)}
                                  title="Promote to administrator"
                                  aria-label="Promote to administrator"
                                  className="p-2.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                                >

                                  <Shield size={17} />

                                </button>

                              )}

                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                toggleStatus(member)
                              }
                              title={
                                member.isActive
                                  ? "Disable account"
                                  : "Activate account"
                              }
                              aria-label={
                                member.isActive
                                  ? "Disable account"
                                  : "Activate account"
                              }
                              className={`p-2.5 rounded-lg ${
                                member.isActive
                                  ? "bg-red-50 text-red-600"
                                  : "bg-emerald-50 text-emerald-600"
                              }`}
                            >

                              <Power size={17} />

                            </button>

                          </div>

                        )}

                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </div>

          {/* Empty state */}

          {members.length === 0 && (

            <div className="py-16 text-center">

              <Users
                size={42}
                className="mx-auto text-slate-300"
              />

              <h3 className="font-bold mt-4">
                No members found
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Try changing your search filters.
              </p>

            </div>

          )}

          {/* Pagination */}

          <div className="flex items-center justify-between border-t border-slate-100 p-5">

            <p className="text-sm text-slate-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">

              <Button
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >

                <ChevronLeft size={18} />

              </Button>

              <Button
                variant="secondary"
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >

                <ChevronRight size={18} />

              </Button>

            </div>

          </div>

        </section>

      )}

      {/* INVITE MODAL */}

      {showInvite && (

        <InviteMember
          onClose={() => setShowInvite(false)}
          onSuccess={reload}
        />

      )}

    </div>
  );
};

export default Team;
