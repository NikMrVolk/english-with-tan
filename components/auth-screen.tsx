"use client";

import { FormEvent } from "react";
import {
  AppLink,
  Button,
  Card,
  Input,
  Label,
  Page,
  Typography,
} from "@/components/ui";

function ignoreAuthAction(event?: FormEvent) {
  event?.preventDefault();
}

export function AuthScreen({ mode }: { mode: "signin" | "signup" }) {
  const isSignIn = mode === "signin";

  return (
    <Page look="auth" testId={isSignIn ? "signin-screen" : "signup-screen"}>
      <Card look="hero">
        <Typography variant="brandLight">Learn E</Typography>
        <Typography as="h1">{isSignIn ? "Вход" : "Регистрация"}</Typography>
        <Typography>
          {isSignIn
            ? "Прототип локальный: кнопки входа пока ничего не делают."
            : "Аккаунт не создаётся. Можно продолжить без регистрации."}
        </Typography>
      </Card>
      <Card look="auth" as="form" onSubmit={ignoreAuthAction}>
        {isSignIn ? null : (
          <Label>
            Имя
            <Input name="name" autoComplete="off" />
          </Label>
        )}
        <Label>
          Почта или телефон
          <Input name="login" autoComplete="off" />
        </Label>
        <Label>
          Пароль
          <Input name="password" type="password" autoComplete="off" />
        </Label>
        {isSignIn ? (
          <Button
            variant="text"
            testId="forgot-password"
            onClick={() => ignoreAuthAction()}
          >
            Забыли пароль?
          </Button>
        ) : null}
        <Button
          type="submit"
          variant="primary"
          testId={isSignIn ? "signin-submit" : "signup-submit"}
        >
          {isSignIn ? "Войти" : "Зарегистрироваться"}
        </Button>
        <Button
          variant="google"
          testId="google-continue"
          onClick={() => ignoreAuthAction()}
        >
          Продолжить с Google
        </Button>
        <Typography variant="switch">
          {isSignIn ? (
            <>
              Нет аккаунта?{" "}
              <AppLink href="/signup">Зарегистрироваться</AppLink>
            </>
          ) : (
            <>
              Уже есть аккаунт? <AppLink href="/signin">Войти</AppLink>
            </>
          )}
        </Typography>
        <AppLink
          href="/survey"
          variant="secondary"
          testId="continue-without-account"
        >
          Продолжить без аккаунта
        </AppLink>
      </Card>
    </Page>
  );
}
