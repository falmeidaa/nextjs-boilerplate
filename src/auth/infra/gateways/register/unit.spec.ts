import { register } from "./server";

const fetchSpy = jest.fn();
global.fetch = fetchSpy;

fetchSpy.mockResolvedValue({
  ok: true,
  status: 201,
  json: async () => ({}),
});

describe("RegisterGateway", () => {
  it("should call fetch with correct parameters", async () => {
    const email = "test@example.com";
    const password = "password123";
    const passwordConfirmation = "password123";
    const name = "Test User";

    await register({ email, password, passwordConfirmation, name });

    expect(fetchSpy).toHaveBeenCalledWith("http://localhost:3000/api/register", {
      method: "POST",
      body: JSON.stringify({ email, password, passwordConfirmation, name }),
      headers: { "Content-Type": "application/json" },
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("should thrown an error if response is not ok", async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({}),
    });

    await expect(
      register({
        email: "test@example.com",
        password: "password123",
        passwordConfirmation: "password123",
        name: "Test User",
      }),
    ).rejects.toThrow("Register failed");
  });

  it("should thrown an error if status code is not 201", async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({}),
    });

    await expect(
      register({
        email: "test@example.com",
        password: "password123",
        passwordConfirmation: "password123",
        name: "Test User",
      }),
    ).rejects.toThrow("Register failed");
  });

  it("should thrown an error if fetch throws", async () => {
    fetchSpy.mockRejectedValueOnce(new Error("Network error"));

    await expect(
      register({
        email: "test@example.com",
        password: "password123",
        passwordConfirmation: "password123",
        name: "Test User",
      }),
    ).rejects.toThrow("Register failed");
  });

  it("should return void if register is successful", async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({}),
    });

    const result = await register({
      email: "test@example.com",
      password: "password123",
      passwordConfirmation: "password123",
      name: "Test User",
    });

    expect(result).toBeUndefined();
  });

  it("should handle different user data", async () => {
    const users = [
      {
        email: "user1@test.com",
        password: "pass1",
        passwordConfirmation: "pass1",
        name: "User One",
      },
      {
        email: "user2@example.org",
        password: "pass2",
        passwordConfirmation: "pass2",
        name: "User Two",
      },
      {
        email: "user3@domain.co.uk",
        password: "pass3",
        passwordConfirmation: "pass3",
        name: "User Three",
      },
    ];

    for (const user of users) {
      fetchSpy.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({}),
      });

      await register(user);

      expect(fetchSpy).toHaveBeenCalledWith(
        "http://localhost:3000/api/register",
        expect.objectContaining({
          body: JSON.stringify(user),
        }),
      );
    }
  });

  it("should handle empty fields", async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({}),
    });

    await register({ email: "", password: "", passwordConfirmation: "", name: "" });

    expect(fetchSpy).toHaveBeenCalledWith(
      "http://localhost:3000/api/register",
      expect.objectContaining({
        body: JSON.stringify({ email: "", password: "", passwordConfirmation: "", name: "" }),
      }),
    );
  });

  it("should handle special characters in user data", async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({}),
    });

    const userData = {
      email: "test+user@example.com",
      password: "p@ssw0rd!@#",
      passwordConfirmation: "p@ssw0rd!@#",
      name: "Test User Jr.",
    };

    await register(userData);

    expect(fetchSpy).toHaveBeenCalledWith(
      "http://localhost:3000/api/register",
      expect.objectContaining({
        body: JSON.stringify(userData),
      }),
    );
  });

  it("should handle mismatched passwords", async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({}),
    });

    const userData = {
      email: "test@example.com",
      password: "password123",
      passwordConfirmation: "different123",
      name: "Test User",
    };

    await register(userData);

    expect(fetchSpy).toHaveBeenCalledWith(
      "http://localhost:3000/api/register",
      expect.objectContaining({
        body: JSON.stringify(userData),
      }),
    );
  });
});
