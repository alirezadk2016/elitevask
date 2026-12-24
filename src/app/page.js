import AnnouncementBar from "@/components/AnnouncementBar";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Pricing from "@/components/Pricing";
import LiveVideo from "@/components/LiveVideo";
import Stats from "@/components/Stats";
import Steps from "@/components/Steps";
import Work from "@/components/Work";
import Extras from "@/components/Extras";
import Why from "@/components/Why";
import Info from "@/components/Info";
import Reviews from "@/components/Reviews";
import FAQ from "@/components/FAQ";
import LocalSEO from "@/components/LocalSEO";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import MobileCTA from "@/components/MobileCTA";
import Lightbox from "@/components/Lightbox";
import BookingWizard from "@/components/BookingWizard";
import SiteScripts from "@/components/SiteScripts";
import SiteContentData from "@/components/SiteContentData";
import Chatbot from "@/components/Chatbot";
import HomeJsonLd from "@/components/HomeJsonLd";

// Runs while the HTML is still loading: a tap on "Book nu", the menu, a car
// type or the language buttons before the page's script is ready is kept,
// and SiteScripts.jsx replays the last one as soon as the script is ready,
// so an early tap is never lost.
const EARLY_TAPS = "(function(){var q=[];window.__evEarly=q;document.addEventListener('click',function(e){if(window.__evReady)return;var t=e.target&&e.target.closest&&e.target.closest('[data-book],#menuBtn,#carGrid .car,[data-lang],#chatToggle');if(!t)return;e.preventDefault();q.push(t);},true);})();";

export default function Page() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: EARLY_TAPS }} />
      <HomeJsonLd />
      <AnnouncementBar />
      <Nav />
      <span id="top"></span>
      <Hero />
      <Pricing />
      <LiveVideo />
      <Stats />
      <Steps />
      <Work />
      <Extras />
      <Why />
      <Info />
      <Reviews />
      <FAQ />
      <LocalSEO />
      <Contact />
      <Footer />
      <MobileCTA />
      <Lightbox />
      <BookingWizard />
      <Chatbot />
      <SiteContentData />
      <SiteScripts />
    </>
  );
}
