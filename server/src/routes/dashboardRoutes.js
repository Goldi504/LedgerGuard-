
import { Router } from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { extractTenantContext } from "../middleware/tenantContext.js";
import * as ledgerController from "../controllers/ledgerController.js";

const router = Router();

// Apply authentication and tenant isolation once
router.use(authenticate, extractTenantContext);

// Dashboard summary
router.get("/summary", ledgerController.getDashboardSummary);

export default router;
