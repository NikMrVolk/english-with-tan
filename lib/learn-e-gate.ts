import type { LearnEState } from "./learn-e-types";

export const APP_PATHS = [
  "/home",
  "/courses",
  "/cards",
  "/mistakes",
  "/profile",
] as const;

export const AUTH_PATHS = ["/signin", "/signup"] as const;

export function isAppPath(pathname: string): boolean {
  return APP_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function isAuthPath(pathname: string): boolean {
  return AUTH_PATHS.some((path) => pathname === path);
}

export function requiredPath(
  state: LearnEState,
  pathname: string,
): string | null {
  if (!state.onboardingDone) {
    return pathname === "/onboarding" ? null : "/onboarding";
  }

  if (!state.surveyDone) {
    if (pathname === "/survey" || isAuthPath(pathname)) {
      return null;
    }
    if (pathname === "/onboarding") {
      return "/signin";
    }
    return "/survey";
  }

  if (
    pathname === "/" ||
    pathname === "/onboarding" ||
    pathname === "/survey" ||
    isAuthPath(pathname)
  ) {
    return "/home";
  }

  return null;
}
