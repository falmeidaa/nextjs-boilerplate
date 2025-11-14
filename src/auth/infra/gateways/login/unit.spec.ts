import { login } from "./server";

const fetchSpy = jest.fn();
global.fetch = fetchSpy;

fetchSpy.mockResolvedValue({
  ok: true,
  status: 200,
  json: async () => ({
    email: "test@example.com",
  }),
});

describe("LoginGateway", () => {
  it("should call fetch with correct parameters", async () => {
    const email = "test@example.com";
    const password = "password";

    await login({ email, password });

    expect(fetchSpy).toHaveBeenCalledWith("http://localhost:3000/api/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      headers: { "Content-Type": "application/json" },
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("should thrown an error if response is not ok", async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({}),
    });

    await expect(login({ email: "test@example.com", password: "password" })).rejects.toThrow(
      "Login failed",
    );
  });

  it("should thrown an error if status code is not 200", async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      status: 500,
      json: async () => ({}),
    });

    await expect(login({ email: "test@example.com", password: "password" })).rejects.toThrow(
      "Login failed",
    );
  });

  it("should thrown an error if fetch throws", async () => {
    fetchSpy.mockRejectedValueOnce(new Error("Network error"));

    await expect(login({ email: "test@example.com", password: "password" })).rejects.toThrow(
      "Login failed",
    );
  });

  it("should return user data if login is successful", async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        email: "test@example.com",
        name: "Test User",
        imageUrl: "http://localhost:3000/images/test.jpg",
      }),
    });

    const result = await login({
      email: "test@example.com",
      password: "password",
    });

    expect(result).toEqual({
      token: "auth-token",
      user: {
        email: "test@example.com",
        name: "Test User",
        imageUrl: "http://localhost:3000/images/test.jpg",
      },
    });
  });
});
