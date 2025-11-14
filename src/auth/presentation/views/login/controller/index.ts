"use client";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { RtkQueryApiHandlerAdapter } from "@/src/@core/infra/adapters";
import { loginGatewayImpl } from "@/src/auth/infra/gateways/login";

export const useLoginController = () => {
  const loginSchema = z.object({
    email: z.email({
      error: "Digite um email válido",
    }),
    password: z.string().min(6, "Digite uma senha com no mínimo 6 caracteres"),
  });

  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
  });

  // const { isLoading, data, error, fetch } = useApiHandler(loginGatewayImpl.login);
  const { isLoading, data, error, fetch } = RtkQueryApiHandlerAdapter.getInstance().buildApi({
    apiName: "login",
    service: loginGatewayImpl.login,
  });

  const onSubmit = handleSubmit((data) => {
    fetch(data);
  });

  return { register, onSubmit, formState, isLoading, data, error };
};
