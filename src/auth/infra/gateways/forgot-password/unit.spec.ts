import { forgotPassword } from "./server";

const fetchSpy = jest.fn();
global.fetch = fetchSpy;

fetchSpy.mockResolvedValue({
  ok: true,
  status: 200,
  json: async () => ({}),
});

describe("ForgotPasswordGateway", () => {
  it("should call fetch with correct parameters", async () => {
    const email = "test@example.com";

    await forgotPassword(email);

    expect(fetchSpy).toHaveBeenCalledWith("http://localhost:3000/api/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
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

    await expect(forgotPassword("test@example.com")).rejects.toThrow("Forgot password failed");
  });

  it("should thrown an error if status code is not 200", async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      status: 500,
      json: async () => ({}),
    });

    await expect(forgotPassword("test@example.com")).rejects.toThrow("Forgot password failed");
  });

  it("should thrown an error if fetch throws", async () => {
    fetchSpy.mockRejectedValueOnce(new Error("Network error"));

    await expect(forgotPassword("test@example.com")).rejects.toThrow("Forgot password failed");
  });

  it("should return void if forgot password is successful", async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({}),
    });

    const result = await forgotPassword("test@example.com");

    expect(result).toBeUndefined();
  });

  it("should handle different email formats", async () => {
    const emails = ["user@test.com", "admin@example.org", "contact@domain.co.uk"];

    for (const email of emails) {
      fetchSpy.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({}),
      });

      await forgotPassword(email);

      expect(fetchSpy).toHaveBeenCalledWith(
        "http://localhost:3000/api/forgot-password",
        expect.objectContaining({
          body: JSON.stringify({ email }),
        }),
      );
    }
  });

  it("should handle empty email", async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({}),
    });

    await forgotPassword("");

    expect(fetchSpy).toHaveBeenCalledWith(
      "http://localhost:3000/api/forgot-password",
      expect.objectContaining({
        body: JSON.stringify({ email: "" }),
      }),
    );
  });
});
