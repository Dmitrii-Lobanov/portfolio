import { headers } from "next/headers";
import Link from "next/link";
import { Waterfront } from "@/components/digital-city/waterfront";
import { homeSectionCopy } from "@/content/home";

export const metadata = {
  title: "Digital City · Dmitrii Lobanov",
  robots: { index: false, follow: false },
};

export default async function DigitalCity() {
  const locale =
    (await headers()).get("x-portfolio-locale") === "ru" ? "ru" : "en";
  const copy = homeSectionCopy.cpa[locale];
  return (
    <main className="digital-city">
      <section>
        <p>{copy.kicker}</p>
        <h1>{copy.title.replace("300 000+", "300\u00a0000+")}</h1>
        <p>{copy.description}</p>
        <Link className="button-tactile" href={`/${locale}/work/cpa-platform`}>
          {copy.action} <span aria-hidden="true">→</span>
        </Link>
      </section>
      <Waterfront locale={locale} />
    </main>
  );
}
