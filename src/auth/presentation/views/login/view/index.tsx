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

import { useLoginController } from "../controller";

export const LoginView = () => {
  const { register, onSubmit, formState, isLoading } = useLoginController();

  return (
    <form className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Login</CardTitle>
          <CardDescription>Digite seu email e senha para acessar sua conta</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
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
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Senha</Label>
              <Link href="/esqueceu-senha" className="text-sm text-primary hover:underline">
                Esqueceu sua senha?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              {...register("password")}
              error={formState.errors.password?.message}
            />
          </div>
          <Button className="w-full" type="submit" onClick={onSubmit} disabled={isLoading}>
            {isLoading ? (
              <span className="flex items-center gap-2 justify-center">
                <Loader className="animate-spin" role="status" aria-label="Loading" />
                Entrando...
              </span>
            ) : (
              "Entrar"
            )}
          </Button>
          <div className="text-center text-sm">
            Não tem uma conta?{" "}
            <Link href="/cadastro" className="text-primary hover:underline">
              Cadastre-se
            </Link>
          </div>
        </CardContent>
      </Card>
    </form>
  );
};
