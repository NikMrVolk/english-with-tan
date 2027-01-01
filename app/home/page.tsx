import type { Metadata } from "next";
import { HomeScreen } from "./(components)/home-screen/home-screen";

export const metadata: Metadata = {
  title: "Главная · Learn E",
};

export default function HomePage() {
  return <HomeScreen />;
}
