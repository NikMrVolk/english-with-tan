"use client";

import { FormEvent } from "react";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Page } from "@/components/ui/page";
import { Typography } from "@/components/ui/typography";

function ignoreAuthAction(event?: FormEvent) {
  event?.preventDefault();
}

export function AuthScreen({ mode }: { mode: "signin" | "signup" }) {
  const isSignIn = mode === "signin";

  return (
    <Page look="auth" testId={isSignIn ? "signin-screen" : "signup-screen"}>
      <Card look="hero">
        <Typography variant="brandLight">Learn E</Typography>
      </Card>
      <Card look="auth" as="form" onSubmit={ignoreAuthAction}>
        <Typography as="h1">{isSignIn ? "Вход" : "Регистрация"}</Typography>
        <Typography>
          {isSignIn
            ? "Откройте уроки и продолжите с сохранённого места."
            : "Соберите локальный профиль и перейдите к короткому опросу."}
        </Typography>
        {isSignIn ? null : (
          <Label>
            Имя
            <Input
              name="name"
              autoComplete="off"
              placeholder="Как к вам обращаться"
            />
          </Label>
        )}
        <Label>
          {isSignIn ? "Почта или телефон" : "Почта"}
          <Input
            name="login"
            autoComplete="off"
            placeholder={isSignIn ? "Почта или телефон" : "Почта"}
          />
        </Label>
        <Label>
          Пароль
          <Input
            name="password"
            type="password"
            autoComplete="off"
            placeholder="Пароль"
          />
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
        {isSignIn ? (
          <Button type="submit" variant="primary" testId="signin-submit">
            Войти
          </Button>
        ) : null}
        <Typography variant="note">
          {isSignIn ? "или продолжить с" : "Связать с"}
        </Typography>
        <Button
          variant="google"
          testId="google-continue"
          onClick={() => ignoreAuthAction()}
        >
          Продолжить с Google
        </Button>
        {isSignIn ? null : (
          <Button type="submit" variant="primary" testId="signup-submit">
            Зарегистрироваться
          </Button>
        )}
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
          variant="text"
          testId="continue-without-account"
        >
          Продолжить без аккаунта
        </AppLink>
      </Card>
    </Page>
  );
}
