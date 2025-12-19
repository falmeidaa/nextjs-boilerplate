"use client";

import Link from "next/link";

import { CheckCircle, Loader } from "lucide-react";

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

import { useForgotPasswordController } from "../controller";

export const ForgotPasswordView = () => {
  const { register, onSubmit, formState, isLoading, isSuccess, error, handleBackToLogin } =
    useForgotPasswordController();

  if (isSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <CardTitle className="text-2xl font-bold">Email enviado!</CardTitle>
            <CardDescription>
              Enviamos um link de recuperação para seu email. Verifique sua caixa de entrada e siga
              as instruções.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button className="w-full" onClick={handleBackToLogin}>
              Voltar para o login
            </Button>
            <div className="text-center text-sm text-muted-foreground">
              Não recebeu o email? Verifique sua pasta de spam ou tente novamente.
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <form className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Esqueceu sua senha?</CardTitle>
          <CardDescription>
            Digite seu email e enviaremos um link para redefinir sua senha
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error.message || "Erro ao enviar email. Tente novamente."}
            </div>
          )}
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
          <Button className="w-full" type="submit" onClick={onSubmit} disabled={isLoading}>
            {isLoading ? (
              <span className="flex items-center gap-2 justify-center">
                <Loader className="animate-spin" role="status" aria-label="Loading" />
                Enviando...
              </span>
            ) : (
              "Enviar link de recuperação"
            )}
          </Button>
          <div className="text-center text-sm">
            Lembrou sua senha?{" "}
            <Link href="/login" className="text-primary hover:underline">
              Voltar para o login
            </Link>
          </div>
        </CardContent>
      </Card>
    </form>
  );
};
