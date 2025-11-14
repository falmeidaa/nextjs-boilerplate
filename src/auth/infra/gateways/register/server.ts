"use server";

import { RegisterGateway } from "@/src/auth/application/protocols/gateways";

export const register: RegisterGateway["register"] = async ({
  email,
  password,
  passwordConfirmation,
  name,
}) => {
  try {
    const response = await fetch("http://localhost:3000/api/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password, passwordConfirmation, name }),
    });

    if (!response.ok) {
      throw new Error("Register failed");
    }
    const statusCode = response.status;

    switch (statusCode) {
      case 201:
        return;
      default:
        throw new Error("Register failed");
    }
  } catch {
    throw new Error("Register failed");
  }
};
