import {
  generateFinancialReport,
  getReportInvoices,
} from "../services/reportService.js";

export const getFinancialReport = async (
  req,
  res,
  next
) => {
  try {
    const report = await generateFinancialReport(
      req.tenantId,
      req.query
    );

    return res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

export const getInvoiceReport = async (
  req,
  res,
  next
) => {
  try {
    const result = await getReportInvoices(
      req.tenantId,
      req.query
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};