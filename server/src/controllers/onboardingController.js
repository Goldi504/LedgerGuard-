
import { onboardOrganization , verifyOrganizationEmail,} from "../services/onboardingService.js";
import { sendVerificationEmail } from "../services/emailService.js";

export const registerOrganization = async (req, res, next) => {
  try {
    const {
      organizationName,
      adminName,
      email,
      password,
    } = req.body;

    const result = await onboardOrganization({
      organizationName,
      adminName,
      email,
      password,
    });

    

    let emailSent = false;

    try {
      await sendVerificationEmail({
        email: result.admin.email,
        name: result.admin.name,
        token: result.verificationToken,
      });

      emailSent = true;
    } catch (emailError) {
      // The organization is already created.
      // Do not expose the verification token in logs or responses.
      console.error(
        "[Onboarding] Verification email could not be sent:",
        emailError.message
      );
    }

    return res.status(201).json({
      success: true,
      message: emailSent
        ? "Organization created. Please verify your administrator email."
        : "Organization created, but verification email delivery failed. Please contact support.",
      data: {
        tenant: result.tenant,
        admin: result.admin,
        emailSent,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Organization or administrator already exists",
      });
    }

    next(error);
  }
};
