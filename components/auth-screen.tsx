"use client";

import { FormEvent, type ReactNode } from "react";
import { FormattedMessage, useIntl } from "react-intl";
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

function AuthSwitchLink({
  href,
  chunks,
}: {
  href: string;
  chunks: ReactNode;
}) {
  return <AppLink href={href}>{chunks}</AppLink>;
}

export function AuthScreen({ mode }: { mode: "signin" | "signup" }) {
  const intl = useIntl();
  const isSignIn = mode === "signin";
  const loginLabel = isSignIn
    ? intl.formatMessage({ id: "auth.loginSignIn" })
    : intl.formatMessage({ id: "auth.loginSignUp" });

  return (
    <Page look="auth" testId={isSignIn ? "signin-screen" : "signup-screen"}>
      <Card look="hero">
        <Typography variant="brandLight">Learn E</Typography>
      </Card>
      <Card look="auth" as="form" onSubmit={ignoreAuthAction}>
        <Typography as="h1">
          <FormattedMessage
            id={isSignIn ? "auth.signInTitle" : "auth.signUpTitle"}
          />
        </Typography>
        <Typography>
          <FormattedMessage
            id={isSignIn ? "auth.signInLead" : "auth.signUpLead"}
          />
        </Typography>
        {isSignIn ? null : (
          <Label>
            <FormattedMessage id="auth.name" />
            <Input
              name="name"
              autoComplete="off"
              placeholder={intl.formatMessage({ id: "auth.namePlaceholder" })}
            />
          </Label>
        )}
        <Label>
          {loginLabel}
          <Input
            name="login"
            autoComplete="off"
            placeholder={loginLabel}
          />
        </Label>
        <Label>
          <FormattedMessage id="auth.password" />
          <Input
            name="password"
            type="password"
            autoComplete="off"
            placeholder={intl.formatMessage({ id: "auth.password" })}
          />
        </Label>
        {isSignIn ? (
          <Button
            variant="text"
            testId="forgot-password"
            onClick={() => ignoreAuthAction()}
          >
            <FormattedMessage id="auth.forgot" />
          </Button>
        ) : null}
        {isSignIn ? (
          <Button type="submit" variant="primary" testId="signin-submit">
            <FormattedMessage id="auth.signInSubmit" />
          </Button>
        ) : null}
        <Typography variant="note">
          <FormattedMessage id={isSignIn ? "auth.orContinue" : "auth.linkWith"} />
        </Typography>
        <Button
          variant="google"
          testId="google-continue"
          onClick={() => ignoreAuthAction()}
        >
          <FormattedMessage id="auth.google" />
        </Button>
        {isSignIn ? null : (
          <Button type="submit" variant="primary" testId="signup-submit">
            <FormattedMessage id="auth.signUpSubmit" />
          </Button>
        )}
        <Typography variant="switch">
          {isSignIn ? (
            <FormattedMessage
              id="auth.noAccount"
              values={{
                link: (chunks) => (
                  <AuthSwitchLink href="/signup" chunks={chunks} />
                ),
              }}
            />
          ) : (
            <FormattedMessage
              id="auth.hasAccount"
              values={{
                link: (chunks) => (
                  <AuthSwitchLink href="/signin" chunks={chunks} />
                ),
              }}
            />
          )}
        </Typography>
        <AppLink
          href="/survey"
          variant="text"
          testId="continue-without-account"
        >
          <FormattedMessage id="auth.continueWithoutAccount" />
        </AppLink>
      </Card>
    </Page>
  );
}
