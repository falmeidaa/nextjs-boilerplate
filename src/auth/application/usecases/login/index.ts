import { GlobalState, StorageHandler } from "@core/application/protocols";

import { LoginGateway } from "../../protocols/gateways";

export class LoginUsecase {
  constructor(
    private readonly gateway: LoginGateway,
    private readonly globalState: GlobalState,
    private readonly storageHandler: StorageHandler,
  ) {}

  async execute({ email, password }: LoginUsecase.Input) {
    const { user, token } = await this.gateway.login({
      email,
      password,
    });
    this.globalState.set("currentUser", user);
    await this.storageHandler.setItem("authToken", token);
  }
}

export namespace LoginUsecase {
  export type Input = LoginGateway.Input;

  export type Output = void;
}
