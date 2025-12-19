import { ForgotPasswordGateway } from "../../protocols/gateways";

export class ForgotPasswordUsecase {
  constructor(private readonly gateway: ForgotPasswordGateway) {}

  async execute({ email }: ForgotPasswordUsecase.Input) {
    await this.gateway.forgotPassword(email);
  }
}

export namespace ForgotPasswordUsecase {
  export type Input = {
    email: string;
  };

  export type Output = void;
}
