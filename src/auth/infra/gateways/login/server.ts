"use server";

import { LoginGateway } from "@/src/auth/application/protocols/gateways";

export const login: LoginGateway["login"] = async ({ email, password }) => {
  try {
    const response = await fetch("http://localhost:3000/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error("Login failed");
    }
    const data = await response.json();
    const statusCode = response.status;

    switch (statusCode) {
      case 200:
        return {
          user: {
            email: data.email,
            name: data.name,
            imageUrl: data.imageUrl,
          },
          token: "auth-token",
        };
      default:
        throw new Error("Login failed");
    }
  } catch {
    throw new Error("Login failed");
  }
};
