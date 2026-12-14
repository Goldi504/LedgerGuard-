import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Building2,
  UserRound,
  Mail,
  LockKeyhole,
  CheckCircle2,
  Copy,
} from "lucide-react";

import toast from "react-hot-toast";

import { onboardingAPI } from "../../services/api";

import AuthLayout from "../../components/layout/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

const Register = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const [form, setForm] = useState({
    organizationName: "",
    adminName: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const { data } =
        await onboardingAPI.register(form);

      const tenantId = data.data.tenant.id;

      localStorage.setItem(
        "lg_last_tenant",
        tenantId
      );

      setResult(data.data);

      toast.success("Organization registered");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const copyTenantId = async () => {
    try {
      await navigator.clipboard.writeText(
        result.tenant.id
      );

      toast.success("Tenant ID copied");
    } catch {
      toast.error("Please copy the ID manually");
    }
  };

  return (
    <AuthLayout>
      {result ? (
        <div className="space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center">
            <CheckCircle2
              size={36}
              className="text-emerald-600"
            />
          </div>

          <h1 className="text-3xl font-bold">
            Workspace created!
          </h1>

          <p className="text-sm text-slate-500 leading-relaxed">
            Save your organization ID and verify your
            administrator email before signing in.
          </p>

          <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
            <p className="text-xs font-semibold text-indigo-700 mb-3">
              YOUR ORGANIZATION ID
            </p>

            <p className="font-mono text-sm break-all">
              {result.tenant.id}
            </p>

            <Button
              variant="secondary"
              onClick={copyTenantId}
              className="mt-4"
            >
              <Copy size={15} />
              Copy ID
            </Button>
          </div>

          {!result.emailSent && (
            <p className="text-sm text-amber-700">
              Verification email delivery failed.
              Check your backend development logs or
              request a new verification email.
            </p>
          )}

          <Link
            to="/login"
            className="block text-center rounded-xl bg-indigo-600 text-white font-semibold py-3"
          >
            Continue to login
          </Link>
        </div>
      ) : (
        <>
          <h1 className="text-3xl font-bold tracking-tight">
            Create your workspace
          </h1>

          <p className="text-sm text-slate-500 mt-3 mb-8">
            Register your organization and administrator.
          </p>

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <Input
              label="Organization name"
              name="organizationName"
              icon={Building2}
              placeholder="Your company name"
              value={form.organizationName}
              onChange={handleChange}
              minLength={2}
              required
            />

            <Input
              label="Administrator name"
              name="adminName"
              icon={UserRound}
              placeholder="Your full name"
              value={form.adminName}
              onChange={handleChange}
              minLength={2}
              required
            />

            <Input
              label="Work email"
              name="email"
              type="email"
              icon={Mail}
              placeholder="name@company.com"
              value={form.email}
              onChange={handleChange}
              required
            />

            <Input
              label="Password"
              name="password"
              type="password"
              icon={LockKeyhole}
              placeholder="Minimum 8 characters"
              value={form.password}
              onChange={handleChange}
              minLength={8}
              autoComplete="new-password"
              required
            />

            <Button
              type="submit"
              loading={loading}
              className="w-full py-3"
            >
              Create organization
            </Button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-7">
            Already registered?{" "}
            <Link
              to="/login"
              className="text-indigo-600 font-semibold"
            >
              Sign in
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
};

export default Register;