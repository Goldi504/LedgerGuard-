import {
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

const AuthLayout = ({ children }) => {
  const features = [
    "Multi-tenant billing management",
    "Duplicate payment protection",
    "Transparent financial audit trail",
  ];

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      {/* Left branding section */}

      <section className="hidden lg:flex relative overflow-hidden flex-col justify-between p-12 xl:p-16 bg-linear-to-br from-slate-950 via-slate-900 to-indigo-900 text-white">
        <div className="absolute -right-40 -bottom-40 w-[500px] h-[500px] bg-indigo-500/10 rounded-full" />

        <div className="absolute -right-20 -bottom-20 w-[350px] h-[350px] border border-indigo-400/10 rounded-full" />

        <div className="relative flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-600">
            <ShieldCheck size={30} />
          </div>

          <h1 className="text-2xl font-bold tracking-tight">
            LedgerGuard
          </h1>
        </div>

        <div className="relative max-w-lg">
          <p className="text-indigo-300 text-xs tracking-[0.2em] font-semibold mb-5">
            THE SMARTER WAY TO BILL
          </p>

          <h2 className="text-4xl xl:text-6xl font-bold leading-tight tracking-tight">
            Clarity in every transaction.
          </h2>

          <p className="mt-6 text-slate-300 leading-relaxed text-lg">
            One secure workspace to manage invoices,
            record payments and track your financial activity.
          </p>

          <div className="space-y-5 mt-10">
            {features.map((feature) => (
              <div
                key={feature}
                className="flex items-center gap-3 text-sm text-slate-200"
              >
                <CheckCircle2
                  size={20}
                  className="text-indigo-400"
                />

                {feature}
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-sm text-slate-400">
          © {new Date().getFullYear()} LedgerGuard
        </p>
      </section>

      {/* Right form section */}

      <section className="flex flex-col items-center justify-center px-6 py-12 sm:px-12">
        <div className="flex items-center gap-3 mb-10 lg:hidden">
          <ShieldCheck
            size={30}
            className="text-indigo-600"
          />

          <span className="text-xl font-bold">
            LedgerGuard
          </span>
        </div>

        <div className="w-full max-w-md">
          {children}
        </div>
      </section>
    </div>
  );
};

export default AuthLayout;