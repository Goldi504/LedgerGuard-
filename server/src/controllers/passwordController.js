import * as passwordService
  from "../services/passwordService.js";

export async function changePassword(req, res, next) {
  try {
    const result =
      await passwordService.changePassword(
        req.tenantId,
        req.user._id,
        req.body
      );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const result =
      await passwordService.forgotPassword(
        req.body
      );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const result =
      await passwordService.resetPassword(
        req.body
      );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}