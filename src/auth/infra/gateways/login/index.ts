import { LoginGateway } from "@/src/auth/application/protocols/gateways";

import { login } from "./server";

export const loginGatewayImpl: LoginGateway = {
  login,
};
