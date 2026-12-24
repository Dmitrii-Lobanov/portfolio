import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { Waterfront } from "@/components/digital-city/waterfront";
import { copyByLocale } from "@/content/about-copy";
import { copyByLocale as contactCopy } from "@/content/contact-copy";
import { heroCopy, homeSectionCopy } from "@/content/home";
import { externalLinks } from "@/content/portfolio";

export const metadata = {
  title: "Digital City · Dmitrii Lobanov",
  robots: { index: false, follow: false },
};

export default async function DigitalCity() {
  const locale =
    (await headers()).get("x-portfolio-locale") === "ru" ? "ru" : "en";
  const intro = heroCopy[locale];
  const ru = locale === "ru";
  const about = copyByLocale[locale];
  const contact = contactCopy[locale];
  const chapters = [
    {
      id: "tinkoff",
      copy: homeSectionCopy.cpa[locale],
      href: "work/cpa-platform",
      next: "#kanban",
      label: "Reliable Kanban",
    },
    {
      id: "kanban",
      copy: homeSectionCopy.kanban[locale],
      href: "work/reliable-kanban",
      next: "#observatory",
      label: "Edge Case Inc.",
    },
    {
      id: "observatory",
      copy: {
        ...homeSectionCopy.incident[locale],
        kicker: "03 / Edge Case Inc.",
      },
      href: "thinking/edge-case-inc",
      next: "#studio",
      label: ru ? "Обо мне" : "About me",
    },
    {
      id: "studio",
      copy: {
        kicker: about.eyebrow,
        title: about.name,
        description: about.intro,
        action: ru ? "Подробнее обо мне" : "More about me",
      },
      href: "about",
      next: "#contact",
      label: intro.contact,
    },
  ];
  return (
    <main className="digital-city">
      <Waterfront locale={locale} />
      <section tabIndex={-1} id="harbor">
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
      {chapters.map(({ id, copy, href, next, label }) => (
        <section tabIndex={-1} key={id} id={id}>
          <div>
            <p>{copy.kicker}</p>
            <h2>{copy.title.replace("300 000+", "300\u00a0000+")}</h2>
            <p>{copy.description}</p>
            {id === "studio" && (
              <Image
                className="studio-portrait"
                src="/my-photo-no-bg-amazed.png"
                width={1129}
                height={944}
                alt={about.name}
                unoptimized
              />
            )}
            <Link
              prefetch={false}
              className="button-tactile"
              href={`/${locale}/${href}`}
            >
              {copy.action} <span aria-hidden="true">↗</span>
            </Link>
            <a className="city-next" href={next}>
              {label} <span aria-hidden="true">↓</span>
            </a>
          </div>
        </section>
      ))}
      <section tabIndex={-1} id="contact">
        <div>
          <p>{contact.eyebrow}</p>
          <h2>{contact.heading}</h2>
          <p>{homeSectionCopy.contact[locale].description}</p>
          <a className="button-tactile" href={externalLinks.email}>
            {contact.email} <span aria-hidden="true">↗</span>
          </a>
          <a className="city-next" href="#harbor">
            {ru ? "К началу" : "Overview"} <span aria-hidden="true">↑</span>
          </a>
        </div>
      </section>
    </main>
  );
}
