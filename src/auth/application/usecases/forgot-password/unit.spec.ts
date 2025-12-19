import { ForgotPasswordGateway } from "../../protocols/gateways";

import { ForgotPasswordUsecase } from "./index";

const makeGatewayStub = (): ForgotPasswordGateway => {
  return {
    forgotPassword: jest.fn().mockResolvedValue(undefined),
  };
};

describe("ForgotPasswordUsecase", () => {
  it("should call gateway with correct email", async () => {
    const gateway = makeGatewayStub();
    const sut = new ForgotPasswordUsecase(gateway);

    const input = {
      email: "test@example.com",
    };

    await sut.execute(input);

    expect(gateway.forgotPassword).toHaveBeenCalledWith(input.email);
    expect(gateway.forgotPassword).toHaveBeenCalledTimes(1);
  });

  it("should complete successfully when gateway succeeds", async () => {
    const gateway = makeGatewayStub();
    const sut = new ForgotPasswordUsecase(gateway);

    const input = {
      email: "test@example.com",
    };

    const result = await sut.execute(input);

    expect(result).toBeUndefined();
  });

  it("should throw error when gateway fails", async () => {
    const gateway = makeGatewayStub();
    const error = new Error("Forgot password failed");
    jest.spyOn(gateway, "forgotPassword").mockRejectedValueOnce(error);

    const sut = new ForgotPasswordUsecase(gateway);

    const input = {
      email: "test@example.com",
    };

    await expect(sut.execute(input)).rejects.toThrow("Forgot password failed");
  });

  it("should handle different email addresses", async () => {
    const gateway = makeGatewayStub();
    const sut = new ForgotPasswordUsecase(gateway);

    const testCases = [
      { email: "john@example.com" },
      { email: "jane@example.com" },
      { email: "bob@example.com" },
    ];

    for (const testCase of testCases) {
      await sut.execute(testCase);
      expect(gateway.forgotPassword).toHaveBeenCalledWith(testCase.email);
    }

    expect(gateway.forgotPassword).toHaveBeenCalledTimes(3);
  });

  it("should handle email with special characters", async () => {
    const gateway = makeGatewayStub();
    const sut = new ForgotPasswordUsecase(gateway);

    const input = {
      email: "user+test@example.com",
    };

    await sut.execute(input);

    expect(gateway.forgotPassword).toHaveBeenCalledWith(input.email);
  });
});
