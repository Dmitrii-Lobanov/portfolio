import { headers } from "next/headers";
import { Home } from "@/components/home/home";

export const metadata = {
  title: "Digital City · Dmitrii Lobanov",
  robots: { index: false, follow: false },
};

export default async function DigitalCity() {
  const locale =
    (await headers()).get("x-portfolio-locale") === "ru" ? "ru" : "en";
  return <Home locale={locale} />;
}
