import { UserDTO } from "@/src/auth/application/dtos/user";

export interface LoginGateway {
  login(input: LoginGateway.Input): Promise<LoginGateway.Output>;
}

export namespace LoginGateway {
  export type Input = {
    email: string;
    password: string;
  };

  export type Output = {
    user: UserDTO;
    token: string;
  };
}
