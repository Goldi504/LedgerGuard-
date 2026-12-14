import * as customerService from "../services/customerService.js";

// Create customer
export const createCustomer = async (req, res, next) => {
  try {
    const customer = await customerService.createCustomer(
      req.tenantId,
      req.body,
      req.user._id
    );

    return res.status(201).json({
      success: true,
      message: "Customer created successfully",
      customer,
    });
  } catch (error) {
    next(error);
  }
};

// Get all customers
export const getCustomers = async (req, res, next) => {
  try {
    const result = await customerService.getCustomers(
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

// Get customer by ID
export const getCustomerById = async (req, res, next) => {
  try {
    const result = await customerService.getCustomerById(
      req.tenantId,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// Update customer
export const updateCustomer = async (req, res, next) => {
  try {
    const customer = await customerService.updateCustomer(
      req.tenantId,
      req.params.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Customer updated successfully",
      customer,
    });
  } catch (error) {
    next(error);
  }
};

// Update customer status
export const updateCustomerStatus = async (req, res, next) => {
  try {
    const customer = await customerService.updateCustomerStatus(
      req.tenantId,
      req.params.id,
      req.body.status
    );

    return res.status(200).json({
      success: true,
      message: "Customer status updated successfully",
      customer,
    });
  } catch (error) {
    next(error);
  }
};

// Import existing customers
export const importCustomers = async (req, res, next) => {
  try {
    const result = await customerService.importExistingCustomers(
      req.tenantId,
      req.user._id
    );

    return res.status(200).json({
      success: true,
      message: "Customer import completed",
      ...result,
    });
  } catch (error) {
    next(error);
  }
};