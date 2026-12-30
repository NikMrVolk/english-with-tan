"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function useReplacePath(path: string | null): void {
  const router = useRouter();

  useEffect(() => {
    if (path) {
      router.replace(path);
    }
  }, [path, router]);
}
