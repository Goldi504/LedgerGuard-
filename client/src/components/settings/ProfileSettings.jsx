
import { useState } from "react";

import {
  UserRound,
  Save,
  ShieldCheck,
} from "lucide-react";

import toast from "react-hot-toast";

import { settingsAPI } from "../../services/api";

import Input from "../common/Input";
import Button from "../common/Button";
import SettingsSection from "./SettingsSection";

const ProfileSettings = ({
  profile,
  onUpdate,
}) => {
  const [loading, setLoading] =
    useState(false);

  const [form, setForm] = useState({
    name: profile.name || "",
    phone: profile.phone || "",
    jobTitle: profile.jobTitle || "",
    avatarUrl: profile.avatarUrl || "",
  });

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,

      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const { data } =
        await settingsAPI.updateProfile(form);

      onUpdate(data.profile);

      toast.success(data.message);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SettingsSection
      title="Personal information"
      description="Manage your personal details and account profile."
    >

      {/* PROFILE AVATAR */}

      <div className="
        flex items-center gap-5
        border-b border-slate-100 pb-6 mb-6
      ">

        {profile.avatarUrl ? (

          <img
            src={profile.avatarUrl}
            alt="Profile"
            referrerPolicy="no-referrer"
            className="w-20 h-20 rounded-2xl object-cover"
          />

        ) : (

          <div className="
            w-20 h-20 rounded-2xl
            bg-indigo-50 text-indigo-600
            flex items-center justify-center
          ">
            <UserRound size={35} />
          </div>

        )}

        <div className="min-w-0">

          <h3 className="font-bold text-lg">
            {profile.name}
          </h3>

          <p className="text-sm text-slate-500 capitalize">
            {profile.role === "admin"
              ? "Administrator"
              : "Member"}
          </p>

          {profile.isEmailVerified && (

            <div className="
              flex items-center gap-1.5
              text-xs text-emerald-600 mt-2
            ">
              <ShieldCheck size={15} />

              Email verified
            </div>

          )}

        </div>

      </div>

      {/* PERSONAL DETAILS */}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        <div className="
          grid grid-cols-1 md:grid-cols-2 gap-5
        ">

          <Input
            label="Full name"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <Input
            label="Email address"
            type="email"
            value={profile.email}
            readOnly
          />

          <Input
            label="Phone number"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 00000 00000"
          />

          <Input
            label="Job title"
            name="jobTitle"
            value={form.jobTitle}
            onChange={handleChange}
            placeholder="Billing manager"
          />

        </div>

        <Input
          label="Profile picture URL"
          name="avatarUrl"
          type="url"
          value={form.avatarUrl}
          onChange={handleChange}
          placeholder="https://example.com/profile.jpg"
        />

        <p className="text-xs text-slate-500">
          Your verified email address cannot be
          changed from this form.
        </p>

        <div className="
          flex justify-end
          border-t border-slate-100 pt-5
        ">

          <Button
            type="submit"
            loading={loading}
            disabled={loading}
          >
            <Save size={18} />

            Save changes
          </Button>

        </div>

      </form>

    </SettingsSection>
  );
};

export default ProfileSettings;
