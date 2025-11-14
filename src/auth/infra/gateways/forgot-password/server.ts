"use server";

import { ForgotPasswordGateway } from "@/src/auth/application/protocols/gateways";

export const forgotPassword: ForgotPasswordGateway["forgotPassword"] = async (email: string) => {
  try {
    const response = await fetch("http://localhost:3000/api/forgot-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      throw new Error("Forgot password failed");
    }
    const statusCode = response.status;

    switch (statusCode) {
      case 200:
        return;
      default:
        throw new Error("Forgot password failed");
    }
  } catch {
    throw new Error("Forgot password failed");
  }
};
