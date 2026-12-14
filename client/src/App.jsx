import { Routes, Route } from "react-router-dom";

import ProtectedRoute from "./routes/ProtectedRoute";
import DashboardLayout from "./components/layout/DashboardLayout";

// Authentication pages

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import VerifyEmail from "./pages/auth/VerifyEmail";

// Invoice pages

import Invoices from "./pages/invoices/Invoices";
import CreateInvoice from "./pages/invoices/CreateInvoice";
import InvoiceDetails from "./pages/invoices/InvoiceDetails";

// Dashboard pages

import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Transactions from "./pages/Transactions";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import Reports from "./pages/Reports";
import Team from "./pages/Team";
import ForgotPassword from "./pages/auth/ForgotPassword";

import ResetPassword from "./pages/auth/ResetPassword";

import AcceptInvitation from "./pages/auth/AcceptInvitation";
import { Toaster } from "react-hot-toast";

import {
  useTheme,
} from "./context/ThemeContext";

const App = () => {
  const { isDark } = useTheme();
  return (
<>
<Toaster
        position="top-right"
        reverseOrder={false}
        gutter={12}
        toastOptions={{
          duration: 4000,

          style: {
            background: isDark
              ? "#1e293b"
              : "#ffffff",

            color: isDark
              ? "#f8fafc"
              : "#0f172a",

            border: isDark
              ? "1px solid #334155"
              : "1px solid #e2e8f0",

            borderRadius: "12px",

            padding: "14px",

            fontSize: "14px",

            maxWidth: "380px",

            boxShadow: isDark
              ? "0 10px 30px rgba(0,0,0,0.3)"
              : "0 10px 30px rgba(15,23,42,0.08)",
          },

          // Success notifications

          success: {
            duration: 3500,

            iconTheme: {
              primary: "#10b981",
              secondary: "#ffffff",
            },
          },

          // Error notifications

          error: {
            duration: 5000,

            iconTheme: {
              primary: "#ef4444",
              secondary: "#ffffff",
            },
          },

          // Loading notifications

          loading: {
            iconTheme: {
              primary: isDark
                ? "#818cf8"
                : "#4f46e5",

              secondary: isDark
                ? "#334155"
                : "#e0e7ff",
            },
          },
        }}
      />


    
    <Routes>
      {/* Public routes */}

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route path="/verify" element={<VerifyEmail />} />
      <Route
  path="/accept-invitation"
  element={<AcceptInvitation />}
/>

<Route
  path="/forgot-password"
  element={<ForgotPassword />}
/>

<Route
  path="/reset-password"
  element={<ResetPassword />}
/>

      {/* Protected routes */}

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />

          <Route path="/invoices" element={<Invoices />} />

          <Route path="/invoices/new" element={<CreateInvoice />} />

          <Route path="/invoices/:id" element={<InvoiceDetails />} />

          <Route path="/customers" element={<Customers />} />

          <Route path="/ledger" element={<Transactions />} />

          <Route path="/reports" element={<Reports />} />
          <Route path="/team" element={<Team />} />

          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      {/* Invalid URLs */}

      <Route path="*" element={<NotFound />} />

      <Route path="/ledger" element={<Transactions />} />
    </Routes>
    </>
  );
};

export default App;
