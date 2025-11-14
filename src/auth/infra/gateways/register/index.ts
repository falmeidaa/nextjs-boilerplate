import { RegisterGateway } from "@/src/auth/application/protocols/gateways";

import { register } from "./server";

export const registerGatewayImpl: RegisterGateway = {
  register,
};
