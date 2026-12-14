import { useRef, useState } from "react";

import {
  X,
  UserPlus,
  Send,
  ShieldCheck,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  teamAPI,
} from "../../services/api";

import Input from "../common/Input";
import Button from "../common/Button";

const InviteMember = ({
  onClose,
  onSuccess,
}) => {
  const submitting = useRef(false);

  const [loading, setLoading] =
    useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
  });

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,

      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting.current) return;

    submitting.current = true;

    setLoading(true);

    try {
      const { data } =
        await teamAPI.invite(form);

      if (data.emailSent) {
        toast.success(
          "Invitation sent successfully"
        );
      } else {
        toast.error(
          "Member created. Please resend the invitation."
        );
      }

      onSuccess?.();

      onClose();
    } catch (error) {
      toast.error(error.message);
    } finally {
      submitting.current = false;

      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4">

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-title"
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >

        {/* Modal header */}

        <div className="flex items-center justify-between border-b border-slate-100 p-6">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">

              <UserPlus size={23} />

            </div>

            <div>

              <h2
                id="invite-title"
                className="text-lg font-bold"
              >
                Invite team member
              </h2>

              <p className="text-xs text-slate-500 mt-1">
                Expand your workspace
              </p>

            </div>

          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            aria-label="Close invitation form"
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-100"
          >

            <X size={22} />

          </button>

        </div>

        {/* Form */}

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5"
        >

          <Input
            label="Full name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter employee name"
            minLength={2}
            maxLength={150}
            disabled={loading}
            required
          />

          <Input
            label="Work email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="employee@example.com"
            disabled={loading}
            required
          />

          {/* Default role */}

          <div>

            <label className="block text-sm font-semibold mb-2">
              Workspace role
            </label>

            <div className="border border-slate-200 rounded-xl p-4">

              <h3 className="font-semibold">
                Member
              </h3>

              <p className="text-xs text-slate-500 mt-2">
                Access billing operations according
                to workspace permissions.
              </p>

            </div>

          </div>

          {/* Security information */}

          <div className="flex items-start gap-3 rounded-xl bg-indigo-50 p-4">

            <ShieldCheck
              size={22}
              className="text-indigo-600 shrink-0"
            />

            <p className="text-xs leading-relaxed text-indigo-700">
              An invitation link will be sent to
              the employee. They will create their
              own password. The invitation expires
              after 24 hours.
            </p>

          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">

            <Button
              type="button"
              variant="secondary"
              disabled={loading}
              onClick={onClose}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              loading={loading}
            >

              <Send size={17} />

              Send invitation

            </Button>

          </div>

        </form>

      </section>

    </div>
  );
};

export default InviteMember;