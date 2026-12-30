import { redirect } from "next/navigation";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ today?: string }>;
}) {
  const params = await searchParams;
  const today = params.today?.trim();
  redirect(today ? `/session?today=${encodeURIComponent(today)}` : "/session");
}
