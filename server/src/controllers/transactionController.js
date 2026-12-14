import * as transactionService
  from "../services/transactionService.js";

// ============================================
// GET ALL TRANSACTIONS
// ============================================

export async function getTransactions(
  req,
  res,
  next
) {
  try {
    const result =
      await transactionService.getTransactions(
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
}

// ============================================
// GET SINGLE TRANSACTION
// ============================================

export async function getTransactionById(
  req,
  res,
  next
) {
  try {
    const transaction =
      await transactionService.getTransactionById(
        req.tenantId,
        req.params.id
      );

    return res.status(200).json({
      success: true,
      transaction,
    });

  } catch (error) {
    next(error);
  }
}

// ============================================
// GET TRANSACTION SUMMARY
// ============================================

export async function getTransactionSummary(
  req,
  res,
  next
) {
  try {
    const summary =
      await transactionService.getTransactionSummary(
        req.tenantId,
        req.query
      );

    return res.status(200).json({
      success: true,
      summary,
    });

  } catch (error) {
    next(error);
  }
}