"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { RtkQueryApiHandlerAdapter } from "@/src/@core/infra/adapters";
import { forgotPasswordImpl } from "@/src/auth/infra/gateways/forgot-password";

export const useForgotPasswordController = () => {
  const router = useRouter();

  const forgotPasswordSchema = z.object({
    email: z.string().email("Digite um email válido"),
  });

  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onChange",
  });

  const { isLoading, data, error, fetch, isSuccess } =
    RtkQueryApiHandlerAdapter.getInstance().buildApi({
      apiName: "forgotPassword",
      service: forgotPasswordImpl.forgotPassword,
    });

  const onSubmit = handleSubmit((data) => {
    fetch(data.email);
  });

  const handleBackToLogin = () => {
    router.push("/login");
  };

  return { register, onSubmit, formState, isLoading, data, error, isSuccess, handleBackToLogin };
};
