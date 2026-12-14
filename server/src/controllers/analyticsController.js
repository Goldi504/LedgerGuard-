import {
  getDashboardAnalytics,
} from "../services/analyticsService.js";

export async function getAnalytics(
  req,
  res,
  next
) {
  try {
    const analytics =
      await getDashboardAnalytics(
        req.tenantId,
        req.query
      );

    return res.status(200).json({
      success: true,

      data: analytics,
    });
  } catch (error) {
    next(error);
  }
}