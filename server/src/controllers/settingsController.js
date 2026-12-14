
import * as settingsService from "../services/settingsService.js";

// ============================================
// 1. GET ALL SETTINGS
// ============================================

export async function getSettings(req, res, next) {
  try {
    const data = await settingsService.getSettings(
      req.tenantId,
      req.user._id
    );

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================
// 2. UPDATE PERSONAL PROFILE
// ============================================

export async function updateProfile(req, res, next) {
  try {
    const profile = await settingsService.updateProfile(
      req.tenantId,
      req.user._id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================
// 3. UPDATE ORGANIZATION SETTINGS
// ============================================

export async function updateOrganization(req, res, next) {
  try {
    const organization =
      await settingsService.updateOrganization(
        req.tenantId,
        req.body
      );

    return res.status(200).json({
      success: true,
      message: "Organization updated successfully",
      organization,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================
// 4. UPDATE BILLING SETTINGS
// ============================================

export async function updateBillingSettings(req, res, next) {
  try {
    const organization =
      await settingsService.updateBillingSettings(
        req.tenantId,
        req.body
      );

    return res.status(200).json({
      success: true,
      message: "Billing settings saved successfully",
      organization,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================
// 5. UPDATE NOTIFICATION PREFERENCES
// ============================================

export async function updateNotificationPreferences(
  req,
  res,
  next
) {
  try {
    const profile =
      await settingsService.updateNotificationPreferences(
        req.tenantId,
        req.user._id,
        req.body
      );

    return res.status(200).json({
      success: true,
      message: "Notification preferences saved successfully",
      profile,
    });
  } catch (error) {
    next(error);
  }
}
