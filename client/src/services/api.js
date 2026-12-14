import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api/v1",

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 20000,
});

// Request interceptor

api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("lg_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => Promise.reject(error)
);

// Response interceptor

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (
      error.response?.status === 401 &&
      sessionStorage.getItem("lg_token")
    ) {
      sessionStorage.removeItem("lg_token");

      window.dispatchEvent(
        new Event("lg-expired")
      );
    }

    return Promise.reject(
      new Error(
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Something went wrong"
      )
    );
  }
);

// Authentication APIs

export const authAPI = {
  login: (data) => api.post("/auth/login", data),

  me: () => api.get("/auth/me"),

  logout: () => api.post("/auth/logout"),

  registerMember: (data) =>
    api.post("/auth/register", data),
};

// Organization APIs

export const onboardingAPI = {
  register: (data) =>
    api.post("/onboarding/register", data),

  verifyEmail: (data) =>
    api.post("/onboarding/verify-email", data),

  resendVerification: (data) =>
    api.post("/onboarding/resend-verification", data),
};

// Dashboard APIs

export const dashboardAPI = {
  getSummary: (params = {}) =>
    api.get("/dashboard/summary", {
      params,
    }),

  getAnalytics: (params = {}) =>
    api.get("/dashboard/analytics", {
      params,
    }),
};

// Invoice APIs

export const invoiceAPI = {
  getAll: (params = {}) =>
    api.get("/invoices", { params }),

  getById: (id) =>
    api.get(`/invoices/${id}`),

  create: (data) =>
    api.post("/invoices", data),

  updateStatus: (id, data) =>
    api.patch(`/invoices/${id}/status`, data),
};

// Payment APIs

export const paymentAPI = {
  create: (data, idempotencyKey) =>
    api.post("/payments", data, {
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
    }),
};

// Ledger APIs

export const ledgerAPI = {
  getAll: (params = {}) =>
    api.get("/ledger", { params }),
};

// Retrieve invoices from all pages

export async function getAllInvoices() {
  let page = 1;
  const invoices = [];

  while (true) {
    const { data } = await invoiceAPI.getAll({
      page,
      limit: 100,
    });

    invoices.push(...data.invoices);

    if (page >= data.pagination.totalPages) {
      return invoices;
    }

    page++;
  }
}

// ============================================
// TRANSACTION APIs
// ============================================

export const transactionAPI = {
  getAll: (params = {}) =>
    api.get("/transactions", {
      params,
    }),

  getById: (id) =>
    api.get(`/transactions/${id}`),

  getSummary: (params = {}) =>
    api.get("/transactions/summary", {
      params,
    }),
};

// ============================================
// CUSTOMER MANAGEMENT API
// ============================================

export const customerAPI = {
  getAll: (params = {}) =>
    api.get("/customers", {
      params,
    }),

  getById: (id) =>
    api.get(`/customers/${id}`),

  create: (data) =>
    api.post("/customers", data),

  update: (id, data) =>
    api.patch(`/customers/${id}`, data),

  updateStatus: (id, status) =>
    api.patch(`/customers/${id}/status`, {
      status,
    }),

  importExisting: () =>
    api.post("/customers/import-existing"),
};

// ============================================
// GET ALL ACTIVE CUSTOMERS
// ============================================

export async function getAllActiveCustomers() {
  let page = 1;
  const customers = [];

  while (true) {
    const { data } = await customerAPI.getAll({
      status: "active",
      page,
      limit: 100,
    });

    customers.push(...(data.customers || []));

    if (page >= data.pagination.totalPages) {
      return customers;
    }

    page++;
  }
}

// ============================================
// FINANCIAL REPORT APIs
// ============================================

export const reportAPI = {
  getFinancialReport: (params = {}) =>
    api.get("/reports/financial", {
      params,
    }),

  getInvoiceReport: (params = {}) =>
    api.get("/reports/invoices", {
      params,
    }),
};
// ============================================
// SETTINGS API
// ============================================

export const settingsAPI = {
  getSettings: () =>
    api.get("/settings"),

  updateProfile: (data) =>
    api.patch("/settings/profile", data),

  updateOrganization: (data) =>
    api.patch("/settings/organization", data),

  updateBilling: (data) =>
    api.patch("/settings/billing", data),

  updateNotifications: (data) =>
    api.patch("/settings/notifications", data),
};

// ============================================
// PASSWORD API
// ============================================

export const passwordAPI = {
  change: (data) =>
    api.patch("/password/change", data),

  forgot: (data) =>
    api.post("/password/forgot", data),

  reset: (data) =>
    api.post("/password/reset", data),
};

// ==========================================
// TEAM MANAGEMENT API
// ==========================================

export const teamAPI = {
  // Get all team members
  getMembers: () =>
    api.get("/team"),

  // Invite a new team member
  invite: (data) =>
    api.post("/team/invite", data),
};




export default api;