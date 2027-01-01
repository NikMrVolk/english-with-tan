import { Suspense } from "react";
import { Loading } from "@/components/ui/loading";
import { ProfileScreen } from "./(components)/profile-screen";

export default function ProfilePage() {
  return (
    <Suspense fallback={<Loading />}>
      <ProfileScreen />
    </Suspense>
  );
}
