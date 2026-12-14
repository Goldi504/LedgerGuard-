import * as teamService
  from "../services/teamService.js";

export async function getMembers(
  req,
  res,
  next
) {
  try {
    const result =
      await teamService.getTeamMembers(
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

export async function inviteMember(
  req,
  res,
  next
) {
  try {
    const result =
      await teamService.inviteTeamMember(
        req.tenantId,
        req.body,
        req.user._id
      );

    return res.status(201).json({
      success: true,

      message: result.emailSent
        ? "Team invitation sent successfully"
        : "Member created, but email delivery failed",

      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function acceptInvitation(
  req,
  res,
  next
) {
  try {
    const { token, password } = req.body;

    const result =
      await teamService.acceptInvitation(
        token,
        password
      );

    return res.status(200).json({
      success: true,

      message: "Account activated successfully",

      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function resendInvitation(
  req,
  res,
  next
) {
  try {
    const result =
      await teamService.resendInvitation(
        req.tenantId,
        req.params.id
      );

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function updateStatus(
  req,
  res,
  next
) {
  try {
    const member =
      await teamService.updateMemberStatus(
        req.tenantId,
        req.params.id,
        req.user._id,
        req.body.isActive
      );

    return res.status(200).json({
      success: true,

      message: "Member status updated",

      member,
    });
  } catch (error) {
    next(error);
  }
}

export async function promoteMember(
  req,
  res,
  next
) {
  try {
    const member =
      await teamService.promoteMember(
        req.tenantId,
        req.params.id,
        req.user._id
      );

    return res.status(200).json({
      success: true,

      message: "Member promoted to administrator",

      member,
    });
  } catch (error) {
    next(error);
  }
}