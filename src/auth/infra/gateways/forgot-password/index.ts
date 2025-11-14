import { ForgotPasswordGateway } from "@/src/auth/application/protocols/gateways";

import { forgotPassword } from "./server";

export const forgotPasswordImpl: ForgotPasswordGateway = {
  forgotPassword,
};
