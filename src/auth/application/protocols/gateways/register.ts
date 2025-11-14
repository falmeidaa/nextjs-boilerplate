export interface RegisterGateway {
  register: (data: RegisterGateway.Input) => Promise<RegisterGateway.Output>;
}

export namespace RegisterGateway {
  export type Input = {
    email: string;
    password: string;
    passwordConfirmation: string;
    name: string;
  };
  export type Output = void;
}
