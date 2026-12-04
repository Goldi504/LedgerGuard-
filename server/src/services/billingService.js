import crypto from 'node:crypto';
import { Invoice } from '../models/Invoice.js';
import { LedgerEntry } from '../models/LedgerEntry.js';
import { calculateInvoiceTotals } from '../utils/money.js';
import mongoose from 'mongoose';
/**
 * Generates the next sequential invoice number for a tenant
 * Format: INV-{YEAR}-{SEQUENCE} (e.g. INV-2026-0001)
 */

export async function generateInvoiceNumber(tenantId) {
  const currentYear = new Date().getFullYear();
  const prefix = `INV-${currentYear}-`;

  const latestInvoice = await Invoice.findOne({
    tenantId,
    invoiceNumber: new RegExp(`^${prefix}`)
  }).sort({ invoiceNumber: -1 });

  let sequence = 1;

  if (latestInvoice?.invoiceNumber) {
    const lastSeq = Number(
      latestInvoice.invoiceNumber.split('-').pop()
    );

    if (Number.isInteger(lastSeq) && lastSeq > 0) {
      sequence = lastSeq + 1;
    }
  }

  return `${prefix}${String(sequence).padStart(4, '0')}`;
}


/**
 * Creates a new invoice with minor unit calculations and writes initial ledger entry
 */

export async function createInvoice({
  tenantId,
  customerId,
  customerName,
  customerEmail,
  items,
  taxRatePercent = 0,
  currency = 'USD',
  dueDate,
  notes,
  createdBy
}) {
  if (!tenantId) throw new Error('Tenant ID is required for invoice creation');
  if (!customerId) throw new Error('Customer ID is required');
  if (!dueDate) throw new Error('Invoice due date is required');

  const { itemsWithTotals, subtotal, tax, total } =
    calculateInvoiceTotals(items, taxRatePercent);

  const session = await mongoose.startSession();

  try {
    let savedInvoice;

    await session.withTransaction(async () => {
      const invoiceNumber = await generateInvoiceNumber(tenantId);

      const invoice = new Invoice({
        tenantId,
        invoiceNumber,
        customerId,
        customerName,
        customerEmail,
        items: itemsWithTotals,
        subtotal,
        taxRatePercent,
        tax,
        total,
        currency: currency.toUpperCase(),
        dueDate: new Date(dueDate),
        status: 'pending',
        notes,
        createdBy
      });

      savedInvoice = await invoice.save({ session });

      const transactionId =
        `TXN-INV-${Date.now()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

      await LedgerEntry.create(
        [{
          tenantId,
          transactionId,
          invoiceId: savedInvoice._id,
          customerId,
          type: 'INVOICE_CREATED',
          amount: total,
          currency: savedInvoice.currency,
          status: 'completed',
          metadata: {
            invoiceNumber,
            itemCount: items.length,
            dueDate: savedInvoice.dueDate
          }
        }],
        { session }
      );
    });

    return savedInvoice;
  } finally {
    await session.endSession();
  }
}


/**
 * Retrieves invoices scoped strictly to the requesting tenant
 */

export async function getInvoices(
  tenantId,
  { status, customerId, page = 1, limit = 20 } = {}
) {
  if (!tenantId) {
    const error = new Error('Tenant ID is required');
    error.statusCode = 400;
    throw error;
  }

  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    const error = new Error('Page must be a positive integer');
    error.statusCode = 400;
    throw error;
  }

  if (
    !Number.isInteger(parsedLimit) ||
    parsedLimit < 1 ||
    parsedLimit > 100
  ) {
    const error = new Error('Limit must be between 1 and 100');
    error.statusCode = 400;
    throw error;
  }


  const allowedTransitions = {
    draft: ['pending', 'cancelled'],
    pending: ['paid', 'overdue', 'cancelled'],
    overdue: ['paid', 'cancelled'],
    paid: [], // Paid invoices require a separate reversal process
    cancelled: []
  };


  if (status && !allowedStatuses.includes(status)) {
    const error = new Error('Invalid invoice status');
    error.statusCode = 400;
    throw error;
  }

  const query = { tenantId };

  if (status) query.status = status;
  if (customerId) query.customerId = customerId;

  const skip = (parsedPage - 1) * parsedLimit;

  const [invoices, totalCount] = await Promise.all([
    Invoice.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parsedLimit),

    Invoice.countDocuments(query)
  ]);

  return {
    invoices,
    pagination: {
      total: totalCount,
      page: parsedPage,
      limit: parsedLimit,
      totalPages: Math.ceil(totalCount / parsedLimit)
    }
  };
}


/**
 * Gets a single invoice scoped strictly to the requesting tenant
 */
export async function getInvoiceById(tenantId, invoiceId) {
  const invoice = await Invoice.findOne({ _id: invoiceId, tenantId });
  if (!invoice) {
    const error = new Error('Invoice not found or access denied');
    error.statusCode = 404;
    throw error;
  }
  return invoice;
}

/**
 * Updates invoice status with validation guard
 */
export async function updateInvoiceStatus(tenantId, invoiceId, newStatus, reason = '') {
  const allowedTransitions = {
    draft: ['pending', 'cancelled'],
    pending: ['paid', 'overdue', 'cancelled'],
    overdue: ['paid', 'cancelled'],
    paid: ['cancelled'], // Only permitted under strict reversal
    cancelled: []
  };

  const invoice = await getInvoiceById(tenantId, invoiceId);

  const validNextStates = allowedTransitions[invoice.status] || [];
  if (!validNextStates.includes(newStatus)) {
    const error = new Error(`Invalid status transition from "${invoice.status}" to "${newStatus}"`);
    error.statusCode = 400;
    throw error;
  }

  invoice.status = newStatus;
  if (reason) invoice.notes = `${invoice.notes ? invoice.notes + ' | ' : ''}Status update: ${reason}`;
  await invoice.save();

  return invoice;
}
