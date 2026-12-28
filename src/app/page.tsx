import { Home } from "@/components/home/home";

export const metadata = {
  alternates: {
    canonical: "/en",
    languages: { en: "/en", ru: "/ru" },
  },
};

export default function HomePage() {
  return <Home locale="en" />;
}
