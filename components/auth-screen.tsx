"use client";

import Link from "next/link";
import { FormEvent } from "react";

function ignoreAuthAction(event?: FormEvent) {
  event?.preventDefault();
}

export function AuthScreen({ mode }: { mode: "signin" | "signup" }) {
  const isSignIn = mode === "signin";

  return (
    <div className="auth-screen" data-testid={isSignIn ? "signin-screen" : "signup-screen"}>
      <div className="auth-hero">
        <p className="brand-mark brand-mark-light">Learn E</p>
        <h1>{isSignIn ? "Вход" : "Регистрация"}</h1>
        <p>
          {isSignIn
            ? "Прототип локальный: кнопки входа пока ничего не делают."
            : "Аккаунт не создаётся. Можно продолжить без регистрации."}
        </p>
      </div>
      <form className="auth-card" onSubmit={ignoreAuthAction}>
        {isSignIn ? null : (
          <label>
            Имя
            <input name="name" autoComplete="off" />
          </label>
        )}
        <label>
          Почта или телефон
          <input name="login" autoComplete="off" />
        </label>
        <label>
          Пароль
          <input name="password" type="password" autoComplete="off" />
        </label>
        {isSignIn ? (
          <button
            type="button"
            className="text-link"
            data-testid="forgot-password"
            onClick={() => ignoreAuthAction()}
          >
            Забыли пароль?
          </button>
        ) : null}
        <button
          type="submit"
          className="btn-primary"
          data-testid={isSignIn ? "signin-submit" : "signup-submit"}
        >
          {isSignIn ? "Войти" : "Зарегистрироваться"}
        </button>
        <button
          type="button"
          className="btn-google"
          data-testid="google-continue"
          onClick={() => ignoreAuthAction()}
        >
          Продолжить с Google
        </button>
        <p className="auth-switch">
          {isSignIn ? (
            <>
              Нет аккаунта? <Link href="/signup">Зарегистрироваться</Link>
            </>
          ) : (
            <>
              Уже есть аккаунт? <Link href="/signin">Войти</Link>
            </>
          )}
        </p>
        <Link href="/survey" className="btn-secondary" data-testid="continue-without-account">
          Продолжить без аккаунта
        </Link>
      </form>
    </div>
  );
}
