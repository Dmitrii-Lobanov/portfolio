import { headers } from "next/headers";
import Link from "next/link";
import { Waterfront } from "@/components/digital-city/waterfront";
import { heroCopy, homeSectionCopy } from "@/content/home";

export const metadata = {
  title: "Digital City · Dmitrii Lobanov",
  robots: { index: false, follow: false },
};

export default async function DigitalCity() {
  const locale =
    (await headers()).get("x-portfolio-locale") === "ru" ? "ru" : "en";
  const intro = heroCopy[locale];
  const ru = locale === "ru";
  return (
    <main className="digital-city">
      <Waterfront locale={locale} />
      <section id="harbor">
        <div>
          <p>{intro.role}</p>
          <h1>
            {intro.name[0]}
            <br />
            {intro.name[1]}
          </h1>
          <p>{intro.intro}</p>
          <a className="city-next" href="#tinkoff">
            {intro.work} <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>
      {(["cpa", "kanban"] as const).map((key) => {
        const copy = homeSectionCopy[key][locale];
        const first = key === "cpa";
        return (
          <section key={key} id={first ? "tinkoff" : "kanban"}>
            <div>
              <p>{copy.kicker}</p>
              <h2>{copy.title.replace("300 000+", "300\u00a0000+")}</h2>
              <p>{copy.description}</p>
              <Link
                prefetch={false}
                className="button-tactile"
                href={`/${locale}/work/${first ? "cpa-platform" : "reliable-kanban"}`}
              >
                {copy.action} <span aria-hidden="true">↗</span>
              </Link>
              <a className="city-next" href={first ? "#kanban" : "#harbor"}>
                {first ? "Reliable Kanban" : ru ? "К началу" : "Overview"}{" "}
                <span aria-hidden="true">{first ? "↓" : "↑"}</span>
              </a>
            </div>
          </section>
        );
      })}
    </main>
  );
}
