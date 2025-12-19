"use client";

import Link from "next/link";

import { Loader } from "lucide-react";

import { Button } from "@core/presentation/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@core/presentation/components/card";
import { Input } from "@core/presentation/components/input";
import { Label } from "@core/presentation/components/label";

import { useRegisterController } from "../controller";

export const RegisterView = () => {
  const { register, onSubmit, formState, isLoading } = useRegisterController();

  return (
    <form className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Criar conta</CardTitle>
          <CardDescription>Preencha os campos abaixo para criar sua conta</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome completo</Label>
            <Input
              id="name"
              type="text"
              placeholder="João Silva"
              {...register("name")}
              error={formState.errors.name?.message}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              {...register("email")}
              error={formState.errors.email?.message}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              {...register("password")}
              error={formState.errors.password?.message}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="passwordConfirmation">Confirmar senha</Label>
            <Input
              id="passwordConfirmation"
              type="password"
              placeholder="••••••••"
              {...register("passwordConfirmation")}
              error={formState.errors.passwordConfirmation?.message}
            />
          </div>
          <Button className="w-full" type="submit" onClick={onSubmit} disabled={isLoading}>
            {isLoading ? (
              <span className="flex items-center gap-2 justify-center">
                <Loader className="animate-spin" role="status" aria-label="Loading" />
                Cadastrando...
              </span>
            ) : (
              "Cadastrar"
            )}
          </Button>
          <div className="text-center text-sm">
            Já tem uma conta?{" "}
            <Link href="/login" className="text-primary hover:underline">
              Faça login
            </Link>
          </div>
        </CardContent>
      </Card>
    </form>
  );
};
