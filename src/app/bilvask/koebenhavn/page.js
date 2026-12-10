import Link from "next/link";
import CityCta from "@/components/CityCta";
import Bi from "@/components/Bi";
import RelatedLinks from "@/components/RelatedLinks";
import CityProcess from "@/components/CityProcess";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, cityServiceLd, webPageLd } from "@/lib/seo";
import { getHours, hoursDisplay } from "@/lib/getHours";
export const metadata = {
  title: "Bilvask i København – mobil dampvask og bilpleje | Elite Vask",
  description: "Bilvask i København fra 500 kr. – håndvask med damp hjemme eller på jobbet i Storkøbenhavn. Gratis kørsel, betal efter vask. Book online.",
  alternates: { canonical: "/bilvask/koebenhavn" },
  openGraph: {
    // Next merges page metadata over the layout SHALLOWLY, so a page that
    // declares openGraph without images ships with no og:image at all.
    images: [{ url: "/og-cover.jpg", width: 1200, height: 630, alt: "Elite Vask – mobil bil dampvask" }],
    title: "Mobil bilvask i København – Elite Vask",
    description: "Professionel mobil dampvask i København. Vi kører direkte til dig.",
    type: "article",
    locale: "da_DK",
  },
};

export default async function BilvaskKoebenhavn() {
  const hours = await getHours();
  const hd = hoursDisplay(hours, "da");
  const hdEn = hoursDisplay(hours, "en");
  return (
    <div className="legal-page">
      <JsonLd items={[breadcrumbLd([{name:"Forside",path:"/"},{name:"Mobil bilvask i København",path:"/bilvask/koebenhavn"}]),cityServiceLd({city:"København",path:"/bilvask/koebenhavn"}),webPageLd({path:"/bilvask/koebenhavn",name:"Mobil bilvask i København – Elite Vask",description:"Mobil bil dampvask i København. Vi kører til din adresse."})]} />
      <div className="legal-wrap">
        <Link href="/" className="legal-back"><Bi da="← Tilbage til forsiden" en="← Back to the home page" /></Link>
        <Bi
          da={<>

        <div className="guide-eyebrow">Serviceområde</div>
        <h1>Mobil bilvask i København</h1>
        <p className="legal-updated">Elite Vask · Dampvask til din dør i hele Storkøbenhavn</p>

        <p className="guide-lead">
          Har du brug for en professionel bilvask i København, men har ikke tid til at stå i kø ved en tunnelvask? Elite Vask kører direkte til din adresse – hjemme, på arbejdet eller ved parkeringspladsen – og leverer en grundig mobil dampvask, mens du passer dit.
        </p>
        <CityCta lang="da" />

        <h2>Hvorfor vælge mobil bilvask i København?</h2>
        <p>
          København er en travl by. Parkeringspladser er knappe, og tid er en mangelvare. Med Elite Vask slipper du for at køre til en bilvask og vente. Vi møder op med alt udstyr og vasker bilen, mens du er hjemme, på kontoret eller tager en kop kaffe.
        </p>
        <p>
          Vi dækker hele Storkøbenhavn – fra Østerbro og Nørrebro til Vesterbro, Frederiksberg, Valby, Brønshøj og omegnskommuner som Gentofte, Gladsaxe, Herlev, Rødovre og Brøndby.
        </p>

        <h2>Dampvask – bedre end tunnelvask</h2>
        <p>
          Traditionelle tunnelvaske bruger roterende børster, der over tid kan efterlade mikroskopiske ridser i lakken. Vores professionelle dampvask bruger varm damp ved høj temperatur til at løsne snavs, fedt og vejsalt – uden børster og uden aggressive kemikalier.
        </p>
        <p>
          Resultatet er en dybere rens, bedre glans og en lak der bevarer sin kvalitet i længere tid. Og med op til <strong>90% mindre vandforbrug</strong> er dampvask også det miljørigtige valg i en by som København.
        </p>

        <h2>Hvad er inkluderet i en bilvask i København?</h2>
        <p>Vi tilbyder tre pakker tilpasset dit behov:</p>
        <ul>
          <li><strong>Udvendig vask</strong> – dampvask af karosseri, fælge, dæk og ruder. Fra 500 kr.</li>
          <li><strong>Hele bilen (ind & ud)</strong> – komplet behandling indvendigt og udvendigt. Fra 800 kr.</li>
          <li><strong>Guld pakke</strong> – alt inklusiv: motorrens, lakforsegling og dybdebehandling. Fra 2.000 kr.</li>
        </ul>
        <p>
          Kørsel til din adresse i Storkøbenhavn er <strong>gratis</strong>. Du kender prisen på forhånd og betaler først, når bilen er ren og du er tilfreds.
        </p>

        <h2>Populære områder vi betjener i København</h2>
        <p>
          Vi vasker biler over hele Storkøbenhavn, herunder:
        </p>
        <ul>
          <li>Østerbro, Nørrebro, Vesterbro, Indre By</li>
          <li>Frederiksberg og Valby</li>
          <li>Amager – Sundby og Kastrup</li>
          <li>Brønshøj, Vanløse og Bispebjerg</li>
          <li>Gentofte, Hellerup og Charlottenlund</li>
          <li>Gladsaxe, Herlev, Rødovre og Brøndby</li>
          <li>Lyngby, Virum og Sorgenfri</li>
        </ul>

        <CityProcess city="København" />

        <p>
          Du kan også ringe til os på <a href="tel:+4524440321">+45 24 44 03 21</a> – vi er klar til at hjælpe {hd.text}.
        </p>

        <h2>Elbiler og leasingbiler i København</h2>
        <p>
          Mange københavnere kører i elbil eller leasingbil, og dampvask er den ideelle løsning for begge. Til elbiler undgår vi højtryk nær batteripakke og ladeporte, og til leasingbiler sikrer vi at bilen fremstår ren og velholdt til aflevering – så du undgår ekstraomkostninger.
        </p>

        <h2>Ofte stillede spørgsmål om bilvask i København</h2>
        <p><strong>Hvad koster bilvask i København?</strong><br/>
        En udvendig vask koster fra 500 kr. og hele bilen ind og ud fra 800 kr. for en lille bil. Prisen for din biltype står under <a href="/priser">priser</a>, og kørslen til København er gratis.</p>
        <p><strong>Hvorfor ikke bare en vaskehal i København?</strong><br/>
        Med os slipper du for at køre ud og stå i kø: vi vasker bilen i hånden med damp, hvor den holder. Vi bruger 1–3 liter vand, mens en typisk vaskehal ifølge Miljøstyrelsen afleder omkring 140 liter spildevand pr. bil.</p>
        <p><strong>Koster det ekstra at I kører til min adresse i København?</strong><br/>
        Nej. Kørsel er gratis til alle adresser i Storkøbenhavn.</p>
        <p><strong>Kan I vaske bilen på min arbejdsplads?</strong><br/>
        Ja. Vi vasker bilen, mens du er på arbejde. Blot sørg for at bilen er tilgængelig.</p>
        <p><strong>Hvad hvis der ikke er parkering ved min adresse?</strong><br/>
        Kontakt os, så finder vi en løsning. Vi er vant til at arbejde i tæt byliv.</p>

        <div className="guide-cta-box">
          <p style={{margin:'0 0 1rem',fontWeight:700,fontSize:'1.1rem',color:'#fff'}}>Klar til en skinnende ren bil i København?</p>
          <Link href="/#vaelg" className="btn btn-green guide-cta-btn">Se priser og book nu</Link>
        </div>
          </>}
          en={<>
        <div className="guide-eyebrow">Service area</div>
        <h1>Mobile car wash in Copenhagen</h1>
        <p className="legal-updated">Elite Vask · Steam wash at your door across Greater Copenhagen</p>

        <p className="guide-lead">
          Need a professional car wash in Copenhagen but don&apos;t have time to queue at a tunnel wash? Elite Vask drives straight to your address – at home, at work or in the car park – and delivers a thorough mobile steam wash while you get on with your day.
        </p>
        <CityCta lang="en" />

        <h2>Why choose a mobile car wash in Copenhagen?</h2>
        <p>
          Copenhagen is a busy city. Parking spaces are scarce and time is in short supply. With Elite Vask you no longer have to drive to a car wash and wait. We turn up with all the equipment and wash the car while you are at home, at the office or having a cup of coffee.
        </p>
        <p>
          We cover all of Greater Copenhagen – from Østerbro and Nørrebro to Vesterbro, Frederiksberg, Valby, Brønshøj and surrounding municipalities such as Gentofte, Gladsaxe, Herlev, Rødovre and Brøndby.
        </p>

        <h2>Steam washing – better than a tunnel wash</h2>
        <p>
          Traditional tunnel washes use rotating brushes that, over time, can leave microscopic scratches in the paint. Our professional steam wash uses hot, high-temperature steam to loosen dirt, grease and road salt – without brushes and without aggressive chemicals.
        </p>
        <p>
          The result is a deeper clean, a better shine and paintwork that keeps its quality for longer. And with up to <strong>90% less water use</strong>, steam washing is also the environmentally sound choice in a city like Copenhagen.
        </p>

        <h2>What is included in a car wash in Copenhagen?</h2>
        <p>We offer three packages tailored to your needs:</p>
        <ul>
          <li><strong>Exterior wash</strong> – steam wash of the bodywork, rims, tyres and windows. From 500 kr.</li>
          <li><strong>Whole car (inside & out)</strong> – complete treatment inside and out. From 800 kr.</li>
          <li><strong>Gold package</strong> – all-inclusive: engine cleaning, paint sealant and deep treatment. From 2,000 kr.</li>
        </ul>
        <p>
          Travel to your address in Greater Copenhagen is <strong>free</strong>. You know the price in advance and only pay once the car is clean and you are satisfied.
        </p>

        <h2>Popular areas we serve in Copenhagen</h2>
        <p>
          We wash cars all over Greater Copenhagen, including:
        </p>
        <ul>
          <li>Østerbro, Nørrebro, Vesterbro, Indre By</li>
          <li>Frederiksberg and Valby</li>
          <li>Amager – Sundby and Kastrup</li>
          <li>Brønshøj, Vanløse and Bispebjerg</li>
          <li>Gentofte, Hellerup and Charlottenlund</li>
          <li>Gladsaxe, Herlev, Rødovre and Brøndby</li>
          <li>Lyngby, Virum and Sorgenfri</li>
        </ul>

        <CityProcess city="København" cityEn="Copenhagen" />

        <p>
          You can also call us on <a href="tel:+4524440321">+45 24 44 03 21</a> – we are ready to help {hdEn.text}.
        </p>

        <h2>Electric cars and lease cars in Copenhagen</h2>
        <p>
          Many Copenhageners drive an electric car or a lease car, and steam washing is the ideal solution for both. On electric cars we avoid high pressure near the battery pack and charging ports, and on lease cars we make sure the car looks clean and well kept for return – so you avoid extra charges.
        </p>

        <h2>Frequently asked questions about car washing in Copenhagen</h2>
        <p><strong>How much does a car wash in Copenhagen cost?</strong><br/>
        An exterior wash costs from 500 kr. and the whole car inside and out from 800 kr. for a small car. The price for your car type is under <a href="/priser">prices</a>, and travel to Copenhagen is free.</p>
        <p><strong>Why not just a car wash hall in Copenhagen?</strong><br/>
        With us you skip the drive and the queue: we wash the car by hand with steam where it is parked. We use 1–3 litres of water, while a typical car wash discharges around 140 litres of waste water per car according to the Danish Environmental Protection Agency.</p>
        <p><strong>Does it cost extra for you to drive to my address in Copenhagen?</strong><br/>
        No. Travel is free to all addresses in Greater Copenhagen.</p>
        <p><strong>Can you wash the car at my workplace?</strong><br/>
        Yes. We wash the car while you are at work. Just make sure the car is accessible.</p>
        <p><strong>What if there is no parking at my address?</strong><br/>
        Contact us and we will find a solution. We are used to working in a busy urban environment.</p>

        <div className="guide-cta-box">
          <p style={{margin:'0 0 1rem',fontWeight:700,fontSize:'1.1rem',color:'#fff'}}>Ready for a sparkling clean car in Copenhagen?</p>
          <Link href="/#vaelg" className="btn btn-green guide-cta-btn">See prices and book now</Link>
        </div>
          </>}
        />
        <RelatedLinks city="koebenhavn" />
      </div>
    </div>
  );
}
