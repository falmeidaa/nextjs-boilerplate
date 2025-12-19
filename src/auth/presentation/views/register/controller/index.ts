"use client";

import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { RtkQueryApiHandlerAdapter } from "@/src/@core/infra/adapters";
import { registerGatewayImpl } from "@/src/auth/infra/gateways/register";

export const useRegisterController = () => {
  const router = useRouter();

  const registerSchema = z
    .object({
      name: z.string().min(3, "Digite um nome com no mínimo 3 caracteres"),
      email: z.string().email("Digite um email válido"),
      password: z.string().min(6, "Digite uma senha com no mínimo 6 caracteres"),
      passwordConfirmation: z.string().min(6, "Digite uma senha com no mínimo 6 caracteres"),
    })
    .refine((data) => data.password === data.passwordConfirmation, {
      message: "As senhas não coincidem",
      path: ["passwordConfirmation"],
    });

  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
  });

  const { isLoading, data, error, fetch } = RtkQueryApiHandlerAdapter.getInstance().buildApi({
    apiName: "register",
    service: registerGatewayImpl.register,
  });

  const onSubmit = handleSubmit((data) => {
    fetch(data);
  });

  // Redirect to login after successful registration
  if (data && !error) {
    router.push("/login");
  }

  return { register, onSubmit, formState, isLoading, data, error };
};
