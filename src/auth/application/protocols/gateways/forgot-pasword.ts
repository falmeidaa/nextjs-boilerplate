export interface ForgotPasswordGateway {
  forgotPassword: (email: string) => Promise<void>;
}
