import { RegisterGateway } from "../../protocols/gateways";

export class RegisterUsecase {
  constructor(private readonly gateway: RegisterGateway) {}

  async execute({ email, password, passwordConfirmation, name }: RegisterUsecase.Input) {
    await this.gateway.register({
      email,
      password,
      passwordConfirmation,
      name,
    });
  }
}

export namespace RegisterUsecase {
  export type Input = RegisterGateway.Input;

  export type Output = void;
}
