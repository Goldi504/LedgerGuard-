
import { useState } from "react";

import {
  Building2,
  Save,
  Copy,
} from "lucide-react";

import toast from "react-hot-toast";

import { settingsAPI } from "../../services/api";

import Input from "../common/Input";
import Button from "../common/Button";
import SettingsSection from "./SettingsSection";

const OrganizationSettings = ({
  organization,
  isAdmin,
  onUpdate,
}) => {
  const [loading, setLoading] =
    useState(false);

  const fields = [
    ["name", "Organization name"],
    ["phone", "Business phone"],
    ["website", "Website"],
    ["gstNumber", "GST number"],
    ["city", "City"],
    ["state", "State"],
    ["country", "Country"],
    ["postalCode", "Postal code"],
  ];

  const [form, setForm] = useState({
    name: organization.name || "",
    phone: organization.phone || "",
    website: organization.website || "",
    gstNumber: organization.gstNumber || "",
    city: organization.city || "",
    state: organization.state || "",
    country: organization.country || "",
    postalCode: organization.postalCode || "",
    address: organization.address || "",
    logoUrl: organization.logoUrl || "",
  });

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,

      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAdmin || loading) return;

    setLoading(true);

    try {
      const { data } =
        await settingsAPI.updateOrganization(form);

      onUpdate(data.organization);

      toast.success(data.message);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(
        organization.id
      );

      toast.success("Organization ID copied");
    } catch {
      toast.error("Unable to copy ID");
    }
  };

  return (
    <SettingsSection
      title="Organization information"
      description="Manage your company details and business identity."
    >

      <div className="
        flex items-center gap-4
        pb-6 border-b border-slate-100 mb-6
      ">

        {organization.logoUrl ? (

          <img
            src={organization.logoUrl}
            alt="Company logo"
            referrerPolicy="no-referrer"
            className="w-20 h-20 object-contain rounded-xl"
          />

        ) : (

          <div className="
            w-20 h-20 rounded-2xl
            bg-indigo-50 text-indigo-600
            flex items-center justify-center
          ">

            <Building2 size={36} />

          </div>

        )}

        <div>

          <h3 className="font-bold text-xl">
            {organization.name}
          </h3>

          <p className="text-sm text-slate-500">
            {organization.email}
          </p>

        </div>

      </div>

      <div className="
        bg-slate-50 border border-slate-200
        rounded-xl p-4 mb-6
      ">

        <p className="text-xs text-slate-500">
          Organization ID
        </p>

        <div className="
          flex items-center
          justify-between gap-3 mt-2
        ">

          <span className="font-mono text-sm break-all">
            {organization.id}
          </span>

          <button
            type="button"
            aria-label="Copy organization ID"
            onClick={copyId}
            className="p-2 bg-white rounded-lg border"
          >
            <Copy size={17} />
          </button>

        </div>

      </div>

      {!isAdmin && (

        <p className="text-sm text-amber-600 mb-5">
          Only administrators can edit
          organization information.
        </p>

      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        <div className="
          grid grid-cols-1 md:grid-cols-2 gap-5
        ">

          {fields.map(([name, label]) => (

            <Input
              key={name}
              name={name}
              label={label}
              value={form[name]}
              onChange={handleChange}
              readOnly={!isAdmin}
              required={name === "name"}
            />

          ))}

        </div>

        <div>

          <label
            htmlFor="business-address"
            className="block text-sm font-medium mb-2"
          >
            Business address
          </label>

          <textarea
            id="business-address"
            name="address"
            value={form.address}
            onChange={handleChange}
            readOnly={!isAdmin}
            rows={4}
            maxLength={500}
            className="
              w-full border border-slate-200
              rounded-xl p-3 text-sm
            "
          />

        </div>

        <Input
          label="Company logo URL"
          name="logoUrl"
          type="url"
          value={form.logoUrl}
          onChange={handleChange}
          readOnly={!isAdmin}
          placeholder="https://example.com/logo.png"
        />

        {isAdmin && (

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

              Save organization

            </Button>

          </div>

        )}

      </form>

    </SettingsSection>
  );
};

export default OrganizationSettings;
