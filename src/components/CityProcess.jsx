"use client";
import { useLang } from "@/lib/useLang";

// Shared "how it works" section for the /bilvask/<by> pages (Mak rule 11:
// one content structure per page type), with in-text links from the city
// page to its pillar pages (rule 9). Only facts the site already states.
// Server-rendered in Danish; English after hydration for English visitors.
//
// Kept deliberately short (Dec 2026). The earlier 4-step version was ~200
// words repeated word-for-word on all 10 city pages, which made 40–70 % of
// each page shared boilerplate — the "thin location variant" pattern search
// engines discount. Facts that each page already states in its own words
// (pay afterwards, duration, booking button) are not repeated here.
export default function CityProcess({ city, cityEn }) {
  const en = useLang() === "en";
  const c = en ? cityEn || city : city;
  if (en) {
    return (
      <>
        <h2>How a mobile car wash in {c} works</h2>
        <p>
          Elite Vask is a mobile car wash: you book online, and instead of queuing at a car wash in {c},
          we come to the car and wash it by hand with steam and microfibre – no brushes, 1–3 litres of water.
        </p>
        <p>
          All packages are under <a href="/priser">mobile car wash prices</a>. Read about{" "}
          <a href="/guide/dampvask-vs-traditionel">steam washing vs. a traditional car wash</a>, and in winter about{" "}
          <a href="/guide/salt-og-lak">road salt and the paint</a> and{" "}
          <a href="/guide/hvor-ofte">how often to wash your car</a>.
        </p>
      </>
    );
  }
  return (
    <>
      <h2>Sådan foregår mobil bilvask i {c}</h2>
      <p>
        Elite Vask er udekørende bilvask: du booker online, og i stedet for at stå i kø i en vaskehal i {c}{" "}
        kommer vi til bilen og vasker den i hånden med damp og mikrofiber – uden børster og med 1–3 liter vand.
      </p>
      <p>
        Alle pakker står under <a href="/priser">priser på mobil bilvask</a>. Læs om{" "}
        <a href="/guide/dampvask-vs-traditionel">dampvask vs. traditionel bilvask</a>, og om vinteren om{" "}
        <a href="/guide/salt-og-lak">vejsalt og lakken</a> og{" "}
        <a href="/guide/hvor-ofte">hvor ofte du bør vaske bilen</a>.
      </p>
    </>
  );
}
