import { RegisterGateway } from "../../protocols/gateways";

import { RegisterUsecase } from "./index";

const makeGatewayStub = (): RegisterGateway => {
  return {
    register: jest.fn().mockResolvedValue(undefined),
  };
};

describe("RegisterUsecase", () => {
  it("should call gateway with correct parameters", async () => {
    const gateway = makeGatewayStub();
    const sut = new RegisterUsecase(gateway);

    const input = {
      name: "Test User",
      email: "test@example.com",
      password: "password123",
      passwordConfirmation: "password123",
    };

    await sut.execute(input);

    expect(gateway.register).toHaveBeenCalledWith(input);
    expect(gateway.register).toHaveBeenCalledTimes(1);
  });

  it("should complete successfully when gateway succeeds", async () => {
    const gateway = makeGatewayStub();
    const sut = new RegisterUsecase(gateway);

    const input = {
      name: "Test User",
      email: "test@example.com",
      password: "password123",
      passwordConfirmation: "password123",
    };

    const result = await sut.execute(input);

    expect(result).toBeUndefined();
  });

  it("should throw error when gateway fails", async () => {
    const gateway = makeGatewayStub();
    const error = new Error("Registration failed");
    jest.spyOn(gateway, "register").mockRejectedValueOnce(error);

    const sut = new RegisterUsecase(gateway);

    const input = {
      name: "Test User",
      email: "test@example.com",
      password: "password123",
      passwordConfirmation: "password123",
    };

    await expect(sut.execute(input)).rejects.toThrow("Registration failed");
  });

  it("should handle different user data", async () => {
    const gateway = makeGatewayStub();
    const sut = new RegisterUsecase(gateway);

    const testCases = [
      {
        name: "John Doe",
        email: "john@example.com",
        password: "john123",
        passwordConfirmation: "john123",
      },
      {
        name: "Jane Smith",
        email: "jane@example.com",
        password: "jane456",
        passwordConfirmation: "jane456",
      },
      {
        name: "Bob Wilson",
        email: "bob@example.com",
        password: "bob789",
        passwordConfirmation: "bob789",
      },
    ];

    for (const testCase of testCases) {
      await sut.execute(testCase);
      expect(gateway.register).toHaveBeenCalledWith(testCase);
    }

    expect(gateway.register).toHaveBeenCalledTimes(3);
  });
});
