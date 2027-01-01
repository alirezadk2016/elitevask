"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { DEFAULT_ALBUM, DEFAULT_BEFORE_AFTER } from "@/lib/galleryData";
import { DEFAULT_SETTINGS, normalizeSettings } from "@/lib/settings";
import { DEFAULT_HOURS, normalizeHours, buildSlotTimes, toMin, ALLOWED_SLOT_MINUTES, isClosedDay as isClosedDayAdmin, hoursSummary, windowFor } from "@/lib/hours";
import { T, FF, surface, row, skeleton, pkgTone, PKG_TONE, PKG_LABELS as PKG_LABELS_ADMIN } from "../ui";
import NewBookingModal from "../NewBookingModal";
import CustomersTab from "../CustomersTab";
import MoveBookingModal from "../MoveBookingModal";
import ReviewsTab from "../ReviewsTab";
import { Toolbar, SearchBox, FilterChip, ToolButton, SelectionBar, ReorderButtons, EmptyState, persistOrder, moveInArray } from "../ContentToolbar";


const DEFAULT_PRICES = {
  lille:   { hele:800,  udv:500,  indv:600,  guld:2000 },
  mellem:  { hele:950,  udv:550,  indv:700,  guld:2200 },
  stor:    { hele:1100, udv:650,  indv:850,  guld:2350 },
  varebil: { hele:1400, udv:750,  indv:750,  guld:2200 },
};

const DEFAULT_FAQ = [
  {q:{da:"Kan dampvask skade lakken?",en:"Can steam washing damage the paintwork?"},a:{da:"Nej – dampvask er faktisk skånsom for lakken end traditionel højtryk- eller tunnelvask. Vi bruger professionel damp ved kontrolleret temperatur og bløde mikrofiberklude. Der bruges ingen roterende børster, der kan ridse, og ingen aggressive kemikalier, der kan angribe lakken. Metoden er anbefalet til biler med keramisk coating, poleret lak og sarte overflader.",en:"No – steam washing is actually gentler on paintwork than traditional high-pressure or tunnel washing. We use professional steam at controlled temperature and soft microfibre cloths. No rotating brushes that can scratch, and no aggressive chemicals that attack the paint. The method is recommended for cars with ceramic coating, polished paint and delicate surfaces."}},
  {q:{da:"Hvor lang tid tager det?",en:"How long does it take?"},a:{da:"Det afhænger af bilstørrelse og pakke: Lille bil: 100–120 min, Mellemstor bil: 120–180 min, Stor bil / SUV: 150–200 min, Varebil: 90–180 min. Vi er altid præcise med vores tidsestimater og holder dig opdateret undervejs.",en:"It depends on car size and package: Small car: 100–120 min, Medium car: 120–180 min, Large car / SUV: 150–200 min, Van: 90–180 min. We always give accurate time estimates and keep you updated throughout."}},
  {q:{da:"Skal jeg være hjemme?",en:"Do I need to be home?"},a:{da:"Ikke nødvendigvis. Mange kunder er på arbejde, mens vi vasker bilen. Det eneste krav er, at bilen er tilgængelig og at der er fri adgang rundt om den.",en:"Not necessarily. Many customers are at work while we wash the car. The only requirement is that the car is accessible and there is clear space around it."}},
  {q:{da:"Vasker I elbiler?",en:"Do you wash electric cars?"},a:{da:"Ja, vi vasker alle typer elbiler – Tesla, Polestar, VW ID, Hyundai Ioniq og alle andre mærker. Dampvask er faktisk ideelt til elbiler: vi bruger minimalt vand, ingen aggressive kemikalier der kan påvirke tætninger og elektronik.",en:"Yes, we wash all types of electric cars – Tesla, Polestar, VW ID, Hyundai Ioniq and all other brands. Steam washing is actually ideal for EVs: we use minimal water, no aggressive chemicals that could affect seals and electronics."}},
  {q:{da:"Hvad hvis det regner?",en:"What if it rains?"},a:{da:"Let regn er sjældent et problem – vi kan vaske under overdækning, i carporte eller i garager. Ved kraftigt regn kontakter vi dig dagen inden og tilbyder at ombooke til nærmeste ledige tid helt uden gebyr.",en:"Light rain is rarely a problem – we can wash under cover, in carports or in garages. In heavy rain we contact you the day before and offer to rebook to the nearest available time completely free of charge."}},
  {q:{da:"Hvad koster mobil bilvask?",en:"What does mobile car wash cost?"},a:{da:"Prisen afhænger af biltype og pakke: Udvendig vask: fra 500 kr, Hele bilen (ind & ud): fra 800 kr, Guld pakke (inkl. motorrens + lakforsegling): fra 2.000 kr. Kørsel til din adresse på Sjælland er gratis.",en:"Price depends on car type and package: Exterior wash: from 500 kr, Full car (in & out): from 800 kr, Gold package (incl. engine clean + paint protection): from 2,000 kr. Travel to your address on Zealand is free."}},
  {q:{da:"Hvor lang tid tager vasken?",en:"How long does the wash take?"},a:{da:"Det afhænger af bilstørrelse og pakke: Lille bil: 100–120 min, Mellemstor bil: 120–180 min, Stor bil / SUV: 150–200 min, Varebil: 90–180 min.",en:"It depends on car size and package: Small car: 100–120 min, Medium car: 120–180 min, Large car / SUV: 150–200 min, Van: 90–180 min."}},
  {q:{da:"Kommer I til min adresse?",en:"Do you come to my address?"},a:{da:"Ja – det er hele idéen! Vi er 100% mobile og kører ud til dig, uanset om du er hjemme, på arbejdet eller i sommerhuset. Du behøver slet ikke flytte dig. Vi medbringer alt udstyr.",en:"Yes – that's the whole idea! We are 100% mobile and drive to you, whether you're at home, at work or at the summer house. You don't need to move. We bring all equipment."}},
  {q:{da:"Er dampvask sikkert for min bil?",en:"Is steam washing safe for my car?"},a:{da:"Ja, dampvask er faktisk skånsomt for bilen end traditionel højtryk- eller tunnelvask. Vi bruger professionelle, pH-neutrale produkter og varm damp der løsner snavs uden at ridse lakken.",en:"Yes, steam washing is actually gentler for your car than traditional high-pressure or tunnel washing. We use professional, pH-neutral products and hot steam that loosens dirt without scratching the paint."}},
  {q:{da:"Arbejder I i hele Sjælland?",en:"Do you work all over Zealand?"},a:{da:"Ja! Vi dækker hele Sjælland – postnumre 1000–4799 – inkl. Storkøbenhavn, Nordsjælland, Køge, Roskilde, Næstved, Ringsted og omegn. Kørsel er gratis til alle adresser inden for serviceområdet.",en:"Yes! We cover all of Zealand – postcodes 1000–4799 – including Greater Copenhagen, North Zealand, Køge, Roskilde, Næstved, Ringsted and surrounding areas. Travel is free to all addresses within the service area."}},
  {q:{da:"Hvad er inkluderet i Guld pakken?",en:"What is included in the Gold package?"},a:{da:"Guld pakken er vores mest komplette behandling og inkluderer alt: Komplet udvendig dampvask, Grundig indvendig rens, Professionel motorrens, Lak- & glansbeskyttelse (lakforsegling), Interiørbeskyttelse, Dybderens ved uheld.",en:"The Gold package is our most complete treatment and includes everything: Complete exterior steam wash, Thorough interior clean, Professional engine clean, Paint & gloss protection (paint sealant), Interior protection, Deep clean if needed."}},
  {q:{da:"Kan I vaske leasingbiler?",en:"Can you clean lease cars?"},a:{da:"Ja, vi klargør leasingbiler til aflevering. Vi sørger for at bilen fremstår ren og velholdt – både udvendigt og indvendigt – så du undgår ekstraomkostninger ved aflevering.",en:"Yes, we prepare lease cars for return. We ensure the car looks clean and well-maintained – both inside and out – so you avoid extra costs at return."}},
  {q:{da:"Hvad er forskellen på dampvask og almindelig bilvask?",en:"What is the difference between steam wash and regular wash?"},a:{da:"Traditionel bilvask (tunnelvask eller højtryk) ridser lakken over tid med børster og aggressive kemikalier. Dampvask bruger varme og tryk til at løsne snavs skånsomt – uden børster, uden aggressive kemikalier og med op til 90% mindre vandforbrug.",en:"Traditional car washing (tunnel wash or high pressure) scratches the paint over time with brushes and aggressive chemicals. Steam washing uses heat and pressure to gently loosen dirt – without brushes, without aggressive chemicals and with up to 90% less water."}},
  {q:{da:"Skal jeg forberede bilen inden I kommer?",en:"Do I need to prepare the car before you arrive?"},a:{da:"Det er ikke nødvendigt, men du er velkommen til at fjerne løse genstande og personlige ejendele fra kabinen. Sørg blot for at bilen er tilgængelig og at der er fri plads rundt om den.",en:"It's not necessary, but you're welcome to remove loose items and personal belongings from the cabin. Just make sure the car is accessible and there's clear space around it."}},
  {q:{da:"Kan I vaske elbiler og hybridbiler?",en:"Can you wash electric and hybrid cars?"},a:{da:"Ja, vi vasker alle typer elbiler og hybridbiler. Dampvask er faktisk ideel til elbiler – vi bruger minimalt vand og ingen aggressive kemikalier, der kan påvirke tætninger og elektronik.",en:"Yes, we wash all types of electric and hybrid cars. Steam washing is actually ideal for EVs – we use minimal water and no aggressive chemicals that could affect seals and electronics."}},
  {q:{da:"Hvad er forskellen på udvendig, indvendig og hel vask?",en:"What is the difference between exterior, interior and full wash?"},a:{da:"Udvendig vask dækker karosseri, ruder, fælge og dæk. Indvendig vask dækker sæder, gulvmåtter, instrumentbræt, dørpaneler og ruder indefra. Hel vask er kombinationen af begge og er den mest populære løsning.",en:"Exterior wash covers bodywork, windows, rims and tyres. Interior wash covers seats, floor mats, dashboard, door panels and windows from inside. Full wash is the combination of both and is our most popular option."}},
  {q:{da:"Hvad sker der, hvis det regner på min bookingdag?",en:"What happens if it rains on my booking day?"},a:{da:"Vi kontakter dig dagen inden og tilbyder enten at fortsætte (let regn er sjældent et problem indendørs eller under overdækning) eller at ombooke til nærmeste ledige tid uden ekstra gebyr.",en:"We contact you the day before and offer either to continue (light rain is rarely a problem indoors or under cover) or to rebook to the nearest available time at no extra charge."}},
  {q:{da:"Bruger I kemikalier, der kan skade lakken?",en:"Do you use chemicals that can damage the paintwork?"},a:{da:"Nej. Vi bruger miljøvenlige rengøringsmidler, der er testet til brug på biloverflader. Dampvasken kræver desuden langt færre kemikalier end traditionel bilvask.",en:"No. We use eco-friendly cleaning agents tested for use on car surfaces. Steam washing also requires far fewer chemicals than traditional car washing."}},
  {q:{da:"Kan I vaske bilen, selvom den er meget beskidt eller fuld af dyrehår?",en:"Can you wash the car even if it is very dirty or full of pet hair?"},a:{da:"Ja. Vi er vant til biler i alle tilstande – fra leasingbiler klar til aflevering til familievogne med sæsoners ophobede snavs og kæledyrhår.",en:"Yes. We are used to cars in all conditions – from lease cars ready for return to family vehicles with seasons of accumulated dirt and pet hair."}},
  {q:{da:"Tilbyder I erhvervsaftaler til virksomheder med flåder?",en:"Do you offer business agreements for companies with fleets?"},a:{da:"Ja, vi laver aftaler med virksomheder, der har behov for regelmæssig vask af firmabiler, varevogne eller hele flåder. Kontakt os på info@elite-vask.dk for et tilbud tilpasset jeres behov.",en:"Yes, we make agreements with companies that need regular washing of company cars, vans or entire fleets. Contact us at info@elite-vask.dk for a quote tailored to your needs."}},
  {q:{da:"Hvad er jeres aflysningspolitik?",en:"What is your cancellation policy?"},a:{da:"Du kan aflyse eller ombooke gratis. Online-annullering er åben indtil 24 timer før din tid – derefter beder vi dig ringe til os på +45 24 44 03 21, så finder vi en løsning sammen.",en:"You can cancel or rebook free of charge. Online cancellation is open until 24 hours before your appointment – after that, please call us on +45 24 44 03 21 and we’ll find a solution together."}},
  {q:{da:"Rengør I sæder af læder og stof forskelligt?",en:"Do you clean leather and fabric seats differently?"},a:{da:"Ja. Læder behandles med skånsom rengøring og afsluttes med en fugtighedscreme. Stofbeklædning damprenses, hvilket løsner snavs, fjerner lugt og dræber bakterier.",en:"Yes. Leather is treated with gentle cleaning and finished with a moisturising cream. Fabric upholstery is steam cleaned, which loosens dirt, removes odours and kills bacteria."}},
];

const DEFAULT_EXTRAS = [
  {id:"motor", name:{da:"Motorrens",en:"Engine clean"}, price:400, desc:{da:"Grundig afrensning af motorrum",en:"Thorough engine bay cleaning"}},
  {id:"lak",   name:{da:"Lak & glansbeskyttelse",en:"Paint & gloss protection"}, price:300, desc:{da:"Udvendig – langvarig ekstra glans",en:"Exterior – long-lasting gloss"}},
  {id:"pleje", name:{da:"Indvendig pleje & beskyttelse",en:"Interior care & protection"}, price:200, desc:{da:"Beskytter og fornyer interiøret",en:"Protects and renews the interior"}},
  {id:"haar",  name:{da:"Fjernelse af dyrehår",en:"Pet hair removal"}, price:300, desc:{da:"Effektiv fjernelse af hår og fnug",en:"Effective removal of hair and lint"}},
  {id:"saede", name:{da:"Sæderens (stof)",en:"Seat clean (fabric)"}, price:400, desc:{da:"Dybderens af stofsæder",en:"Deep clean of fabric seats"}},
  {id:"barnesaede", name:{da:"Barnesæde rens",en:"Child seat cleaning"}, price:100, desc:{da:"Grundig og sikker rengøring",en:"Thorough and safe cleaning"}},
];

const MONTHS =["jan","feb","mar","apr","maj","jun","jul","aug","sep","okt","nov","dec"];
const FULL_MONTHS = ["januar","februar","marts","april","maj","juni","juli","august","september","oktober","november","december"];
const DAYS = ["Man","Tir","Ons","Tor","Fre","Lør","Søn"];

// Inline editors carry a `_orig` snapshot of the fields they own, taken when
// the editor is opened, so "unsaved changes" can mean actually-changed.
const EXT_KEYS = ["nameDa","nameEn","descDa","descEn","price"];
const GAL_KEYS = ["caption","album"];
const BA_KEYS  = ["caption"];
function snapshot(obj, keys) { return JSON.stringify(keys.map(k => String(obj?.[k] ?? ""))); }
function withSnapshot(obj, keys) { return { ...obj, _orig: snapshot(obj, keys) }; }
function editorDirty(draft, keys) {
  if (!draft) return false;
  if (draft._orig == null) return true; // no snapshot → assume dirty, never lose edits
  return snapshot(draft, keys) !== draft._orig;
}

function getWeekStart(offset) {
  const d = new Date();
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1 - day);
  d.setDate(d.getDate() + diff + offset * 7);
  d.setHours(0,0,0,0);
  return d;
}

function toISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function getWeekNumber(d) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(),0,1));
  return Math.ceil((((date - yearStart) / 86400000) + 1)/7);
}
function fmtDate(d) {
  if (!d) return "-";
  const [,m,day] = d.split("-");
  return `${parseInt(day)}. ${MONTHS[parseInt(m)-1]}`;
}
function fmtBooked(iso) {
  if (!iso) return "-";
  try { return new Date(iso).toLocaleString("da-DK",{timeZone:"Europe/Copenhagen",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}); }
  catch { return "-"; }
}

function toEmbedUrl(url) {
  const yt = url.match(/(?:youtu\.be\/|[?&]v=)([\w-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return url;
}

const STATUS_LABEL = { confirmed:"Bekræftet", cancelled:"Annulleret", completed:"Udført", pending:"Afventer" };
const STATUS_COLOR = { confirmed:T.accent, cancelled:T.danger, completed:T.accent, pending:T.gold };

function Feedback({ m }) {
  if (!m) return null;
  const ok = m.type === "ok";
  return (
    <div style={{ marginTop:12, display:"flex", alignItems:"center", gap:8, background:ok?T.accentDim:T.dangerDim, border:`1px solid ${ok?T.accentBorder:T.dangerBorder}`, borderRadius:8, padding:"10px 14px", fontSize:13, color:ok?T.accent:T.danger }}>
      {ok
        ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
        : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/></svg>}
      {m.text}
    </div>
  );
}

// ── Main Admin Panel ──────────────────────────────────────────────────────────
export default function AdminPanel() {
  const [secret, setSecret]               = useState("");
  const [authed, setAuthed]               = useState(false);
  const [secretInput, setSecretInput]     = useState("");
  const [tab, setTab]                     = useState("oversigt");

  // Bookings state
  const [bookings, setBookings]           = useState([]);
  const [lastSync, setLastSync]           = useState(null);
  const [newBookingOpen, setNewBookingOpen] = useState(false);
  const [movingBooking, setMovingBooking] = useState(null);
  // Gallery library: search, album filter and multi-select. With more than a
  // handful of images the old bare grid had no way to find or batch anything.
  const [uploadOpen, setUploadOpen]       = useState(false);
  const [galQuery, setGalQuery]           = useState("");
  const [galAlbum, setGalAlbum]           = useState("*");
  const [galSelect, setGalSelect]         = useState(false);
  const [faqQuery, setFaqQuery]           = useState("");
  const [extQuery, setExtQuery]           = useState("");
  const [galSel, setGalSel]               = useState(new Set());
  const [reordering, setReordering]       = useState(false);
  const [remindState, setRemindState]     = useState(null); // {busy} | {sent,skipped,failed}
  const [bLoading, setBLoading]           = useState(false);
  const [bError, setBError]               = useState("");
  const [weekOffset, setWeekOffset]       = useState(0);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [modalState, setModalState]       = useState("idle");

  // Content state
  const [gallery, setGallery]             = useState([]);
  const [videos, setVideos]               = useState([]);
  const [cLoading, setCLoading]           = useState(false);
  const [msg, setMsg]                     = useState(null);
  const [urlInput, setUrlInput]           = useState("");
  const [captionInput, setCaptionInput]   = useState("");
  const [dragOver, setDragOver]           = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [previewItem, setPreviewItem]     = useState(null);
  const [hoveredId, setHoveredId]         = useState(null);
  const [expandedVideoId, setExpandedVideoId] = useState(null);
  const [hoverDropzone, setHoverDropzone] = useState(false);
  const [narrow, setNarrow]               = useState(false);
  const [loginErr, setLoginErr]           = useState("");
  const [nowTime, setNowTime]             = useState(() => new Date());
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [toasts, setToasts]               = useState([]);
  const [navGuard, setNavGuard]           = useState(null);
  const toastIdRef = useRef(0);

  // CMS state — FAQ, Priser, Ekstra
  const [faqItems, setFaqItems]           = useState([]);
  const [extrasItems, setExtrasItems]     = useState([]);
  const [pricesData, setPricesData]       = useState({});
  const [faqNewQda, setFaqNewQda]         = useState("");
  const [faqNewQen, setFaqNewQen]         = useState("");
  const [faqNewAda, setFaqNewAda]         = useState("");
  const [faqNewAen, setFaqNewAen]         = useState("");
  const [extNewNameDa, setExtNewNameDa]   = useState("");
  const [extNewNameEn, setExtNewNameEn]   = useState("");
  const [extNewDescDa, setExtNewDescDa]   = useState("");
  const [extNewDescEn, setExtNewDescEn]   = useState("");
  const [extNewPrice, setExtNewPrice]     = useState("");
  const [priceEdits, setPriceEdits]       = useState({});
  const [editingExt, setEditingExt]       = useState(null);
  const [editingGallery, setEditingGallery] = useState(null);
  const [expandedFaqId, setExpandedFaqId] = useState(null);
  const [faqDrafts, setFaqDrafts]         = useState({});
  const [addFaqOpen, setAddFaqOpen]       = useState(false);
  const [cmsLoading, setCmsLoading]       = useState(false);
  const [cmsMsg, setCmsMsg]               = useState(null);
  const [pricesFromDefault, setPricesFromDefault] = useState(false);

  // Opening hours (manager-editable). `hours` = saved value, `hoursDraft` = edits.
  const [hours, setHours]                 = useState(DEFAULT_HOURS);
  const [hoursDraft, setHoursDraft]       = useState(DEFAULT_HOURS);
  const [hoursPreviewDay, setHoursPreviewDay] = useState(6);
  const [moreOpen, setMoreOpen] = useState(false);
  const [siteSettings, setSiteSettings] = useState(DEFAULT_SETTINGS);
  const [settingsDraft, setSettingsDraft] = useState(DEFAULT_SETTINGS);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [hoursLoading, setHoursLoading]   = useState(false);
  const [hoursSaving, setHoursSaving]     = useState(false);
  const [hoursIsDefault, setHoursIsDefault] = useState(true);
  const [closedDateInput, setClosedDateInput] = useState("");
  const [specialInput, setSpecialInput] = useState({ date:"", open:"10:00", close:"14:00" });
  // Bookings view mode + search (calendar ↔ searchable list)
  const [bookingView, setBookingView]     = useState("kalender");
  const [bookingSearch, setBookingSearch] = useState("");
  const [albumInput, setAlbumInput]               = useState("Enkelt");
  const [galleryAlbum, setGalleryAlbum]           = useState("alle");

  // Før & efter state
  const [beforeAfter, setBeforeAfter]             = useState([]);
  const [baBeforeFile, setBaBeforeFile]           = useState(null);
  const [baAfterFile, setBaAfterFile]             = useState(null);
  const [baBeforeUrl, setBaBeforeUrl]             = useState("");
  const [baAfterUrl, setBaAfterUrl]               = useState("");
  const [baCaption, setBaCaption]                 = useState("");
  const [baLoading, setBaLoading]                 = useState(false);
  const [editingBA, setEditingBA]                 = useState(null);
  const baBeforeRef = useRef();
  const baAfterRef = useRef();

  const fileRef = useRef();
  const todayColRef = useRef();
  const calScrollRef = useRef();

  useEffect(() => {
    const check = () => setNarrow(window.innerWidth < 700);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Update current time every 10 seconds — only when bookings tab is active
  useEffect(() => {
    if (tab !== "bookings") return;
    const id = setInterval(() => setNowTime(new Date()), 10000);
    return () => clearInterval(id);
  }, [tab]);

  // Warn on browser refresh/close when there are unsaved edits (the in-app
  // nav guard only covers tab switches). Reads a ref so it isn't re-bound
  // constantly; the ref is updated every render below.
  const unsavedRef = useRef(false);
  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (!unsavedRef.current) return;
      e.preventDefault();
      e.returnValue = "";
      return "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  // Esc closes the top-most overlay (matches native modal expectations).
  useEffect(() => {
    if (!authed) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (deleteConfirm)       { setDeleteConfirm(null); return; }
      if (navGuard)            { setNavGuard(null); return; }
      if (previewItem)         { setPreviewItem(null); return; }
      if (selectedBooking)     { setSelectedBooking(null); return; }
      if (movingBooking)       { setMovingBooking(null); return; }
      if (editingGallery)      { setEditingGallery(null); return; }
      if (editingExt)          { setEditingExt(null); return; }
      if (editingBA)           { setEditingBA(null); return; }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [authed, deleteConfirm, navGuard, previewItem, selectedBooking, editingGallery, editingExt, editingBA, movingBooking]);

  // Lock background scroll while a full-screen overlay is open.
  useEffect(() => {
    const open = deleteConfirm || navGuard || previewItem || selectedBooking;
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [deleteConfirm, navGuard, previewItem, selectedBooking]);

  // Auto-scroll calendar to today column on mobile
  useEffect(() => {
    if (tab === "bookings" && narrow && calScrollRef.current && todayColRef.current) {
      const container = calScrollRef.current;
      const col = todayColRef.current;
      const offset = col.offsetLeft - container.offsetWidth / 2 + col.offsetWidth / 2;
      container.scrollLeft = Math.max(0, offset);
    }
  }, [tab, narrow, authed]);

  // `silent` skips the spinner and the error banner — used by the background
  // refresh so a poll on a flaky connection never blanks the calendar the
  // manager is looking at.
  const loadBookings = useCallback(async (s, silent = false) => {
    if (!silent) { setBLoading(true); setBError(""); }
    try {
      const r = await fetch("/api/admin/bookings", { headers:{ Authorization:`Bearer ${s}` }, cache:"no-store" });
      if (r.status === 401 || r.status === 403) {
        try { sessionStorage.removeItem("adm"); } catch {}
        setAuthed(false); setSecret(""); setLoginErr("Session udløbet – log ind igen.");
        return;
      }
      if (!r.ok) { if (!silent) setBError("Kunne ikke hente bookinger — prøv igen."); return; }
      const data = await r.json();
      setBookings(data.bookings || []);
      setLastSync(new Date());
    } catch { if (!silent) setBError("Netværksfejl — prøv igen."); }
    finally { if (!silent) setBLoading(false); }
  }, []);

  // Two managers, two phones: without this the calendar on screen silently
  // went stale and a slot could be double-booked by hand. Refresh every 60s
  // while the bookings/dashboard tabs are visible, and immediately whenever
  // the tab regains focus.
  useEffect(() => {
    if (!authed || !secret) return;
    if (tab !== "bookings" && tab !== "oversigt") return;
    const refresh = () => { if (document.visibilityState === "visible") loadBookings(secret, true); };
    const id = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", refresh); window.removeEventListener("focus", refresh); };
  }, [authed, secret, tab, loadBookings]);

  const loadHours = useCallback(async (s) => {
    setHoursLoading(true);
    try {
      const r = await fetch("/api/admin/content?type=hours", { headers:{ Authorization:`Bearer ${s}` } });
      if (r.ok) {
        const data = await r.json();
        const h = normalizeHours(data.hours);
        setHours(h); setHoursDraft(h); setHoursIsDefault(!!data.isDefault);
      }
    } catch {}
    finally { setHoursLoading(false); }
  }, []);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("adm");
      // sessionStorage is browser-only, so this cannot move into the initial
      // state without a hydration mismatch — restoring the session on mount is
      // the intended one-off cascade here.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) { setSecret(saved); setAuthed(true); loadBookings(saved); loadHours(saved); }
    } catch {}
  }, [loadBookings, loadHours]);

  const [loggingIn, setLoggingIn] = useState(false);
  async function login(e) {
    e.preventDefault();
    if (loggingIn) return;
    setLoggingIn(true); setLoginErr("");
    try {
      const r = await fetch("/api/admin/bookings", { headers:{ Authorization:`Bearer ${secretInput}` } });
      if (r.ok) {
        try { sessionStorage.setItem("adm", secretInput); } catch {}
        const data = await r.json();
        setBookings(data.bookings || []); setLastSync(new Date());
        setSecret(secretInput); setAuthed(true);
        loadHours(secretInput);
      } else if (r.status === 401 || r.status === 403) {
        setLoginErr("Forkert adgangskode");
      } else if (r.status === 429) {
        setLoginErr("For mange forkerte forsøg — login er spærret i 15 minutter af sikkerhedshensyn.");
      } else {
        setLoginErr("Serverfejl — prøv igen om lidt.");
      }
    } catch { setLoginErr("Netværksfejl — tjek din forbindelse."); }
    finally { setLoggingIn(false); }
  }
  function logout() {
    try { sessionStorage.removeItem("adm"); } catch {}
    setAuthed(false); setSecret(""); setSecretInput(""); setBookings([]);
  }

  async function fetchContent(type) {
    const res = await fetch(`/api/admin/content?type=${type}`, { headers:{ Authorization:`Bearer ${secret}` } });
    if (res.status === 401 || res.status === 403) {
      // Stored secret is stale/rotated — drop it and force re-login instead of
      // showing empty lists that invite a re-seed.
      try { sessionStorage.removeItem("adm"); } catch {}
      setAuthed(false); setSecret(""); setLoginErr("Session udløbet – log ind igen.");
      return;
    }
    if (!res.ok) { addToast("err", "Kunne ikke hente data — prøv igen"); return; }
    const data = await res.json();
    if (type === "gallery")  setGallery(data.items || []);
    else if (type === "videos")  setVideos(data.items || []);
    else if (type === "faq")     setFaqItems(data.items || []);
    else if (type === "extras")  setExtrasItems(data.items || []);
    else if (type === "beforeafter") setBeforeAfter(data.items || []);
    else if (type === "packages") {
      const hasPrices = data.prices && Object.keys(data.prices).length > 0;
      const prices = hasPrices ? data.prices : DEFAULT_PRICES;
      setPricesData(prices);
      setPriceEdits(prices);
      setPricesFromDefault(!hasPrices);
    }
  }

  async function saveHours() {
    if (hoursSaving) return;
    setHoursSaving(true);
    try {
      const r = await fetch("/api/admin/content", {
        method:"POST",
        headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" },
        body: JSON.stringify({ type:"hours", hours: hoursDraft }),
      });
      if (r.ok) {
        const data = await r.json();
        const h = normalizeHours(data.hours);
        setHours(h); setHoursDraft(h); setHoursIsDefault(false);
        addToast("ok", "Åbningstider gemt");
      } else if (r.status === 401 || r.status === 403) {
        try { sessionStorage.removeItem("adm"); } catch {}
        setAuthed(false); setSecret(""); setLoginErr("Session udløbet – log ind igen.");
      } else {
        addToast("err", "Kunne ikke gemme — prøv igen");
      }
    } catch { addToast("err", "Netværksfejl — prøv igen"); }
    finally { setHoursSaving(false); }
  }

  // Data fetch on tab change: fetchContent is async and only sets state after
  // the request resolves, so the lint rule's cascading-render concern doesn't
  // apply here.
  // The New-booking dialog quotes a price from the same data the website uses,
  // so pull prices + extras once at login rather than only when those CMS tabs
  // happen to be visited.
  useEffect(() => {
    if (!authed || !secret) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchContent("packages");
    fetchContent("extras");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed, secret]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (authed && (tab === "gallery" || tab === "videos")) fetchContent(tab);
    if (authed && tab === "faq")      fetchContent("faq");
    if (authed && tab === "settings" && !settingsLoaded) {
      fetch("/api/admin/content?type=settings", { headers:{ Authorization:`Bearer ${secret}` } })
        .then(r => r.ok ? r.json() : null)
        .then(d => { if (d) { const v = normalizeSettings(d.settings); setSiteSettings(v); setSettingsDraft(v); setSettingsLoaded(true); } })
        .catch(() => {});
    }
    if (authed && tab === "extras")   fetchContent("extras");
    if (authed && tab === "priser")   fetchContent("packages");
    if (authed && tab === "beforeafter") fetchContent("beforeafter");
  }, [authed, tab]);

  async function addUrl(type) {
    if (!urlInput.trim()) return;
    setCLoading(true); setMsg(null);
    const res = await fetch("/api/admin/content", {
      method:"POST",
      headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" },
      body: JSON.stringify({ type, url:urlInput.trim(), caption:captionInput, title:captionInput, album: type === "gallery" ? albumInput : undefined }),
    });
    const data = await res.json().catch(() => ({}));
    setCLoading(false);
    if (authFailed(res.status)) return;
    if (data.ok) { addToast("ok", "Tilføjet!"); setUrlInput(""); setCaptionInput(""); fetchContent(type); }
    else addToast("err", "Fejl – prøv igen");
  }

  function uploadFile(file, type) {
    if (!file) return;
    setUploadProgress(0); setMsg(null);
    const form = new FormData();
    form.append("file", file); form.append("type", type); form.append("caption", captionInput); if (type === "gallery" && albumInput) form.append("album", albumInput);
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) setUploadProgress(Math.round((e.loaded/e.total)*100)); };
    xhr.onload = () => {
      let data; try { data = JSON.parse(xhr.responseText); } catch { data = {}; }
      setUploadProgress(null);
      if (authFailed(xhr.status)) return;
      if (data.ok) { addToast("ok", "Uploadet!"); setCaptionInput(""); fetchContent(type); }
      else addToast("err", data.message || data.error || "Upload fejlede");
    };
    xhr.onerror = () => { setUploadProgress(null); addToast("err", "Netværksfejl"); };
    xhr.open("POST", "/api/admin/content");
    xhr.setRequestHeader("Authorization", `Bearer ${secret}`);
    xhr.send(form);
  }

  function promptDelete(label, fn) {
    setDeleteConfirm({ label, onConfirm: fn });
  }

  function addToast(type, text) {
    const id = ++toastIdRef.current;
    setToasts(prev => [...prev, { id, type, text }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }

  // Stale/rotated secret → force re-login instead of opaque write failures.
  // Returns true when the response was an auth failure (caller should stop).
  function authFailed(status) {
    if (status !== 401 && status !== 403) return false;
    try { sessionStorage.removeItem("adm"); } catch {}
    setAuthed(false); setSecret(""); setLoginErr("Session udløbet – log ind igen.");
    return true;
  }

  async function deleteItem(type, id, blobUrl) {
    try {
      const res = await fetch("/api/admin/content", {
        method:"DELETE",
        headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" },
        body: JSON.stringify({ type, id, blobUrl:blobUrl||null }),
      });
      if (authFailed(res.status)) return;
      if (!res.ok) { addToast("err", "Sletning fejlede – prøv igen"); return; }
      addToast("ok", "Slettet");
      fetchContent(type);
    } catch { addToast("err", "Netværksfejl"); }
  }

  async function uploadBeforeAfter() {
    if (!baBeforeFile || !baAfterFile) return;
    setBaLoading(true); setMsg(null);
    try {
      const form = new FormData();
      form.append("type", "beforeafter");
      form.append("before", baBeforeFile);
      form.append("after", baAfterFile);
      form.append("caption", baCaption);
      const res = await fetch("/api/admin/content", {
        method:"POST",
        headers:{ Authorization:`Bearer ${secret}` },
        body: form,
      });
      const data = await res.json();
      if (data.ok) {
        addToast("ok", "Uploadet!");
        setBaBeforeFile(null); setBaAfterFile(null); setBaCaption("");
        if (baBeforeRef.current) baBeforeRef.current.value = "";
        if (baAfterRef.current) baAfterRef.current.value = "";
        fetchContent("beforeafter");
      } else addToast("err", data.message || data.error || "Upload fejlede");
    } catch { addToast("err", "Netværksfejl"); }
    finally { setBaLoading(false); }
  }

  async function addBeforeAfterUrl() {
    if (!baBeforeUrl.trim() || !baAfterUrl.trim()) return;
    setBaLoading(true); setMsg(null);
    try {
      const res = await fetch("/api/admin/content", {
        method:"POST",
        headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" },
        body: JSON.stringify({ type:"beforeafter", before:baBeforeUrl.trim(), after:baAfterUrl.trim(), caption:baCaption }),
      });
      const data = await res.json();
      if (data.ok) {
        addToast("ok", "Tilføjet!");
        setBaBeforeUrl(""); setBaAfterUrl(""); setBaCaption("");
        fetchContent("beforeafter");
      } else addToast("err", data.error || "Fejl – prøv igen");
    } catch { addToast("err", "Netværksfejl"); }
    finally { setBaLoading(false); }
  }

  async function saveBeforeAfterCaption(id) {
    setBaLoading(true); setMsg(null);
    try {
      const res = await fetch("/api/admin/content", {
        method:"PUT",
        headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" },
        body: JSON.stringify({ type:"beforeafter", id, item:{ caption:editingBA?.caption||"" } }),
      });
      if (authFailed(res.status)) return;
      const data = await res.json().catch(() => ({}));
      if (data.ok) { addToast("ok", "Gemt!"); setEditingBA(null); fetchContent("beforeafter"); }
      else addToast("err", "Fejl – prøv igen");
    } catch { setMsg({ type:"err", text:"Netværksfejl" }); }
    finally { setBaLoading(false); }
  }

  async function deleteBeforeAfter(item) {
    try {
      const res = await fetch("/api/admin/content", {
        method:"DELETE",
        headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" },
        body: JSON.stringify({ type:"beforeafter", id:item.id, blobUrls: item.source === "upload" ? [item.before, item.after] : undefined }),
      });
      if (!res.ok) { addToast("err", "Sletning fejlede – prøv igen"); return; }
      addToast("ok", "Slettet");
      fetchContent("beforeafter");
    } catch { addToast("err", "Netværksfejl"); }
  }

  function onDrop(e, type) {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) uploadFile(file, type);
  }

  // ── LOGIN ──────────────────────────────────────────────────────────────────
  if (!authed) return (
    <div style={{ minHeight:"100dvh", display:"flex", alignItems:"center", justifyContent:"center", background:T.bg0, fontFamily:FF, padding:16 }}>
      <div style={{ width:"100%", maxWidth:380 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:32, justifyContent:"center" }}>
          <div style={{ width:40, height:40, background:T.accent, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={T.bg0} strokeWidth="2.5" strokeLinecap="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          </div>
          <span style={{ color:T.t1, fontWeight:800, fontSize:17, letterSpacing:"-.3px" }}>EliteVask <span style={{ color:T.t3, fontWeight:500 }}>Admin</span></span>
        </div>
        <div style={{ background:T.bg1, border:`1px solid ${T.accentBorder}`, borderRadius:20, padding:32, boxShadow:T.shadowL }}>
          <h1 style={{ color:T.t1, fontSize:20, fontWeight:800, margin:"0 0 4px", letterSpacing:"-.3px" }}>Log ind</h1>
          <p style={{ color:T.t3, fontSize:13, margin:"0 0 24px" }}>Administrer bookinger og indhold</p>
          <form onSubmit={login}>
            <input style={{ width:"100%", padding:"13px 16px", borderRadius:10, border:`1px solid ${T.border}`, background:T.bg0, color:T.t1, fontSize:16, boxSizing:"border-box", marginBottom:12, outline:"none", fontFamily:FF }}
              type="password" placeholder="Adgangskode" value={secretInput}
              onChange={e => { setSecretInput(e.target.value); setLoginErr(""); }} autoFocus />
            <button disabled={loggingIn||!secretInput} style={{ width:"100%", padding:13, background:T.accent, color:T.bg0, border:"none", borderRadius:10, fontWeight:800, fontSize:15, cursor:(loggingIn||!secretInput)?"default":"pointer", opacity:(loggingIn||!secretInput)?.6:1, fontFamily:FF, display:"flex", alignItems:"center", justifyContent:"center", gap:8 }} type="submit">
              {loggingIn && <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ animation:"admSpin .7s linear infinite" }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>}
              {loggingIn ? "Logger ind…" : "Log ind"}
            </button>
          </form>
          {loginErr && (
            <div style={{ marginTop:12, display:"flex", alignItems:"center", gap:8, background:T.dangerDim, border:`1px solid ${T.dangerBorder}`, borderRadius:8, padding:"10px 14px", fontSize:13, color:T.danger }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {loginErr}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // ── HELPERS ────────────────────────────────────────────────────────────────
  const activeBookings    = bookings.filter(b => b.status !== "cancelled").length;
  const cancelledBookings = bookings.filter(b => b.status === "cancelled").length;

  const navItem = (id, label, icon, badge) => {
    const active = tab === id;
    return (
      <button onClick={() => {
          if (tab === id) return; // clicking the active tab must never wipe in-progress edits
          if (hasUnsaved) { setNavGuard({ pendingTab: id }); return; }
          setTab(id); setMsg(null); setUrlInput(""); setCmsMsg(null); setExpandedFaqId(null); setFaqDrafts({}); setAddFaqOpen(false); setEditingExt(null); setEditingGallery(null);
        }}
        onMouseEnter={e => { if (!active) { e.currentTarget.style.background = "rgba(255,255,255,.04)"; e.currentTarget.style.color = T.t2; } }}
        onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.t3; } }}
        style={{ position:"relative", display:"flex", alignItems:"center", gap:9, width:"100%", padding:"8px 10px", borderRadius:8, fontSize:13, fontWeight:active?700:500, color:active?T.accent:T.t3,
          background:active?"linear-gradient(90deg, rgba(55,210,120,.16), rgba(55,210,120,.05))":"transparent",
          border:"none", cursor:"pointer", fontFamily:FF, textAlign:"left", transition:"background .14s, color .14s", marginBottom:2 }}>
        {/* Active rail — a fill alone reads as a hover state, not a location. */}
        <span style={{ position:"absolute", left:0, top:7, bottom:7, width:2.5, borderRadius:2, background:active?T.accent:"transparent", boxShadow:active?`0 0 8px ${T.accent}`:"none" }} />
        <span style={{ opacity: active ? 1 : 0.65, display:"flex" }}>{icon}</span>
        <span style={{ flex:1 }}>{label}</span>
        {badge != null && <span style={{ fontSize:10, fontWeight:700, background:active?"rgba(55,210,120,.25)":"rgba(255,255,255,.06)", color:active?T.accent:T.t4, borderRadius:10, padding:"1px 6px", minWidth:16, textAlign:"center" }}>{badge}</span>}
      </button>
    );
  };

  const sectionLabel = (text) => (
    <p style={{ fontSize:9.5, letterSpacing:1.5, fontWeight:600, color:T.t4, textTransform:"uppercase", margin:"0 0 4px", padding:"0 9px" }}>{text}</p>
  );


  const icons = {
    bookings: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2.5"/><path d="M16 2v4M8 2v4"/><path d="M3 10h18"/></svg>,
    gallery:  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="8.5" cy="8.5" r="1.5"/></svg>,
    videos:   <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="14" height="12" rx="2.5"/><path d="M16 10l5-3v10l-5-3V10z"/></svg>,
    faq:      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    priser:   <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>,
    extras:   <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>,
    beforeafter: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="11" height="14" rx="2"/><rect x="11" y="5" width="11" height="14" rx="2"/><line x1="12" y1="3" x2="12" y2="21"/></svg>,
    refresh:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 11-9-9c2.52 0 4.8.99 6.48 2.59L21 8"/><path d="M21 3v5h-5"/></svg>,
    settings: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>,
    hours:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    reviews: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2 15 9l7 .5-5.5 4.5L18 21l-6-3.8L6 21l1.5-7L2 9.5 9 9Z"/></svg>,
    customers: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
    dashboard: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>,
  };

  // Small icons used by the dashboard tiles and quick actions.
  const ICO = {
    today: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>,
    week:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>,
    gauge: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 17a9 9 0 0118 0"/><path d="M12 17l4.5-4.5"/></svg>,
    coin:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><path d="M15 9.5A2.5 2.5 0 0012.5 8h-1a2.5 2.5 0 000 5h1a2.5 2.5 0 010 5h-1A2.5 2.5 0 019 15.5"/><path d="M12 6.5v11"/></svg>,
    plus:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  };

  const faqShown = (() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return faqItems;
    const txt = (v) => (typeof v === "string" ? v : `${v?.da || ""} ${v?.en || ""}`).toLowerCase();
    return faqItems.filter(f => txt(f.q).includes(q) || txt(f.a).includes(q));
  })();
  const extShown = (() => {
    const q = extQuery.trim().toLowerCase();
    if (!q) return extrasItems;
    const txt = (v) => (typeof v === "string" ? v : `${v?.da || ""} ${v?.en || ""}`).toLowerCase();
    return extrasItems.filter(e => txt(e.name).includes(q) || txt(e.desc).includes(q));
  })();

  // ── Gallery library helpers ──
  const galAlbums = [...new Set(gallery.map(g => g.album || "Enkelt"))].sort();
  const galFiltered = gallery.filter(g => {
    if (galAlbum !== "*" && (g.album || "Enkelt") !== galAlbum) return false;
    const q = galQuery.trim().toLowerCase();
    return !q || (g.caption || "").toLowerCase().includes(q) || (g.album || "").toLowerCase().includes(q);
  });
  const toggleGalSel = (id) => setGalSel(prev => {
    const n = new Set(prev);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  });

  async function bulkDeleteGallery() {
    const ids = [...galSel];
    if (!ids.length) return;
    try {
      const r = await fetch("/api/admin/content", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
        body: JSON.stringify({ type: "gallery", ids }),
      });
      if (authFailed(r.status)) return;
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.ok) { addToast("err", "Sletning fejlede"); return; }
      addToast("ok", `${d.deleted ?? ids.length} slettet`);
      setGalSel(new Set()); setGalSelect(false);
      fetchContent("gallery");
    } catch { addToast("err", "Netværksfejl"); }
  }

  async function bulkAlbum(album) {
    const ids = [...galSel];
    if (!ids.length) return;
    try {
      const r = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
        body: JSON.stringify({ type: "gallery", ids, album }),
      });
      if (authFailed(r.status)) return;
      if (!r.ok) { addToast("err", "Flytning fejlede"); return; }
      addToast("ok", `${ids.length} flyttet til ${album}`);
      setGalSel(new Set()); setGalSelect(false);
      fetchContent("gallery");
    } catch { addToast("err", "Netværksfejl"); }
  }

  /* Reorder within the FULL collection, not the filtered view: nudging an item
     while a filter is on must move it past its real neighbour, otherwise the
     order the visitor sees jumps unpredictably. */
  async function reorder(type, list, setList, id, dir) {
    if (reordering) return;
    const from = list.findIndex(i => i.id === id);
    const to = from + dir;
    if (from < 0 || to < 0 || to >= list.length) return;
    const next = moveInArray(list, from, to);
    setList(next);                       // optimistic
    setReordering(true);
    try {
      const r = await persistOrder(secret, type, next.map(i => i.id));
      if (authFailed(r.status)) return;
      if (!r.ok) { setList(list); addToast("err", "Rækkefølgen blev ikke gemt"); }
    } catch { setList(list); addToast("err", "Netværksfejl"); }
    finally { setReordering(false); }
  }

  // ── MAIN RENDER ────────────────────────────────────────────────────────────
  const hasPriceChanges = JSON.stringify(priceEdits) !== JSON.stringify(pricesData);
  const hoursDirty = JSON.stringify(hoursDraft) !== JSON.stringify(hours);
  // "Dirty" must mean *changed*, not merely *open*. Comparing each editor's
  // draft with the snapshot taken when it was opened means simply clicking
  // Rediger (or typing and undoing) no longer triggers the leave-warning.
  const faqDirty = Object.keys(faqDrafts).some(id => {
    const item = faqItems.find(i => i.id === id);
    if (!item) return true;
    const d = faqDrafts[id];
    return (d.qDa||"") !== (item.q?.da||item.q||"") || (d.qEn||"") !== (item.q?.en||item.qEn||"")
        || (d.aDa||"") !== (item.a?.da||item.a||"") || (d.aEn||"") !== (item.a?.en||item.aEn||"");
  });
  const settingsDirty = JSON.stringify(settingsDraft) !== JSON.stringify(siteSettings);
  const hasUnsaved = settingsDirty || faqDirty || hasPriceChanges || editorDirty(editingExt, EXT_KEYS)
    || editorDirty(editingGallery, GAL_KEYS) || editorDirty(editingBA, BA_KEYS) || hoursDirty;
  unsavedRef.current = hasUnsaved;

  return (
    <div style={{ minHeight:"100dvh", background:T.bg0, fontFamily:FF, color:T.t2 }}>
      {/* Keyframes are the one thing inline styles cannot express. Scoped to
          the admin page so the public stylesheet stays untouched. */}
      <style>{`@keyframes evShimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
        .ev-thumb > span[data-fallback]{opacity:0}
        .ev-thumb[data-broken="1"] > span[data-fallback]{opacity:1}`}</style>

      {/* TOP BAR */}
      <div style={{ height:52, background:"rgba(8,17,10,.92)", backdropFilter:"blur(12px)", borderBottom:`1px solid ${T.border}`, display:"flex", alignItems:"center", padding:"0 20px", gap:12, position:"sticky", top:0, zIndex:100 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <div style={{ width:26, height:26, background:T.accent, borderRadius:6, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.bg0} strokeWidth="2.5" strokeLinecap="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>
          </div>
          <span style={{ color:T.t1, fontWeight:800, fontSize:15, letterSpacing:"-.2px" }}>EliteVask</span>
          <span style={{ color:T.t4, fontSize:14 }}>·</span>
          <span style={{ color:T.t2, fontSize:14 }}>Admin</span>
        </div>
        <div style={{ flex:1 }}/>
        {(tab === "bookings" || tab === "oversigt") && lastSync && !narrow && (
          <span style={{ color:T.t4, fontSize:11, whiteSpace:"nowrap" }}>
            Opdateret {new Intl.DateTimeFormat("da-DK",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Copenhagen"}).format(lastSync)}
          </span>
        )}
        {(tab === "bookings" || tab === "oversigt") && (
          <button onClick={() => loadBookings(secret)} disabled={bLoading}
            title="Opdaterer automatisk hvert minut"
            style={{ display:"flex", alignItems:"center", gap:6, padding:"7px 14px", minHeight:44, justifyContent:"center", background:T.accentDim, border:`1px solid ${T.accentBorder}`, borderRadius:8, color:T.accent, fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:FF }}>
            {icons.refresh} {bLoading ? "…" : "Opdater"}
          </button>
        )}
        <button onClick={() => { if (hasUnsaved) { setNavGuard({ pendingTab: tab, logout: true }); } else logout(); }}
          title="Log ud"
          style={{ display:"flex", alignItems:"center", gap:6, padding:"7px 12px", minHeight:44, justifyContent:"center", background:"transparent", border:`1px solid ${T.border}`, borderRadius:8, color:T.t3, fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:FF }}
          onMouseEnter={e=>{e.currentTarget.style.color=T.danger;e.currentTarget.style.borderColor=T.dangerBorder;}}
          onMouseLeave={e=>{e.currentTarget.style.color=T.t3;e.currentTarget.style.borderColor=T.border;}}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          <span style={{ display: narrow ? "none" : "inline" }}>Log ud</span>
        </button>
      </div>

      {/* UNSAVED CHANGES BANNER */}
      {hasUnsaved && (
        <div style={{ background:"rgba(212,175,55,.1)", borderBottom:`1px solid rgba(212,175,55,.22)`, padding:"8px 20px", display:"flex", alignItems:"center", gap:8, fontSize:13 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.gold} strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <span style={{ color:T.gold, fontWeight:600 }}>Du har ugemte ændringer</span>
          <span style={{ color:"rgba(212,175,55,.55)", fontSize:12 }}>— husk at trykke Gem</span>
        </div>
      )}

      {/* LAYOUT */}
      <div style={{ display: narrow ? "block" : "grid", gridTemplateColumns:"220px 1fr", minHeight:"calc(100dvh - 52px)" }}>

        {/* SIDEBAR */}
        {!narrow ? (
          <aside style={{ background:T.bg0, borderRight:`1px solid ${T.border}`, padding:"24px 12px", position:"sticky", top:52, height:"calc(100dvh - 52px)", overflowY:"auto", boxSizing:"border-box" }}>
            {sectionLabel("Navigation")}
            {navItem("oversigt", "Oversigt", icons.dashboard)}
            {navItem("bookings", "Bookinger", icons.bookings, activeBookings || undefined)}
            {navItem("kunder", "Kunder", icons.customers)}
            {navItem("hours", "Åbningstider", icons.hours)}
            {navItem("settings", "Indstillinger", icons.settings)}
            <div style={{ height:1, background:T.border, margin:"14px 4px" }}/>
            {sectionLabel("Indhold")}
            {navItem("gallery", "Galleri", icons.gallery, gallery.length || undefined)}
            {navItem("videos",  "Videoer",  icons.videos,  videos.length  || undefined)}
            {navItem("beforeafter", "Før & efter", icons.beforeafter, beforeAfter.length || undefined)}
            <div style={{ height:1, background:T.border, margin:"14px 4px" }}/>
            {sectionLabel("CMS")}
            {navItem("reviews", "Anmeldelser", icons.reviews)}
            {navItem("faq",    "FAQ",    icons.faq,    faqItems.length   || undefined)}
            {navItem("priser", "Priser", icons.priser)}
            {navItem("extras", "Ekstra", icons.extras, extrasItems.length || undefined)}
            <div style={{ height:1, background:T.border, margin:"14px 4px" }}/>
            <p style={{ fontSize:11, color:T.t4, padding:"0 10px", margin:0 }}>Session aktiv</p>
          </aside>
        ) : (() => {
          // Phone: a fixed bottom tab bar with the four daily jobs + "Mere",
          // instead of a sideways-scrolling strip where half the sections
          // were off-screen.
          const goTab = (id) => {
            setMoreOpen(false);
            if (tab === id) return; // never wipe edits on same-tab click
            if (hasUnsaved) { setNavGuard({ pendingTab: id }); return; }
            setTab(id); setMsg(null); setUrlInput(""); setCmsMsg(null); setExpandedFaqId(null); setFaqDrafts({}); setAddFaqOpen(false); setEditingExt(null); setEditingGallery(null);
          };
          const MAIN = [["oversigt","Oversigt",icons.dashboard],["bookings","Bookinger",icons.bookings],["kunder","Kunder",icons.customers],["hours","Tider",icons.hours]];
          const MORE = [["gallery","Galleri",icons.gallery],["videos","Videoer",icons.videos],["beforeafter","Før & efter",icons.beforeafter],["reviews","Anmeldelser",icons.reviews],["faq","FAQ",icons.faq],["priser","Priser",icons.priser],["extras","Ekstra",icons.extras],["settings","Indstillinger",icons.settings]];
          const inMore = MORE.some(([id]) => id === tab);
          const tabBtn = (id, label, icon, on, onClick) => (
            <button key={id} type="button" onClick={onClick} aria-current={on ? "page" : undefined}
              style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:3, minHeight:56, background:"transparent", border:"none", color:on?T.accent:T.t3, fontSize:10.5, fontWeight:700, cursor:"pointer", fontFamily:FF, position:"relative" }}>
              {on && <span style={{ position:"absolute", top:0, left:"28%", right:"28%", height:2.5, borderRadius:2, background:T.accent }} />}
              <span style={{ display:"flex" }}>{icon}</span>{label}
            </button>
          );
          return (
            <>
              <nav aria-label="Admin" style={{ position:"fixed", left:0, right:0, bottom:0, zIndex:400, display:"flex", background:"rgba(8,17,10,.92)", WebkitBackdropFilter:"blur(18px)", backdropFilter:"blur(18px)", borderTop:`1px solid ${T.border}`, paddingBottom:"env(safe-area-inset-bottom)" }}>
                {MAIN.map(([id,label,icon]) => tabBtn(id, label, icon, tab === id && !moreOpen, () => goTab(id)))}
                {tabBtn("more", "Mere", <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/></svg>, inMore || moreOpen, () => setMoreOpen(o => !o))}
              </nav>
              {moreOpen && (
                <div onClick={() => setMoreOpen(false)} style={{ position:"fixed", inset:0, zIndex:390, background:"rgba(0,0,0,.55)" }}>
                  <div onClick={e => e.stopPropagation()} style={{ position:"absolute", left:10, right:10, bottom:"calc(66px + env(safe-area-inset-bottom))", background:T.bg1, border:`1px solid ${T.border}`, borderRadius:18, padding:14, boxShadow:T.shadowL }}>
                    <p style={{ fontSize:10, letterSpacing:1.6, fontWeight:700, color:T.t3, textTransform:"uppercase", margin:"2px 4px 10px" }}>Indhold & hjemmeside</p>
                    <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8 }}>
                      {MORE.map(([id,label,icon]) => (
                        <button key={id} type="button" onClick={() => goTab(id)}
                          style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:6, padding:"14px 6px", minHeight:72, borderRadius:12, border:`1px solid ${tab===id?T.accentBorder:T.border}`, background:tab===id?T.accentDim:T.bg0, color:tab===id?T.accent:T.t2, fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:FF }}>
                          <span style={{ display:"flex" }}>{icon}</span>{label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          );
        })()}

        {/* MAIN CONTENT */}
        <div style={{ padding: narrow ? "16px 12px calc(84px + env(safe-area-inset-bottom))" : "28px 28px", boxSizing:"border-box", minWidth:0, overflow:"hidden" }}>

          {/* Page title + badge */}
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:28, flexWrap:"wrap" }}>
            <h1 style={{ fontSize:22, fontWeight:800, color:T.t1, margin:0, letterSpacing:"-.3px" }}>
              {tab === "oversigt" ? "Oversigt" : tab === "bookings" ? "Bookinger" : tab === "kunder" ? "Kunder" : tab === "reviews" ? "Anmeldelser" : tab === "hours" ? "Åbningstider" : tab === "settings" ? "Indstillinger" : tab === "gallery" ? "Galleri" : tab === "videos" ? "Videoer" : tab === "beforeafter" ? "Før & efter" : tab === "faq" ? "FAQ" : tab === "priser" ? "Priser" : "Ekstra ydelser"}
            </h1>
            <span style={{ background:T.accentDim, color:T.accent, borderRadius:20, padding:"3px 12px", fontSize:12, fontWeight:700 }}>
              {tab === "oversigt" ? new Intl.DateTimeFormat("da-DK",{ weekday:"long", day:"numeric", month:"long", timeZone:"Europe/Copenhagen" }).format(new Date()) : tab === "bookings" ? `${activeBookings} aktive` : tab === "kunder" ? "Kundekartotek" : tab === "reviews" ? "Kundecitater" : tab === "hours" ? hoursSummary(hours, "da") : tab === "settings" ? (settingsDirty ? "Ugemte ændringer" : "Kontakt & tekster") : tab === "gallery" ? `${gallery.length + DEFAULT_ALBUM.length} billeder på siden` : tab === "videos" ? `${videos.length} ${videos.length===1?"video":"videoer"}` : tab === "beforeafter" ? `${beforeAfter.length + DEFAULT_BEFORE_AFTER.length} par på siden` : tab === "faq" ? (faqItems.length ? `${faqItems.length} spørgsmål` : `${DEFAULT_FAQ.length} standardspørgsmål`) : tab === "priser" ? "Prismatrix" : (extrasItems.length ? `${extrasItems.length} ydelser` : `${DEFAULT_EXTRAS.length} standardydelser`)}
            </span>
            {(tab === "oversigt" || tab === "bookings") && (
              <>
                <div style={{ flex:1 }}/>
                <button onClick={() => setNewBookingOpen(true)} title="Opret en booking for en kunde der ringer"
                  style={{ display:"flex", alignItems:"center", gap:7, padding:"9px 16px", background:T.accent, color:T.bg0, border:"none", borderRadius:9, fontWeight:800, fontSize:13, cursor:"pointer", fontFamily:FF, whiteSpace:"nowrap", flexShrink:0 }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  {narrow ? "Ny" : "Ny booking"}
                </button>
              </>
            )}
          </div>

          {/* ── OVERSIGT (dashboard) ── */}
          {tab === "oversigt" && (() => {
            const todayISO = new Intl.DateTimeFormat("sv-SE", { timeZone:"Europe/Copenhagen" }).format(new Date());
            const active = bookings.filter(b => b.status !== "cancelled");
            const todays = active.filter(b => b.date === todayISO).sort((a,z)=>(a.time||"").localeCompare(z.time||""));
            const next7ISO = Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+1+i);return new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Copenhagen"}).format(d);});
            const upcoming = active.filter(b => b.date > todayISO).sort((a,z)=>(a.date+a.time).localeCompare(z.date+z.time));
            const week7 = active.filter(b => next7ISO.includes(b.date));
            const parseKr = (p) => { const n = parseInt(String(p||"").replace(/[^\d]/g,""),10); return Number.isFinite(n)?n:0; };
            const revenue7 = todays.concat(week7).reduce((s,b)=>s+parseKr(b.price),0);
            const upcomingClosed = (hours.closedDates||[]).filter(d => d >= todayISO).slice(0,6);
            // 30-day window vs the 30 before it, so the revenue tile says
            // whether the month is actually going well.
            const dayShift = (n) => new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Copenhagen"}).format(new Date(Date.now()+n*86400000));
            const d30 = dayShift(-30), d60 = dayShift(-60);
            const krOf = (p) => { const n = parseInt(String(p||"").replace(/[^\d]/g,""),10); return Number.isFinite(n)?n:0; };
            const sumIn = (from,to) => active.filter(b => b.date > from && b.date <= to).reduce((s,b)=>s+krOf(b.price),0);
            const rev30 = sumIn(d30, todayISO), revPrev = sumIn(d60, d30);
            const revDelta = revPrev ? Math.round(((rev30 - revPrev) / revPrev) * 100) : null;
            // Package mix over the next 30 days — where the money comes from.
            const mixSource = active.filter(b => b.date >= todayISO);
            const mix = ["guld","hele","indv","udv"].map(id => ({
              id, label: PKG_LABELS_ADMIN[id],
              n: mixSource.filter(b => (b.pkgId || Object.keys(PKG_LABELS_ADMIN).find(k=>PKG_LABELS_ADMIN[k]===b.pkg)) === id).length,
            })).filter(x => x.n > 0);
            const mixTotal = mix.reduce((s,x)=>s+x.n,0) || 1;
            const occupancy = (() => {
              // How much of the next 7 open days is already sold.
              // Each day has its own window, so capacity is summed per day.
              const days = Array.from({length:7},(_,i)=>dayShift(i)).filter(d => !isClosedDayAdmin(hours, d));
              const capacity = days.reduce((s, d) => s + buildSlotTimes(hours, d).length, 0);
              if (!days.length || !capacity) return null;
              const used = active.filter(b => days.includes(b.date)).reduce((s,b)=>s+(b.slotsNeeded || (b.slots||[]).length || 0),0);
              return Math.min(100, Math.round((used / capacity) * 100));
            })();
            const endTimeOf = (b) => {
              if (!b.time) return "";
              const [h,m] = b.time.split(":").map(Number);
              const CAR_MIN = { lille:120, mellem:180, stor:240, varebil:180 };
              const dur = b.durationMin || (b.slotsNeeded ? b.slotsNeeded*30 : (CAR_MIN[b.carId] || 180));
              const e = h*60+(m||0)+dur;
              return `${String(Math.floor(e/60)).padStart(2,"0")}:${String(e%60).padStart(2,"0")}`;
            };
            // A bare number says nothing about whether the week is good. Each
            // tile carries its own icon and, where it means something, how it
            // compares with the period before.
            const stat = (label, value, icon, tone, delta) => (
              <div style={{ ...surface(tone === "accent"), padding:"17px 19px", display:"flex", flexDirection:"column", gap:2, minWidth:0 }}>
                <div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:5 }}>
                  <span style={{ display:"flex", color: tone === "gold" ? T.gold : tone === "accent" ? T.accent : T.t3, opacity:.9 }}>{icon}</span>
                  <span style={{ fontSize:10.5, letterSpacing:.9, textTransform:"uppercase", color:T.t3, fontWeight:700 }}>{label}</span>
                </div>
                <div style={{ fontSize:27, lineHeight:1.05, fontWeight:800, letterSpacing:"-.8px", fontVariantNumeric:"tabular-nums",
                  color: tone === "gold" ? T.gold : tone === "accent" ? T.accent : T.t1 }}>{value}</div>
                {delta != null && (
                  <div style={{ fontSize:11.5, fontWeight:600, marginTop:3, color: delta > 0 ? T.accent : delta < 0 ? T.amber : T.t4 }}>
                    {delta > 0 ? "▲" : delta < 0 ? "▼" : "—"} {delta === 0 ? "uændret" : `${Math.abs(delta)}%`} <span style={{ color:T.t4, fontWeight:500 }}>vs. forrige 30 dage</span>
                  </div>
                )}
              </div>
            );
            const bookingRow = (b, showDate) => {
              const tone = pkgTone(b);
              return (
              <button key={b.token} onClick={() => { setSelectedBooking(b); setModalState("idle"); }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,.05)"; e.currentTarget.style.transform = "translateX(2px)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,.022)"; e.currentTarget.style.transform = ""; }}
                style={{ ...row(tone.fg), display:"flex", alignItems:"center", gap:13, width:"100%", textAlign:"left", padding:"12px 16px", cursor:"pointer", fontFamily:FF }}>
                <div style={{ flexShrink:0, textAlign:"center", minWidth:62 }}>
                  <div style={{ fontSize:14.5, fontWeight:800, color:T.t1, fontVariantNumeric:"tabular-nums", letterSpacing:"-.3px" }}>{showDate ? fmtDate(b.date) : (b.time || "-")}</div>
                  <div style={{ fontSize:11, color:T.t4, fontVariantNumeric:"tabular-nums" }}>{showDate ? `kl. ${b.time||"-"}` : `–${endTimeOf(b)}`}</div>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:2 }}>
                    <span style={{ fontSize:14, fontWeight:700, color:T.t1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{b.name || "Ukendt"}</span>
                    <span style={{ flexShrink:0, fontSize:10, fontWeight:700, color:tone.fg, background:tone.dim, border:`1px solid ${tone.border}`, borderRadius:5, padding:"1px 6px", whiteSpace:"nowrap" }}>{b.pkg || "-"}</span>
                    {b.source === "admin" && <span style={{ flexShrink:0, fontSize:9, fontWeight:800, color:T.t4, border:`1px solid ${T.border}`, borderRadius:4, padding:"0 4px" }}>TLF</span>}
                  </div>
                  <div style={{ fontSize:12, color:T.t3, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{b.car || "-"}{b.addr ? ` · ${b.addr}${b.city ? ", "+b.city : ""}` : ""}</div>
                </div>
                {!narrow && <span style={{ fontSize:13.5, fontWeight:800, color:T.t2, flexShrink:0, fontVariantNumeric:"tabular-nums" }}>{b.price || "-"}</span>}
                {b.phone && (
                  <a href={`tel:${b.phone}`} onClick={e => e.stopPropagation()}
                    style={{ display:"flex", alignItems:"center", justifyContent:"center", width:40, height:40, borderRadius:9, background:T.accentDim, border:`1px solid ${T.accentBorder}`, color:T.accent, textDecoration:"none", flexShrink:0 }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.15 1.28 2 2 0 012.11 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
                  </a>
                )}
              </button>
              );
            };
            return (
              <div style={{ maxWidth:1180 }}>
                {bLoading && bookings.length === 0 && (
                  <div style={{ display:"grid", gridTemplateColumns:narrow?"1fr 1fr":"repeat(4,1fr)", gap:12, marginBottom:22 }}>
                    {[0,1,2,3].map(i => <div key={i} style={{ ...surface(), padding:"17px 19px" }}><div style={skeleton(11,"55%")}/><div style={{...skeleton(24,"70%"), marginTop:10}}/></div>)}
                  </div>
                )}

                {/* Stats */}
                <div style={{ display:"grid", gridTemplateColumns:narrow?"1fr 1fr":"repeat(4,1fr)", gap:12, marginBottom:22 }}>
                  {stat("I dag", todays.length, ICO.today, "accent")}
                  {stat("Næste 7 dage", week7.length, ICO.week)}
                  {stat("Belægning 7 dage", occupancy == null ? "–" : `${occupancy}%`, ICO.gauge)}
                  {stat("Omsætning 30 dage", rev30 ? `${rev30.toLocaleString("da-DK")} kr` : "–", ICO.coin, "gold", revDelta)}
                </div>

                <div style={{ display:"grid", gridTemplateColumns: narrow ? "1fr" : "minmax(0,1.65fr) minmax(0,1fr)", gap:18, alignItems:"start" }}>
                <div style={{ minWidth:0 }}>

                {/* Today */}
                <p style={{ fontSize:10, letterSpacing:2, fontWeight:700, color:T.t3, textTransform:"uppercase", margin:"0 0 10px" }}>I dag · {(() => { const iso = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Copenhagen" }).format(new Date()); const w = isClosedDayAdmin(hours, iso) ? null : windowFor(hours, iso); return w ? `${w.open}–${w.close}` : "Lukket"; })()}</p>
                {todays.length === 0 ? (
                  <div style={{ textAlign:"center", color:T.t4, padding:"26px 0", fontSize:13.5, background:T.bg1, border:`1px dashed ${T.border}`, borderRadius:12, marginBottom:24 }}>
                    Ingen bookinger i dag.
                  </div>
                ) : (
                  <div style={{ display:"flex", flexDirection:"column", gap:6, marginBottom:24 }}>{todays.map(b => bookingRow(b, false))}</div>
                )}

                {/* Upcoming */}
                <p style={{ fontSize:10, letterSpacing:2, fontWeight:700, color:T.t3, textTransform:"uppercase", margin:"0 0 10px" }}>Kommende bookinger</p>
                {upcoming.length === 0 ? (
                  <div style={{ textAlign:"center", color:T.t4, padding:"26px 0", fontSize:13.5, background:T.bg1, border:`1px dashed ${T.border}`, borderRadius:12, marginBottom:24 }}>
                    Ingen kommende bookinger.
                  </div>
                ) : (
                  <div style={{ display:"flex", flexDirection:"column", gap:6, marginBottom:10 }}>{upcoming.slice(0,8).map(b => bookingRow(b, true))}</div>
                )}
                {upcoming.length > 8 && (
                  <button onClick={() => { setTab("bookings"); setBookingView("liste"); }}
                    style={{ background:"transparent", border:"none", color:T.accent, fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:FF, padding:"4px 0", marginBottom:14 }}>
                    Se alle {upcoming.length} kommende →
                  </button>
                )}

                {/* Reminders — customers are promised one in the privacy policy */}
                {(() => {
                  const tomorrow = new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Copenhagen"}).format(new Date(Date.now()+86400000));
                  const tomorrows = active.filter(b => b.date === tomorrow);
                  const withMail  = tomorrows.filter(b => b.email).length;
                  return (
                    <div style={{ marginTop:14, background:T.bg1, border:`1px solid ${T.border}`, borderRadius:12, padding:"14px 16px", display:"flex", alignItems:"center", gap:12, flexWrap:"wrap" }}>
                      <div style={{ width:40, height:40, borderRadius:9, background:T.blueDim, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={T.blue} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>
                      </div>
                      <div style={{ flex:1, minWidth:170 }}>
                        <p style={{ margin:0, fontSize:13, fontWeight:700, color:T.t1 }}>Påmindelser i morgen</p>
                        <p style={{ margin:"2px 0 0", fontSize:11.5, color:T.t3 }}>
                          {tomorrows.length === 0
                            ? "Ingen bookinger i morgen."
                            : `${withMail} af ${tomorrows.length} booking${tomorrows.length===1?"":"er"} får automatisk en e-mail kl. 19.`}
                          {remindState && !remindState.busy && (
                            <span style={{ color:remindState.failed ? T.danger : T.accent, fontWeight:700 }}>
                              {" "}· {remindState.sent} sendt{remindState.skipped ? `, ${remindState.skipped} sendt tidligere` : ""}{remindState.failed ? `, ${remindState.failed} fejlede` : ""}
                            </span>
                          )}
                        </p>
                      </div>
                      <button
                        disabled={remindState?.busy}
                        onClick={async () => {
                          setRemindState({ busy:true });
                          try {
                            const r = await fetch("/api/cron/reminders", { method:"POST", headers:{ Authorization:`Bearer ${secret}` } });
                            if (authFailed(r.status)) { setRemindState(null); return; }
                            const d = await r.json().catch(() => ({}));
                            if (!r.ok || d.error) { addToast("err", d.error === "smtp_unavailable" ? "E-mail er ikke konfigureret" : "Kunne ikke sende påmindelser"); setRemindState(null); return; }
                            setRemindState({ sent:d.sent||0, skipped:d.skipped||0, failed:d.failed||0 });
                            addToast(d.failed ? "err" : "ok", d.sent ? `${d.sent} påmindelse${d.sent===1?"":"r"} sendt` : "Ingen nye påmindelser at sende");
                          } catch { addToast("err", "Netværksfejl"); setRemindState(null); }
                        }}
                        style={{ padding:"9px 15px", minHeight:44, background:T.blueDim, border:`1px solid ${T.blueBorder}`, borderRadius:9, color:T.blue, fontSize:12.5, fontWeight:700, cursor:remindState?.busy?"wait":"pointer", fontFamily:FF, whiteSpace:"nowrap" }}>
                        {remindState?.busy ? "Sender…" : "Send nu"}
                      </button>
                    </div>
                  );
                })()}

                </div>

                {/* ── Right rail ── */}
                <div style={{ display:"flex", flexDirection:"column", gap:14, minWidth:0 }}>

                  {/* Package mix */}
                  <div style={{ ...surface(), padding:"16px 18px" }}>
                    <p style={{ fontSize:10, letterSpacing:1.6, fontWeight:700, color:T.t3, textTransform:"uppercase", margin:"0 0 13px" }}>Pakkefordeling · kommende</p>
                    {mix.length === 0 ? (
                      <p style={{ fontSize:12.5, color:T.t4, margin:0 }}>Ingen kommende bookinger.</p>
                    ) : (
                      <>
                        <div style={{ display:"flex", height:8, borderRadius:5, overflow:"hidden", marginBottom:13, background:"rgba(255,255,255,.04)" }}>
                          {mix.map(x => <div key={x.id} title={`${x.label}: ${x.n}`} style={{ width:`${(x.n/mixTotal)*100}%`, background:PKG_TONE[x.id].fg, opacity:.85 }} />)}
                        </div>
                        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                          {mix.map(x => (
                            <div key={x.id} style={{ display:"flex", alignItems:"center", gap:9 }}>
                              <span style={{ width:8, height:8, borderRadius:3, background:PKG_TONE[x.id].fg, flexShrink:0 }} />
                              <span style={{ flex:1, fontSize:12.5, color:T.t2 }}>{x.label}</span>
                              <span style={{ fontSize:12.5, fontWeight:800, color:T.t1, fontVariantNumeric:"tabular-nums" }}>{x.n}</span>
                              <span style={{ fontSize:11, color:T.t4, minWidth:32, textAlign:"right", fontVariantNumeric:"tabular-nums" }}>{Math.round((x.n/mixTotal)*100)}%</span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Quick actions */}
                  <div style={{ ...surface(), padding:"16px 18px" }}>
                    <p style={{ fontSize:10, letterSpacing:1.6, fontWeight:700, color:T.t3, textTransform:"uppercase", margin:"0 0 12px" }}>Hurtige handlinger</p>
                    <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
                      {[
                        ["Opret booking", ICO.plus, () => setNewBookingOpen(true), true],
                        ["Se hele kalenderen", ICO.week, () => setTab("bookings")],
                        ["Kundekartotek", icons.customers, () => setTab("kunder")],
                        ["Rediger åbningstider", icons.hours, () => setTab("hours")],
                      ].map(([label, ico, fn, primary]) => (
                        <button key={label} onClick={fn}
                          onMouseEnter={e => { if (!primary) e.currentTarget.style.background = "rgba(255,255,255,.05)"; }}
                          onMouseLeave={e => { if (!primary) e.currentTarget.style.background = "rgba(255,255,255,.022)"; }}
                          style={{ display:"flex", alignItems:"center", gap:9, width:"100%", textAlign:"left", padding:"10px 12px", borderRadius:10, cursor:"pointer", fontFamily:FF, fontSize:13, fontWeight:primary?700:600, transition:"background .15s",
                            background: primary ? T.accentDim : "rgba(255,255,255,.022)",
                            border: `1px solid ${primary ? T.accentBorder : T.border}`,
                            color: primary ? T.accent : T.t2 }}>
                          <span style={{ display:"flex", opacity:.85 }}>{ico}</span>{label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Opening hours at a glance */}
                  <div style={{ ...surface(), padding:"16px 18px" }}>
                    <p style={{ fontSize:10, letterSpacing:1.6, fontWeight:700, color:T.t3, textTransform:"uppercase", margin:"0 0 11px" }}>Åbningstider</p>
                    <div style={{ display:"flex", alignItems:"baseline", gap:8, marginBottom:10 }}>
                      <span style={{ fontSize:21, fontWeight:800, color:T.t1, letterSpacing:"-.5px", fontVariantNumeric:"tabular-nums" }}>{hours.open}–{hours.close}</span>
                      <span style={{ fontSize:11.5, color:T.t4 }}>{hours.slotMinutes} min. interval</span>
                    </div>
                    <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4, marginBottom:10 }}>
                      {[1,2,3,4,5,6,0].map(i => {
                        const d = (hours.days || [])[i] || { closed:true };
                        return (
                          <div key={i} title={d.closed ? "Lukket" : `${d.open}–${d.close}`} style={{ textAlign:"center", padding:"6px 0", borderRadius:7, background: d.closed ? "rgba(255,255,255,.03)" : T.accentDim, border:`1px solid ${d.closed ? T.border : T.accentBorder}` }}>
                            <div style={{ fontSize:10, fontWeight:700, color: d.closed ? T.t4 : T.accent }}>{["Søn","Man","Tir","Ons","Tor","Fre","Lør"][i]}</div>
                            <div style={{ fontSize:9.5, color: d.closed ? T.t4 : T.t2, fontVariantNumeric:"tabular-nums" }}>{d.closed ? "Lukket" : d.open}</div>
                          </div>
                        );
                      })}
                    </div>
                    {upcomingClosed.length > 0 ? (
                      <div style={{ background:"rgba(245,166,35,.07)", border:`1px solid rgba(245,166,35,.22)`, borderRadius:9, padding:"9px 11px" }}>
                        <span style={{ fontSize:11, fontWeight:700, color:T.gold, display:"block", marginBottom:2 }}>Kommende lukkedage</span>
                        <span style={{ fontSize:12, color:T.t2 }}>{upcomingClosed.map(fmtDate).join(" · ")}</span>
                      </div>
                    ) : (
                      <p style={{ fontSize:12, color:T.t4, margin:0 }}>Ingen planlagte lukkedage.</p>
                    )}
                  </div>
                </div>
                </div>
              </div>
            );
          })()}

          {/* ── BOOKINGS WEEKLY CALENDAR ── */}
          {/* ── STATISTIK (under Oversigt) ── */}
          {tab === "oversigt" && (() => {
            const kr = (p) => { const n = parseInt(String(p||"").replace(/[^\d]/g,""),10); return Number.isFinite(n)?n:0; };
            const fmt = (n) => `${Math.round(n).toLocaleString("da-DK")} kr`;
            const isoOf = (d) => new Intl.DateTimeFormat("sv-SE", { timeZone:"Europe/Copenhagen" }).format(d);
            const today = new Date();
            // Monday of the current week, then the 8 weeks back from it.
            const mon = new Date(today); mon.setHours(12,0,0,0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
            const weeks = Array.from({ length: 8 }, (_, k) => {
              // 5 weeks back, this week, and the 2 weeks ahead (already booked).
              const start = new Date(mon); start.setDate(start.getDate() + (k - 5) * 7);
              const end = new Date(start); end.setDate(end.getDate() + 6);
              const a = isoOf(start), z = isoOf(end);
              const list = bookings.filter(b => b.status !== "cancelled" && b.date >= a && b.date <= z);
              return { label: `${start.getDate()}/${start.getMonth()+1}`, rev: list.reduce((s2,b)=>s2+kr(b.price),0), n: list.length, cur: k === 5, future: k > 5 };
            });
            const maxRev = Math.max(1, ...weeks.map(w => w.rev));
            const all = bookings.filter(b => b.status !== "cancelled");
            const cancelled = bookings.filter(b => b.status === "cancelled").length;
            const total = all.reduce((s2,b)=>s2+kr(b.price),0);
            const avg = all.length ? total / all.length : 0;
            const cancelRate = bookings.length ? Math.round(cancelled / bookings.length * 100) : 0;
            const top = (keyFn) => {
              const m = new Map();
              all.forEach(b => { const k = keyFn(b); if (!k) return; m.set(k, (m.get(k)||0) + 1); });
              return [...m.entries()].sort((x,y)=>y[1]-x[1]).slice(0,5);
            };
            const topCity = top(b => (b.city || "").trim() ? `${(b.zip||"").trim()} ${(b.city||"").trim()}`.trim() : "");
            const topPkg = top(b => b.pkg || "");
            const topCar = top(b => b.car || "");
            const box = { background:T.bg1, border:`1px solid ${T.border}`, borderRadius:16, padding:"18px 20px" };
            const h = (t) => <p style={{ fontSize:10, letterSpacing:1.6, fontWeight:700, color:T.t3, textTransform:"uppercase", margin:"0 0 12px" }}>{t}</p>;
            const rank = (rows) => rows.length ? rows.map(([k,v]) => (
              <div key={k} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
                <span style={{ flex:1, fontSize:13, color:T.t2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{k}</span>
                <span style={{ width:90, height:6, borderRadius:99, background:"rgba(255,255,255,.06)", overflow:"hidden", flexShrink:0 }}>
                  <span style={{ display:"block", height:"100%", width:`${Math.round(v / rows[0][1] * 100)}%`, background:T.accent, borderRadius:99 }} />
                </span>
                <span style={{ width:26, textAlign:"right", fontSize:12.5, fontWeight:700, color:T.t1, fontVariantNumeric:"tabular-nums" }}>{v}</span>
              </div>
            )) : <p style={{ fontSize:12.5, color:T.t3, margin:0 }}>Ingen data endnu.</p>;
            return (
              <div style={{ marginTop:28 }}>
                <h2 style={{ fontSize:18, fontWeight:800, color:T.t1, margin:"0 0 14px", letterSpacing:"-.3px" }}>Statistik</h2>
                <div style={{ display:"grid", gridTemplateColumns: narrow ? "1fr 1fr" : "repeat(4,1fr)", gap:12, marginBottom:12 }}>
                  {[["Omsætning i alt", fmt(total)], ["Bookinger i alt", String(all.length)], ["Gns. ordre", all.length ? fmt(avg) : "–"], ["Annulleringer", `${cancelRate}%`]].map(([l,v]) => (
                    <div key={l} style={box}>
                      <p style={{ fontSize:10, letterSpacing:1.4, fontWeight:700, color:T.t3, textTransform:"uppercase", margin:"0 0 8px" }}>{l}</p>
                      <p style={{ fontSize:22, fontWeight:800, color:T.t1, margin:0, fontVariantNumeric:"tabular-nums", letterSpacing:"-.5px" }}>{v}</p>
                    </div>
                  ))}
                </div>
                <div style={{ ...box, marginBottom:12 }}>
                  {h("Omsætning pr. uge · 5 uger tilbage, denne uge og 2 frem")}
                  <div style={{ display:"flex", alignItems:"flex-end", gap: narrow ? 6 : 12, height:150 }}>
                    {weeks.map(w => (
                      <div key={w.label} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:6, height:"100%", justifyContent:"flex-end" }} title={`${w.n} bookinger · ${fmt(w.rev)}`}>
                        <span style={{ fontSize:10.5, color:T.t3, fontVariantNumeric:"tabular-nums", whiteSpace:"nowrap" }}>{w.rev ? `${Math.round(w.rev/100)/10}k` : ""}</span>
                        <div style={{ width:"100%", maxWidth:46, height:`${Math.max(w.rev ? 6 : 2, w.rev / maxRev * 100)}%`, borderRadius:"8px 8px 3px 3px", background: w.cur ? `linear-gradient(180deg,${T.accent},rgba(55,210,120,.55))` : w.future ? "repeating-linear-gradient(135deg,rgba(55,210,120,.22) 0 6px,rgba(55,210,120,.08) 6px 12px)" : "rgba(55,210,120,.28)", border: w.cur ? "none" : `1px solid ${T.accentBorder}` }} />
                        <span style={{ fontSize:10.5, color: w.cur ? T.accent : T.t3, fontWeight: w.cur ? 700 : 500, fontVariantNumeric:"tabular-nums" }}>{w.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ display:"grid", gridTemplateColumns: narrow ? "1fr" : "repeat(3,1fr)", gap:12 }}>
                  <div style={box}>{h("Top områder")}{rank(topCity)}</div>
                  <div style={box}>{h("Populære pakker")}{rank(topPkg)}</div>
                  <div style={box}>{h("Biltyper")}{rank(topCar)}</div>
                </div>
              </div>
            );
          })()}

          {tab === "bookings" && (() => {
            const weekStart = getWeekStart(weekOffset);
            const weekDays = Array.from({length:7}, (_,i) => {
              const d = new Date(weekStart);
              d.setDate(weekStart.getDate() + i);
              return d;
            });
            const todayISO = toISO(new Date());
            const weekISOs = weekDays.map(toISO);
            const weekNum = getWeekNumber(weekStart);
            const weekEnd = weekDays[6];
            const sM = FULL_MONTHS[weekStart.getMonth()];
            const eM = FULL_MONTHS[weekEnd.getMonth()];
            const dateRange = sM === eM
              ? `${weekStart.getDate()}–${weekEnd.getDate()} ${sM}`
              : `${weekStart.getDate()} ${sM} – ${weekEnd.getDate()} ${eM}`;
            const weekLabel = { num: weekNum, range: dateRange, year: weekStart.getFullYear() };

            const weekBookings = bookings.filter(b => weekISOs.includes(b.date));
            const activeThisWeek = weekBookings.filter(b => b.status !== "cancelled").length;
            const totalActive = bookings.filter(b => b.status !== "cancelled").length;

            // Opening hours come from the manager-configured settings (admin →
            // Åbningstider), so the calendar always matches what customers book.
            const GRID_START = toMin(hours.open);
            const GRID_END   = toMin(hours.close);
            const SLOT_MIN   = hours.slotMinutes || 30;
            // Rows must equal the actual bookable start times (open may not sit
            // on a whole multiple of the interval), so the grid never draws a
            // phantom trailing row that no booking can start in.
            const N_ROWS = Math.max(1, buildSlotTimes(hours).length);
            // The drawn grid ends at the last row's bottom, which is EARLIER than
            // closing time whenever the window isn't an exact multiple of the
            // interval (e.g. 15:30–22:00 at 60 min = 6 rows ending 21:30). Anything
            // starting in that leftover sliver must go to the safety list, or it
            // would match no row and vanish from the calendar entirely.
            const GRID_DRAWN_END = GRID_START + N_ROWS * SLOT_MIN;
            const ROWS = Array.from({ length: N_ROWS }, (_, i) => {
              const m = GRID_START + i * SLOT_MIN;
              return { min: m, label: `${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}` };
            });
            const ROW_H = 40;
            const COL_W = narrow ? 120 : 140;
            const TIME_W = 52;
            const minToLabel = (m) => `${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;

            // Absolute duration in MINUTES — decoupled from the current slot
            // interval so changing the interval never mis-renders old bookings.
            // Prefer the stored durationMin; older records store slotsNeeded/slots
            // in the (30-min) interval they were booked under; final fallback is
            // the car type's real duration.
            const CAR_MIN = { lille: 120, mellem: 180, stor: 240, varebil: 180 };
            function bookingDurationMin(b) {
              if (b.durationMin) return b.durationMin;
              if (b.slotsNeeded) return b.slotsNeeded * 30;
              if (Array.isArray(b.slots) && b.slots.length) return b.slots.length * 30;
              if (b.carId && CAR_MIN[b.carId]) return CAR_MIN[b.carId];
              const c = (b.car || b.pkg || "").toLowerCase();
              if (c.includes("varebil") || c.includes("van")) return CAR_MIN.varebil;
              if (c.includes("stor") || c.includes("suv") || c.includes("large")) return CAR_MIN.stor;
              if (c.includes("mellem") || c.includes("medium")) return CAR_MIN.mellem;
              if (c.includes("lille") || c.includes("small")) return CAR_MIN.lille;
              return CAR_MIN.mellem;
            }
            // Span in current-grid rows (for column layout + drawing height).
            function slotCount(b) {
              return Math.max(1, Math.round(bookingDurationMin(b) / SLOT_MIN));
            }

            function bookingStartMin(b) {
              if (!b.time) return null;
              const [h, m] = b.time.split(":").map(Number);
              return h * 60 + (m || 0);
            }
            // Row index (fractional) within the grid; null if before the window.
            function bookingStartIndex(b) {
              const mn = bookingStartMin(b);
              if (mn == null) return null;
              return (mn - GRID_START) / SLOT_MIN;
            }
            function bookingSpan(b) {
              const s = bookingStartIndex(b);
              if (s == null) return null;
              return [s, Math.min(s + slotCount(b), N_ROWS)];
            }
            // Assign each day's bookings a column so overlapping ranges (even with
            // different start hours) sit side-by-side instead of hiding each other.
            const dayLayoutCache = {};
            function dayLayout(iso) {
              if (dayLayoutCache[iso]) return dayLayoutCache[iso];
              const items = bookings
                .filter(b => {
                  if (b.date !== iso) return false;
                  // Cancelled bookings are drawn faded behind the live ones
                  // (zIndex 2 vs 3). Letting them claim a column would halve a
                  // real booking's width for a slot that is actually free.
                  if (b.status === "cancelled") return false;
                  const s = bookingSpan(b);
                  // only bookings actually drawn in the grid may claim a column —
                  // out-of-range ones live in the safety list below
                  return s && s[0] >= 0 && s[0] < N_ROWS;
                })
                .sort((a, z) => bookingSpan(a)[0] - bookingSpan(z)[0]);
              const layout = {};
              const active = []; // {end, col}
              let cluster = [], clusterMaxCol = 0;
              const flush = () => {
                cluster.forEach(tok => { layout[tok].ncols = clusterMaxCol + 1; });
                cluster = []; clusterMaxCol = 0;
              };
              for (const b of items) {
                const [s, e] = bookingSpan(b);
                // free columns whose booking has ended by this start
                for (let i = active.length - 1; i >= 0; i--) if (active[i].end <= s) active.splice(i, 1);
                if (active.length === 0 && cluster.length) flush();
                let col = 0;
                const used = new Set(active.map(a => a.col));
                while (used.has(col)) col++;
                active.push({ end: e, col });
                layout[b.token] = { col, ncols: 1 };
                cluster.push(b.token);
                clusterMaxCol = Math.max(clusterMaxCol, col);
              }
              flush();
              dayLayoutCache[iso] = layout;
              return layout;
            }

            const navBtn = (onClick, children, active) => (
              <button onClick={onClick} style={{ display:"flex", alignItems:"center", gap:6, padding:"8px 16px", background:active?T.accentDim:T.bg1, color:active?T.accent:T.t2, border:`1px solid ${active?T.accentBorder:T.border}`, borderRadius:9, fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:FF, whiteSpace:"nowrap" }}>
                {children}
              </button>
            );

            return (
              <>
                {bLoading && <div style={{ textAlign:"center", color:T.t3, padding:"60px 0", fontSize:14 }}>Indlæser…</div>}
                {bError && (
                  <div style={{ display:"flex", alignItems:"center", gap:8, background:T.dangerDim, border:`1px solid ${T.dangerBorder}`, borderRadius:8, padding:"12px 16px", fontSize:13, color:T.danger, marginBottom:16 }}>
                    {bError}
                  </div>
                )}

                {!bLoading && !bError && (
                  <>
                    {/* Wrapper so toolbar and calendar share the same width */}
                    {/* View toggle: calendar ↔ searchable list */}
                    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:14, flexWrap:"wrap" }}>
                      {[["kalender","Kalender"],["liste","Liste & søgning"]].map(([id,label]) => (
                        <button key={id} onClick={() => setBookingView(id)}
                          style={{ padding:"8px 16px", minHeight:44, borderRadius:9, border:`1px solid ${bookingView===id?T.accentBorder:T.border}`, background:bookingView===id?T.accentDim:"transparent", color:bookingView===id?T.accent:T.t3, fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:FF }}>
                          {label}
                        </button>
                      ))}
                    </div>

                    {/* LIST VIEW — search + export */}
                    {bookingView === "liste" && (() => {
                      const q = bookingSearch.trim().toLowerCase();
                      const matches = (b) => !q || [b.name, b.phone, b.email, b.addr, b.city, b.date, b.car, b.pkg]
                        .some(v => v && String(v).toLowerCase().includes(q));
                      const upcoming = bookings.filter(b => b.date >= todayISO && matches(b))
                        .sort((a,z) => (a.date+a.time).localeCompare(z.date+z.time));
                      const past = bookings.filter(b => b.date < todayISO && matches(b))
                        .sort((a,z) => (z.date+z.time).localeCompare(a.date+a.time));
                      const rows = [...upcoming, ...past];
                      const exportCsv = () => {
                        const cols = ["Dato","Tid","Navn","Telefon","Email","Bil","Pakke","Pris","Adresse","Postnr","By","Status","Booket"];
                        // Quote-escape AND neutralise spreadsheet formula injection:
                        // a customer-supplied name like =HYPERLINK(...) or @SUM(...)
                        // would otherwise execute when the manager opens the file in
                        // Excel/Sheets. Leading =+-@ and tab/CR get an apostrophe.
                        const cell = (v) => {
                          let s = String(v ?? "");
                          if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
                          return `"${s.replace(/"/g, '""')}"`;
                        };
                        const lines = [cols.join(";")].concat(rows.map(b =>
                          [b.date,b.time,b.name,b.phone,b.email,b.car,b.pkg,b.price,b.addr,b.zip,b.city,STATUS_LABEL[b.status]||b.status,b.bookedAt?.slice(0,16).replace("T"," ")].map(cell).join(";")
                        ));
                        // BOM so Danish characters open correctly in Excel
                        const blob = new Blob(["﻿" + lines.join("\r\n")], { type:"text/csv;charset=utf-8" });
                        const a = document.createElement("a");
                        a.href = URL.createObjectURL(blob);
                        a.download = `bookinger-${todayISO}.csv`;
                        a.click();
                        URL.revokeObjectURL(a.href);
                      };
                      return (
                        <div style={{ marginBottom:24 }}>
                          <div style={{ display:"flex", gap:8, marginBottom:12, flexWrap:"wrap", alignItems:"center" }}>
                            <div style={{ position:"relative", flex:1, minWidth:220 }}>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.t4} strokeWidth="2.2" strokeLinecap="round" style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)" }}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                              <input value={bookingSearch} onChange={e=>setBookingSearch(e.target.value)} placeholder="Søg navn, telefon, email, dato, adresse…"
                                style={{ width:"100%", padding:"10px 12px 10px 34px", borderRadius:10, border:`1px solid ${T.border}`, background:T.bg1, color:T.t1, fontSize:13.5, outline:"none", fontFamily:FF, boxSizing:"border-box" }} />
                            </div>
                            <button onClick={exportCsv} disabled={!rows.length}
                              style={{ display:"flex", alignItems:"center", gap:7, padding:"10px 16px", borderRadius:10, border:`1px solid ${rows.length?T.accentBorder:T.border}`, background:rows.length?T.accentDim:"transparent", color:rows.length?T.accent:T.t4, fontSize:13, fontWeight:700, cursor:rows.length?"pointer":"default", fontFamily:FF, whiteSpace:"nowrap" }}>
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                              Eksportér CSV ({rows.length})
                            </button>
                          </div>
                          {rows.length === 0 ? (
                            <div style={{ textAlign:"center", color:T.t4, padding:"36px 0", fontSize:13.5, background:T.bg1, border:`1px solid ${T.border}`, borderRadius:12 }}>
                              {q ? "Ingen bookinger matcher søgningen." : "Ingen bookinger endnu."}
                            </div>
                          ) : (
                            <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                              {rows.map(b => {
                                const isPast = b.date < todayISO;
                                const isCancelled = b.status === "cancelled";
                                return (
                                  <button key={b.token} onClick={() => { setSelectedBooking(b); setModalState("idle"); }}
                                    style={{ display:"flex", alignItems:"center", gap:12, width:"100%", textAlign:"left", padding:"12px 16px", borderRadius:11, border:`1px solid ${T.border}`, background:T.bg1, cursor:"pointer", fontFamily:FF, opacity: isCancelled ? .55 : isPast ? .7 : 1 }}>
                                    <div style={{ flexShrink:0, textAlign:"center", minWidth:64 }}>
                                      <div style={{ fontSize:13, fontWeight:800, color: isPast ? T.t3 : T.accent, fontVariantNumeric:"tabular-nums" }}>{fmtDate(b.date)}</div>
                                      <div style={{ fontSize:11.5, color:T.t3, fontVariantNumeric:"tabular-nums" }}>kl. {b.time || "-"}</div>
                                    </div>
                                    <div style={{ flex:1, minWidth:0 }}>
                                      <div style={{ fontSize:14, fontWeight:700, color:T.t1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{b.name || "Ukendt"}</div>
                                      <div style={{ fontSize:12, color:T.t3, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{b.car || "-"} · {b.pkg || "-"}{b.city ? ` · ${b.city}` : ""}</div>
                                    </div>
                                    {!narrow && b.phone && <span style={{ fontSize:12.5, color:T.t2, fontVariantNumeric:"tabular-nums", flexShrink:0 }}>{b.phone}</span>}
                                    {!narrow && <span style={{ fontSize:12.5, fontWeight:700, color:T.accent, flexShrink:0, minWidth:70, textAlign:"right" }}>{b.price || "-"}</span>}
                                    <span style={{ fontSize:10.5, fontWeight:700, padding:"3px 9px", borderRadius:20, background:"rgba(0,0,0,.3)", color: STATUS_COLOR[b.status] || T.t3, flexShrink:0 }}>
                                      {STATUS_LABEL[b.status] || b.status}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    <div style={{ width: "100%", maxWidth:"100%", display: bookingView === "kalender" ? undefined : "none" }}>
                    {/* Week nav toolbar */}
                    <div style={{ display:"flex", alignItems:"center", gap: narrow ? 8 : 12, marginBottom:16, background:T.bg1, border:`1px solid rgba(255,255,255,.1)`, borderRadius:14, padding: narrow ? "10px 12px" : "12px 18px", boxShadow:"0 0 0 1px rgba(55,210,120,.06), 0 4px 24px rgba(0,0,0,.5)", minWidth:0, overflow:"hidden" }}>

                      {/* Prev / Today / Next */}
                      <div style={{ display:"flex", gap:4, flexShrink:0 }}>
                        <button onClick={() => setWeekOffset(w=>w-1)}
                          style={{ width:40, height:40, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(255,255,255,.05)", color:T.t1, border:`1px solid rgba(255,255,255,.09)`, borderRadius:8, cursor:"pointer", fontFamily:FF }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
                        </button>
                        <button onClick={() => setWeekOffset(0)}
                          style={{ height:32, padding:"0 12px", background: weekOffset===0 ? T.accent : "rgba(255,255,255,.05)", color: weekOffset===0 ? T.bg0 : T.t1, border: weekOffset===0 ? "none" : `1px solid rgba(255,255,255,.09)`, borderRadius:8, cursor:"pointer", fontSize:12, fontWeight:700, fontFamily:FF, boxShadow: weekOffset===0 ? `0 0 12px rgba(55,210,120,.35)` : "none", whiteSpace:"nowrap" }}>
                          I dag
                        </button>
                        <button onClick={() => setWeekOffset(w=>w+1)}
                          style={{ width:40, height:40, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(255,255,255,.05)", color:T.t1, border:`1px solid rgba(255,255,255,.09)`, borderRadius:8, cursor:"pointer", fontFamily:FF }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
                        </button>
                      </div>

                      {/* Week label */}
                      <div style={{ display:"flex", alignItems:"center", gap: narrow ? 6 : 10, flex:1, minWidth:0, overflow:"hidden" }}>
                        <span style={{ fontSize: narrow ? 13 : 17, fontWeight:800, color:T.t1, letterSpacing:"-.4px", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{weekLabel.range}</span>
                        {!narrow && <span style={{ fontSize:13, color:T.t3, fontWeight:500, flexShrink:0 }}>{weekLabel.year}</span>}
                        <span style={{ fontSize:11, color:T.accent, background:T.accentDim, border:`1px solid ${T.accentBorder}`, borderRadius:6, padding:"2px 7px", fontWeight:700, letterSpacing:".3px", whiteSpace:"nowrap", flexShrink:0 }}>U{weekLabel.num}</span>
                      </div>

                      {/* Stats */}
                      <div style={{ display:"flex", gap:6, alignItems:"center", flexShrink:0 }}>
                        {activeThisWeek > 0 && !narrow && (
                          <div style={{ display:"flex", alignItems:"center", gap:5, fontSize:12, fontWeight:700, color:T.accent, background:T.accentDim, border:`1px solid ${T.accentBorder}`, borderRadius:8, padding:"5px 11px", whiteSpace:"nowrap" }}>
                            <span style={{ width:6, height:6, borderRadius:"50%", background:T.accent, display:"inline-block", boxShadow:`0 0 8px ${T.accent}` }}/>
                            {activeThisWeek} denne uge
                          </div>
                        )}
                        <div style={{ fontSize:12, color:T.t2, background:"rgba(255,255,255,.05)", border:`1px solid rgba(255,255,255,.09)`, borderRadius:8, padding:"5px 10px", fontWeight:600, whiteSpace:"nowrap" }}>
                          {narrow ? activeThisWeek > 0 ? `${activeThisWeek}/${totalActive}` : `${totalActive}` : `${totalActive} i alt`}
                        </div>
                      </div>
                    </div>

                    {/* Calendar */}
                    <div ref={calScrollRef} style={{ overflowX:"auto", borderRadius:14, border:`1px solid rgba(255,255,255,.1)`, background:T.bg1, boxShadow:"0 0 0 1px rgba(55,210,120,.06), 0 4px 24px rgba(0,0,0,.5)", width:"100%" }}>
                      <div style={{ minWidth: TIME_W + COL_W * 7, width:"100%", position:"relative" }}>

                        {/* Day headers */}
                        <div style={{ display:"flex", borderBottom:`1px solid ${T.border}`, background:T.bg0 }}>
                          <div style={{ width:TIME_W, flexShrink:0, borderRight:`1px solid ${T.border}` }}/>
                          {weekDays.map((d, i) => {
                            const iso = toISO(d);
                            const isToday = iso === todayISO;
                            const dayBookings = bookings.filter(b => b.date === iso && b.status !== "cancelled");
                            // Greyed out only when the day is actually closed — Saturday
                            // and Sunday are normal working days when they are open.
                            const isWeekend = isClosedDayAdmin(hours, iso);
                            const hdrWin = windowFor(hours, iso);
                            return (
                              <div key={i} ref={isToday ? todayColRef : null} style={{ flex:1, minWidth:COL_W, textAlign:"center", padding:"10px 6px 8px", background:isToday?"rgba(55,210,120,.06)":isWeekend?"rgba(255,255,255,.015)":"transparent", borderRight: i<6 ? `1px solid ${T.border}` : "none" }}>
                                <div style={{ fontSize:10, fontWeight:600, color:isToday?T.accent:isWeekend?"rgba(255,255,255,.2)":T.t4, textTransform:"uppercase", letterSpacing:1, marginBottom:6 }}>{DAYS[i]}</div>
                                {/* Date circle — filled for today */}
                                <div style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", width:40, height:40, borderRadius:"50%", background:isToday?T.accent:"transparent", marginBottom:4 }}>
                                  <span style={{ fontSize:16, fontWeight:700, color:isToday?T.bg0:isWeekend?"rgba(255,255,255,.35)":T.t1, lineHeight:1 }}>{d.getDate()}</span>
                                </div>
                                <div style={{ fontSize:9.5, fontWeight:600, color:isWeekend?T.danger:T.t4, fontVariantNumeric:"tabular-nums", letterSpacing:.2 }}>
                                  {isWeekend || !hdrWin ? "Lukket" : `${hdrWin.open}–${hdrWin.close}`}
                                </div>
                                {/* Today pulse dot + booking dots */}
                                <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:3, marginTop:3, minHeight:10 }}>
                                  {isToday && (
                                    <span style={{ position:"relative", display:"inline-flex", alignItems:"center", justifyContent:"center" }}>
                                      <span style={{ width:7, height:7, borderRadius:"50%", background:T.accent, display:"block", position:"relative", zIndex:1 }}/>
                                      <span style={{ position:"absolute", width:13, height:13, borderRadius:"50%", background:"rgba(55,210,120,.25)", animation:"calPulse 1.8s ease-out infinite" }}/>
                                    </span>
                                  )}
                                  {dayBookings.slice(0, isToday ? 3 : 4).map((_,di) => (
                                    <span key={di} style={{ width:5, height:5, borderRadius:"50%", background:T.blue, flexShrink:0, opacity:.7 }}/>
                                  ))}
                                  {dayBookings.length > (isToday ? 3 : 4) && <span style={{ fontSize:9, color:T.blue, fontWeight:700 }}>+{dayBookings.length-(isToday?3:4)}</span>}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Current time line — only shown when this week is visible */}
                        {weekOffset === 0 && (() => {
                          const nowMinutes = nowTime.getHours() * 60 + nowTime.getMinutes() + nowTime.getSeconds() / 60;
                          if (nowMinutes < GRID_START || nowMinutes > GRID_END) return null;
                          // Day-header height: 10(pad) +12(label) +6 +32(circle) +4 +13(dots) +8(pad) +1(border) ≈ 86.
                          const HEADER_H = 86;
                          const topPx = HEADER_H + ((nowMinutes - GRID_START) / SLOT_MIN) * ROW_H;
                          return (
                            <div style={{ position:"absolute", top:topPx, left:0, right:0, zIndex:10, pointerEvents:"none", display:"flex", alignItems:"center" }}>
                              {/* dot on time label */}
                              <div style={{ width:TIME_W, display:"flex", justifyContent:"flex-end", paddingRight:6 }}>
                                <div style={{ width:9, height:9, borderRadius:"50%", background:"#e5534b", boxShadow:"0 0 0 3px rgba(229,83,75,.25)" }}/>
                              </div>
                              {/* line across all columns */}
                              <div style={{ flex:1, height:2, background:"rgba(229,83,75,.7)", boxShadow:"0 0 6px rgba(229,83,75,.4)" }}/>
                            </div>
                          );
                        })()}

                        {/* Time rows (30-min slots, 15:30–22:00) */}
                        {ROWS.map((row, hi) => {
                          const isLast = hi === ROWS.length - 1;
                          const nowMinutes = nowTime.getHours() * 60 + nowTime.getMinutes();
                          const isPast = weekOffset < 0 || (weekOffset === 0 && row.min + SLOT_MIN <= nowMinutes);
                          const isCurrentRow = weekOffset === 0 && nowMinutes >= row.min && nowMinutes < row.min + SLOT_MIN;
                          const onHour = row.min % 60 === 0;
                          return (
                            <div key={row.min} style={{ display:"flex", borderBottom: isLast?"none":`1px solid ${onHour?T.border:"rgba(255,255,255,.045)"}`, minHeight:ROW_H, position:"relative", background:"transparent" }}>
                              {/* Time label */}
                              <div style={{ width:TIME_W, flexShrink:0, borderRight:`1px solid ${T.border}`, padding:"4px 8px 0", textAlign:"right" }}>
                                <span style={{ fontSize:11, color:isCurrentRow?"#e5534b":isPast?T.t4:onHour?T.t3:T.t4, fontWeight:isCurrentRow?700:onHour?600:500, fontVariantNumeric:"tabular-nums" }}>
                                  {row.label}
                                </span>
                              </div>

                              {/* Day cells */}
                              {weekDays.map((d, di) => {
                                const iso = toISO(d);
                                const isToday = iso === todayISO;
                                const isPastCell = iso < todayISO || (iso === todayISO && row.min + SLOT_MIN <= nowMinutes);
                                const dayWin = windowFor(hours, iso);
                                const isClosedCell = (hours.closedDates || []).includes(iso) || !dayWin || row.min < toMin(dayWin.open) || row.min + SLOT_MIN > toMin(dayWin.close);
                                const cellBg = isClosedCell ? "rgba(245,166,35,.05)" : isPastCell ? "rgba(0,0,0,.12)" : (isToday ? "rgba(55,210,120,.025)" : "transparent");
                                // A booking belongs to the row its start falls IN (floor to the
                                // grid), so a start that isn't on a grid multiple still renders
                                // (and is positioned precisely via topOffset) instead of vanishing.
                                const startingHere = bookings.filter(b => {
                                  if (b.date !== iso) return false; // this day's column only
                                  const sm = bookingStartMin(b);
                                  if (sm == null || sm < GRID_START || sm >= GRID_DRAWN_END) return false;
                                  return Math.floor((sm - GRID_START) / SLOT_MIN) === hi;
                                });
                                return (
                                  <div key={di} style={{ flex:1, minWidth:COL_W, borderRight: di<6 ? `1px solid ${T.border}` : "none", padding:"3px 4px", background:cellBg, position:"relative", height:ROW_H, boxSizing:"border-box" }}>
                                    {startingHere.map((b, bi) => {
                                      const startMin = bookingStartMin(b);
                                      const durMin = bookingDurationMin(b);
                                      // Absolute end, clamped to the grid bottom (close time).
                                      // True finish time — never clamped, or a booking
                                      // that overruns a shortened closing time would show a
                                      // false end (e.g. "18:00–20:00 · 4t") and the manager
                                      // could schedule straight into an occupied slot.
                                      const trueEndMin = startMin + durMin;
                                      const endTime = minToLabel(Math.min(trueEndMin, 24 * 60));
                                      // Drawing height stays inside the grid.
                                      const endMin = Math.min(trueEndMin, GRID_DRAWN_END);
                                      const overruns = trueEndMin > GRID_DRAWN_END;
                                      const hoursLabel = +(durMin / 60).toFixed(1);
                                      // Precise vertical offset within the starting row (handles off-grid starts).
                                      const topOffsetPx = ((startMin - row.min) / SLOT_MIN) * ROW_H;
                                      // Overlay tall cards across the rows below without stretching this row.
                                      const heightPx = ((endMin - startMin) / SLOT_MIN) * ROW_H - 6;
                                      // Column layout: overlapping ranges (any start hour) sit side-by-side.
                                      const lay = dayLayout(iso)[b.token] || { col:0, ncols:1 };
                                      const ncols = lay.ncols;
                                      const widthPct = ncols > 1 ? `calc(${(100/ncols).toFixed(2)}% - 6px)` : "calc(100% - 8px)";
                                      const leftPct = ncols > 1 ? `calc(${(lay.col*100/ncols).toFixed(2)}% + 4px)` : 4;
                                      const isCancelled = b.status === "cancelled";
                                      const isPending   = b.status === "pending";
                                      const isCompleted = b.status === "completed";

                                      // Colour carries the package, so a day's
                                      // mix is readable at a glance and the Guld
                                      // package shows as gold like it is sold.
                                      const tone = pkgTone(b);
                                      // Cancelled is deliberately colourless now
                                      // that gold means "Guld pakke" — a dead
                                      // booking must not read as a premium one.
                                      const cardBg   = isCancelled ? "rgba(255,255,255,.03)" : isPending ? "rgba(255,255,255,.05)" : tone.dim;
                                      const cardBor  = isCancelled ? "rgba(255,255,255,.10)" : isPending ? "rgba(255,255,255,.12)" : tone.border;
                                      const cardLeft = isCancelled ? T.t3                    : isPending ? T.t3                    : tone.fg;
                                      const cardText = isCancelled ? T.t3                    : isPending ? T.t2                    : tone.fg;

                                      return (
                                        <div key={b.token}
                                          onClick={() => { setSelectedBooking(b); setModalState("idle"); }}
                                          style={{ background:cardBg, border:`1px solid ${cardBor}`, borderLeft:`3px solid ${cardLeft}`, borderRadius:8, padding:"6px 8px", cursor:"pointer", height:heightPx, minHeight:42, boxSizing:"border-box", display:"flex", flexDirection:"column", justifyContent:"space-between", overflow:"hidden", transition:"filter .15s, transform .1s", opacity:isCancelled?.55:1, WebkitTapHighlightColor:"transparent", position:"absolute", top:3 + topOffsetPx, left:leftPct, width:widthPct, zIndex:isCancelled?2:3 }}
                                          onMouseEnter={e => { e.currentTarget.style.filter="brightness(1.2)"; e.currentTarget.style.transform="scale(1.01)"; }}
                                          onMouseLeave={e => { e.currentTarget.style.filter=""; e.currentTarget.style.transform=""; }}
                                        >
                                          <div>
                                            <div style={{ display:"flex", alignItems:"center", gap:4, marginBottom:2 }}>
                                              {isCancelled
                                                ? <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={cardText} strokeWidth="3" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                                : <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={cardText} strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>}
                                              <span style={{ fontSize:12, fontWeight:800, color:cardText, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", flex:1 }}>{b.name || "Ukendt"}</span>
                                              {b.source === "admin" && (
                                                <span title="Oprettet manuelt" style={{ fontSize:8.5, fontWeight:800, letterSpacing:.4, color:cardText, opacity:.7, border:`1px solid ${cardBor}`, borderRadius:4, padding:"0 3px", flexShrink:0 }}>TLF</span>
                                              )}
                                            </div>
                                            <div style={{ fontSize:10, color:cardText, opacity:.75, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{b.pkg || "-"}</div>
                                          </div>
                                          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                                            <span style={{ fontSize:10, fontWeight:700, color:overruns ? T.gold : cardText, fontVariantNumeric:"tabular-nums" }} title={overruns ? "Slutter efter lukketid" : undefined}>{b.time}–{endTime} · {hoursLabel}t{overruns ? " ⚠" : ""}</span>
                                            {b.phone && (
                                              <a href={`tel:${b.phone}`} onClick={e => e.stopPropagation()}
                                                style={{ display:"flex", alignItems:"center", justifyContent:"center", width:22, height:22, borderRadius:6, background:"rgba(255,255,255,.12)", color:cardText, textDecoration:"none", flexShrink:0 }}>
                                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.15 1.28 2 2 0 012.11 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
                                              </a>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Safety net: bookings this week that fall outside the 15:30–22:00
                        grid would otherwise be invisible. List them so they're never lost. */}
                    {(() => {
                      // Mirror the grid's draw bounds exactly: anything whose start
                      // falls outside [open, close) is listed here so it's never lost.
                      const outOfRange = weekBookings.filter(b => {
                        const sm = bookingStartMin(b);
                        return sm == null || sm < GRID_START || sm >= GRID_DRAWN_END;
                      });
                      if (!outOfRange.length) return null;
                      return (
                        <div style={{ marginTop:16, background:"rgba(245,166,35,.06)", border:`1px solid rgba(245,166,35,.22)`, borderRadius:12, padding:"12px 16px" }}>
                          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8 }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.gold} strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                            <span style={{ fontSize:12, fontWeight:700, color:T.gold }}>Bookinger uden for kalendervisningen ({hours.open}–{hours.close})</span>
                          </div>
                          <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                            {outOfRange.map(b => (
                              <button key={b.token} onClick={() => { setSelectedBooking(b); setModalState("idle"); }}
                                style={{ display:"flex", alignItems:"center", gap:10, textAlign:"left", background:T.bg0, border:`1px solid ${T.border}`, borderRadius:8, padding:"8px 12px", cursor:"pointer", fontFamily:FF }}>
                                <span style={{ fontSize:12, fontWeight:700, color:T.t1, fontVariantNumeric:"tabular-nums" }}>{b.date} · {b.time || "??"}</span>
                                <span style={{ fontSize:12, color:T.t2, flex:1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{b.name || "Ukendt"} — {b.car || b.pkg || "-"}</span>
                                {b.status === "cancelled" && <span style={{ fontSize:10, color:T.amber, fontWeight:700 }}>ANNULLERET</span>}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    {bookings.length === 0 && !bLoading && (
                      <div style={{ textAlign:"center", padding:"60px 0" }}>
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke={T.t4} strokeWidth="1.5" strokeLinecap="round" style={{ marginBottom:16, opacity:.4 }}><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                        <p style={{ fontSize:16, fontWeight:700, color:T.t2, margin:"0 0 6px" }}>Ingen bookinger endnu</p>
                        <p style={{ fontSize:13, color:T.t3, margin:0 }}>Nye bookinger vises automatisk her</p>
                      </div>
                    )}
                    {bError && !bLoading && (
                      <div style={{ marginTop:16, textAlign:"center", padding:"16px", background:T.dangerDim, border:`1px solid ${T.dangerBorder}`, borderRadius:12, color:T.danger, fontSize:13, fontWeight:600 }}>
                        {bError}
                      </div>
                    )}
                    </div>{/* end wrapper */}
                  </>
                )}
              </>
            );
          })()}

          {/* ── ÅBNINGSTIDER ── */}
          {tab === "kunder" && (
            <CustomersTab
              secret={secret}
              narrow={narrow}
              addToast={addToast}
              authFailed={authFailed}
              onRefreshBookings={() => loadBookings(secret, true)}
            />
          )}

          {tab === "reviews" && (
            <ReviewsTab secret={secret} narrow={narrow} addToast={addToast} authFailed={authFailed} />
          )}

          {tab === "hours" && (() => {
            const WEEK = [[1,"Man"],[2,"Tir"],[3,"Ons"],[4,"Tor"],[5,"Fre"],[6,"Lør"],[0,"Søn"]];
            const todayISO = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Copenhagen" }).format(new Date());
            const CAR_LABELS = [["lille","Lille bil",120],["mellem","Mellemstor bil",180],["stor","Stor bil / SUV",240],["varebil","Varebil",180]];
            const SM = hoursDraft.slotMinutes || 30;
            // Per-weekday schedule (0=Sun..6=Sat). Every edit goes through
            // normalizeHours so the draft always has the shape the API stores.
            const DAYS = (hoursDraft.days && hoursDraft.days.length === 7) ? hoursDraft.days : normalizeHours(hoursDraft).days;
            const DAY_LONG = ["Søndag","Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag"];
            const dayBad = (d) => !d.closed && !(toMin(d.close) - toMin(d.open) >= SM);
            const tooShort = DAYS.some(dayBad);
            const allClosed = DAYS.every(d => d.closed);
            const invalid = tooShort || allClosed;
            const setDays = (fn) => setHoursDraft(h => {
              const cur = (h.days && h.days.length === 7) ? h.days : normalizeHours(h).days;
              return normalizeHours({ ...h, days: fn(cur.map(d => ({ ...d }))) });
            });
            const setDay = (i, patch) => setDays(ds => { ds[i] = { ...ds[i], ...patch }; return ds; });
            const copyTo = (from, targets) => setDays(ds => { targets.forEach(i => { ds[i] = { ...ds[from] }; }); return ds; });
            const pd = DAYS[hoursPreviewDay];
            // A real calendar date for the chosen weekday, so the preview uses
            // exactly the grid the booking form shows for that day.
            const sampleISO = (() => { const d = new Date(); d.setDate(d.getDate() + ((hoursPreviewDay - d.getDay() + 7) % 7)); return new Intl.DateTimeFormat("sv-SE").format(d); })();
            const preview = dayBad(pd) ? [] : buildSlotTimes(hoursDraft, sampleISO);
            const unfit = (pd.closed || dayBad(pd)) ? [] : CAR_LABELS.filter(([, , dur]) => Math.round(dur / SM) > preview.length);
            const setDraft = (patch) => setHoursDraft(d => normalizeHours({ ...d, ...patch }));
            const openCount = DAYS.filter(d => !d.closed).length;
            // 24-hour picker (15-min steps) — identical in every browser/locale,
            // unlike <input type="time"> which shows 12-hour AM/PM in some.
            const TIME_OPTS = Array.from({ length: 77 }, (_, k) => { const m = 5 * 60 + k * 15; return `${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`; });
            const card = (children, extra) => (
              <div style={{ background:T.bg1, border:`1px solid ${T.border}`, borderRadius:16, padding:24, marginBottom:20, ...extra }}>{children}</div>
            );
            const lbl = (t) => <p style={{ fontSize:10, letterSpacing:2, fontWeight:700, color:T.t3, textTransform:"uppercase", margin:"0 0 4px" }}>{t}</p>;
            const inputStyle = { background:T.bg0, border:`1px solid ${T.border}`, borderRadius:10, color:T.t1, fontSize:20, fontWeight:700, padding:"12px 14px", fontFamily:FF, width:150, fontVariantNumeric:"tabular-nums", colorScheme:"dark" };
            // 5-min picker granularity, independent of the slot interval so any
            // open/close time is selectable (e.g. 15:30 open with 60-min slots).
            const timeStep = 300;
            return (
              <div style={{ maxWidth:720 }}>
                {hoursLoading && <div style={{ color:T.t3, fontSize:13, marginBottom:16 }}>Indlæser…</div>}

                <p style={{ color:T.t3, fontSize:13.5, lineHeight:1.6, margin:"0 0 22px", maxWidth:620 }}>
                  Her styrer du, hvornår kunder kan booke online. Ændringer slår igennem på
                  bookingkalenderen og kontaktsiden inden for ca. et minut.
                </p>

                {/* Ugeskema — hver dag sin egen åbningstid */}
                {card(
                  <>
                    <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:12, flexWrap:"wrap", marginBottom:16 }}>
                      <div>
                        {lbl("Ugeskema")}
                        <p style={{ color:T.t4, fontSize:12.5, margin:0, lineHeight:1.5, maxWidth:440 }}>Sæt åbningstid for hver ugedag – også lørdag og søndag. Første og sidste tidspunkt en vask kan påbegyndes; alle behandlinger afsluttes senest ved lukketid.</p>
                      </div>
                      <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                        {[["Hverdage = mandag", () => copyTo(1, [2,3,4,5])], ["Weekend = lørdag", () => copyTo(6, [0])], ["Alle = mandag", () => copyTo(1, [0,2,3,4,5,6])]].map(([t, fn]) => (
                          <button key={t} type="button" onClick={fn}
                            style={{ padding:"8px 12px", minHeight:36, borderRadius:9, border:`1px solid ${T.border}`, background:"transparent", color:T.t2, fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:FF, whiteSpace:"nowrap" }}>
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                      {[1,2,3,4,5,6,0].map(i => {
                        const d = DAYS[i];
                        const bad = dayBad(d);
                        const wknd = i === 0 || i === 6;
                        const isToday = new Date().getDay() === i;
                        const tIn = { background:T.bg0, border:`1px solid ${bad ? T.dangerBorder : T.border}`, borderRadius:10, color:T.t1, fontSize:15, fontWeight:700, padding:"9px 10px", minHeight:42, fontFamily:FF, width:118, fontVariantNumeric:"tabular-nums", colorScheme:"dark", cursor:"pointer" };
                        return (
                          <div key={i} style={{ display:"flex", alignItems:"center", gap:12, flexWrap:"wrap", padding:"10px 12px", borderRadius:12, border:`1px solid ${d.closed ? T.border : wknd ? T.accentBorder : T.border}`, background: d.closed ? "transparent" : wknd ? T.accentDim : T.bg0, opacity: d.closed ? .72 : 1 }}>
                            <button type="button" role="switch" aria-checked={!d.closed} aria-label={`${DAY_LONG[i]} ${d.closed ? "lukket" : "åben"}`}
                              onClick={() => setDay(i, { closed: !d.closed })}
                              style={{ width:44, height:26, borderRadius:99, border:"none", background: d.closed ? "rgba(255,255,255,.12)" : T.accent, position:"relative", cursor:"pointer", flexShrink:0, transition:"background .2s" }}>
                              <span style={{ position:"absolute", top:3, left: d.closed ? 3 : 21, width:20, height:20, borderRadius:"50%", background:"#fff", transition:"left .2s", boxShadow:"0 1px 3px rgba(0,0,0,.4)" }} />
                            </button>
                            <div style={{ width:96, flexShrink:0 }}>
                              <div style={{ fontSize:14, fontWeight:700, color:T.t1 }}>{DAY_LONG[i]}</div>
                              <div style={{ fontSize:11, color: d.closed ? T.danger : T.t4, fontWeight:600 }}>{d.closed ? "Lukket" : isToday ? "I dag" : wknd ? "Weekend" : "Hverdag"}</div>
                            </div>
                            {d.closed ? (
                              <span style={{ color:T.t4, fontSize:13 }}>Ingen online booking denne dag</span>
                            ) : (
                              <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                                <select aria-label={`${DAY_LONG[i]} åbner`} value={d.open} onChange={e => setDay(i, { open: e.target.value })} style={tIn}>
                                  {TIME_OPTS.includes(d.open) ? null : <option value={d.open}>{d.open}</option>}
                                  {TIME_OPTS.filter(t => t !== "24:00").map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                                <span style={{ color:T.t4, fontWeight:700 }}>–</span>
                                <select aria-label={`${DAY_LONG[i]} lukker`} value={d.close} onChange={e => setDay(i, { close: e.target.value })} style={tIn}>
                                  {TIME_OPTS.includes(d.close) ? null : <option value={d.close}>{d.close}</option>}
                                  {TIME_OPTS.filter(t => t > d.open).map(t => <option key={t} value={t}>{t === "24:00" ? "24:00 (midnat)" : t}</option>)}
                                </select>
                                <span style={{ color: bad ? T.danger : T.t3, fontSize:12, fontWeight:600, fontVariantNumeric:"tabular-nums" }}>
                                  {bad ? `Mindst ${SM} min` : (() => { const m = toMin(d.close) - toMin(d.open); return `${Math.floor(m/60)} t${m%60 ? ` ${m%60} min` : ""}`; })()}
                                </span>
                              </div>
                            )}
                            <button type="button" onClick={() => setHoursPreviewDay(i)} aria-label={`Vis tider for ${DAY_LONG[i]}`}
                              style={{ marginLeft:"auto", padding:"6px 10px", minHeight:32, borderRadius:8, border:`1px solid ${hoursPreviewDay===i ? T.accentBorder : T.border}`, background: hoursPreviewDay===i ? T.accentDim : "transparent", color: hoursPreviewDay===i ? T.accent : T.t3, fontSize:11.5, fontWeight:700, cursor:"pointer", fontFamily:FF }}>
                              Vis tider
                            </button>
                          </div>
                        );
                      })}
                    </div>
                    <p style={{ color: allClosed || tooShort ? T.danger : T.t4, fontSize:12, margin:"12px 0 0", fontWeight: allClosed || tooShort ? 600 : 400 }}>
                      {allClosed ? "⚠️ Alle dage er lukket – kunder kan slet ikke booke. Åbn mindst én dag."
                        : tooShort ? `⚠️ En åben dag har under ${SM} minutters åbningstid – ret den markerede dag.`
                        : `Åbent ${openCount} ${openCount === 1 ? "dag" : "dage"} om ugen · ${hoursSummary(hoursDraft, "da")}`}
                    </p>
                  </>
                )}

                {/* Interval */}
                {card(
                  <>
                    {lbl("Interval mellem tider")}
                    <p style={{ color:T.t4, fontSize:12.5, margin:"0 0 14px", lineHeight:1.5 }}>Hvor tæt bookingtiderne ligger. 30 minutter passer de fleste.</p>
                    <div style={{ display:"flex", gap:8 }}>
                      {ALLOWED_SLOT_MINUTES.map(m => {
                        const on = (hoursDraft.slotMinutes || 30) === m;
                        return (
                          <button key={m} onClick={()=>setDraft({ slotMinutes:m })}
                            style={{ padding:"10px 20px", borderRadius:10, border:`1px solid ${on?T.accentBorder:T.border}`, background:on?T.accentDim:"transparent", color:on?T.accent:T.t3, fontSize:14, fontWeight:700, cursor:"pointer", fontFamily:FF }}>
                            {m} min
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Særlige åbningstider for enkelte datoer */}
                {card(
                  <>
                    {lbl("Særlige åbningstider")}
                    <p style={{ color:T.t4, fontSize:12.5, margin:"0 0 14px", lineHeight:1.5 }}>Andre tider på en bestemt dato – fx juleaften 10:00–14:00. Gælder kun den dato og kan også åbne en dag, der normalt er lukket.</p>
                    {(() => {
                      const sp = hoursDraft.specialDates || {};
                      const si = specialInput;
                      const okNew = si.date && si.date >= todayISO && toMin(si.close) - toMin(si.open) >= SM;
                      const sel = { background:T.bg0, border:`1px solid ${T.border}`, borderRadius:10, color:T.t1, fontSize:15, fontWeight:700, padding:"9px 10px", minHeight:44, fontFamily:FF, colorScheme:"dark", cursor:"pointer" };
                      return (
                        <>
                          <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap", marginBottom: Object.keys(sp).length ? 14 : 0 }}>
                            <input type="date" value={si.date} min={todayISO} aria-label="Dato" onChange={e=>setSpecialInput(v=>({ ...v, date:e.target.value }))} style={{ ...sel, fontSize:16, fontWeight:600 }} />
                            <select aria-label="Åbner" value={si.open} onChange={e=>setSpecialInput(v=>({ ...v, open:e.target.value }))} style={sel}>
                              {TIME_OPTS.filter(t => t !== "24:00").map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                            <span style={{ color:T.t4, fontWeight:700 }}>–</span>
                            <select aria-label="Lukker" value={si.close} onChange={e=>setSpecialInput(v=>({ ...v, close:e.target.value }))} style={sel}>
                              {TIME_OPTS.filter(t => t > si.open).map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                            <button type="button" disabled={!okNew}
                              onClick={()=>{ if(!okNew) return; setHoursDraft(h=>normalizeHours({ ...h, specialDates:{ ...(h.specialDates||{}), [si.date]:{ open:si.open, close:si.close } }, closedDates:(h.closedDates||[]).filter(x=>x!==si.date) })); setSpecialInput(v=>({ ...v, date:"" })); }}
                              style={{ padding:"10px 18px", minHeight:44, borderRadius:10, border:`1px solid ${okNew?T.accentBorder:T.border}`, background:okNew?T.accentDim:"transparent", color:okNew?T.accent:T.t4, fontSize:13, fontWeight:700, cursor:okNew?"pointer":"not-allowed", fontFamily:FF }}>
                              + Tilføj
                            </button>
                          </div>
                          {Object.keys(sp).length > 0 && (
                            <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                              {Object.keys(sp).sort().map(d => (
                                <span key={d} style={{ display:"inline-flex", alignItems:"center", gap:8, fontSize:12.5, fontWeight:600, color:T.accent, background:T.accentDim, border:`1px solid ${T.accentBorder}`, borderRadius:8, padding:"6px 8px 6px 11px", fontVariantNumeric:"tabular-nums" }}>
                                  {fmtDate(d)} · {sp[d].open}–{sp[d].close}
                                  <button type="button" aria-label={`Fjern ${d}`}
                                    onClick={()=>setHoursDraft(h=>{ const n = { ...(h.specialDates||{}) }; delete n[d]; return normalizeHours({ ...h, specialDates:n }); })}
                                    style={{ display:"flex", alignItems:"center", justifyContent:"center", width:18, height:18, borderRadius:5, background:"rgba(255,255,255,.08)", border:"none", color:"inherit", cursor:"pointer", padding:0 }}>
                                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </>
                )}

                {/* Lukkede datoer (ferie/helligdage) */}
                {card(
                  <>
                    {lbl("Lukkede datoer")}
                    <p style={{ color:T.t4, fontSize:12.5, margin:"0 0 14px", lineHeight:1.5 }}>Enkeltdage hvor I holder lukket – ferie, helligdage osv. Kunder kan ikke booke disse datoer.</p>
                    <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap", marginBottom: (hoursDraft.closedDates||[]).length ? 14 : 0 }}>
                      <input type="date" value={closedDateInput} min={todayISO} onChange={e=>setClosedDateInput(e.target.value)}
                        style={{ background:T.bg0, border:`1px solid ${T.border}`, borderRadius:10, color:T.t1, fontSize:16, fontWeight:600, padding:"10px 12px", minHeight:44, fontFamily:FF, colorScheme:"dark" }} />
                      <button disabled={!closedDateInput}
                        onClick={()=>{ if(!closedDateInput) return; setHoursDraft(h=>({ ...h, closedDates:[...new Set([...(h.closedDates||[]), closedDateInput])].sort() })); setClosedDateInput(""); }}
                        style={{ padding:"10px 18px", borderRadius:10, border:`1px solid ${closedDateInput?T.accentBorder:T.border}`, background:closedDateInput?T.accentDim:"transparent", color:closedDateInput?T.accent:T.t4, fontSize:13, fontWeight:700, cursor:closedDateInput?"pointer":"default", fontFamily:FF }}>
                        + Tilføj lukket dato
                      </button>
                    </div>
                    {(hoursDraft.closedDates||[]).length > 0 && (
                      <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                        {hoursDraft.closedDates.map(d => {
                          const past = d < todayISO;
                          return (
                            <span key={d} style={{ display:"inline-flex", alignItems:"center", gap:7, fontSize:12.5, fontWeight:600, color:past?T.t4:T.danger, background:past?"rgba(255,255,255,.04)":T.dangerDim, border:`1px solid ${past?T.border:T.dangerBorder}`, borderRadius:8, padding:"6px 8px 6px 11px", fontVariantNumeric:"tabular-nums", textDecoration:past?"line-through":"none" }}>
                              {fmtDate(d)}
                              <button onClick={()=>setHoursDraft(h=>({ ...h, closedDates:(h.closedDates||[]).filter(x=>x!==d) }))}
                                aria-label={`Fjern ${d}`}
                                style={{ display:"flex", alignItems:"center", justifyContent:"center", width:18, height:18, borderRadius:5, background:"rgba(255,255,255,.08)", border:"none", color:"inherit", cursor:"pointer", padding:0 }}>
                                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                              </button>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}

                {/* Preview */}
                {card(
                  <>
                    {lbl(`Forhåndsvisning · ${DAY_LONG[hoursPreviewDay]}`)}
                    {pd.closed ? (
                      <p style={{ color:T.t4, fontSize:13, margin:"10px 0 0" }}>{DAY_LONG[hoursPreviewDay]} er lukket – kunder kan ikke booke den dag.</p>
                    ) : dayBad(pd) ? (
                      <p style={{ color:T.t4, fontSize:13, margin:"10px 0 0" }}>Ret åbningstiden for at se tiderne.</p>
                    ) : (
                      <>
                        <p style={{ color:T.t2, fontSize:13.5, margin:"6px 0 14px", lineHeight:1.6 }}>
                          <strong style={{ color:T.accent }}>{preview.length}</strong> starttider · {pd.open}–{pd.close} · hver {hoursDraft.slotMinutes} min
                        </p>
                        <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                          {preview.map(t => (
                            <span key={t} style={{ fontSize:12, fontWeight:600, color:T.t2, background:T.bg0, border:`1px solid ${T.border}`, borderRadius:8, padding:"5px 9px", fontVariantNumeric:"tabular-nums" }}>{t}</span>
                          ))}
                        </div>
                        {unfit.length > 0 && (
                          <p style={{ color:T.gold, fontSize:12.5, margin:"14px 0 0", lineHeight:1.5, fontWeight:600 }}>
                            ⚠️ Vinduet er for kort til: {unfit.map(([,l])=>l).join(", ")}. Disse biltyper kan ikke bookes med de nuværende tider.
                          </p>
                        )}
                      </>
                    )}
                  </>,
                  { background:"transparent" }
                )}

                {/* Save bar */}
                <div style={{ display:"flex", alignItems:"center", gap:12, position:"sticky", bottom: narrow ? "calc(57px + env(safe-area-inset-bottom))" : 0, background:T.bg0, padding:"14px 0", borderTop:`1px solid ${T.border}` }}>
                  <button onClick={saveHours} disabled={!hoursDirty || invalid || hoursSaving}
                    style={{ padding:"12px 28px", borderRadius:10, border:"none", background: (!hoursDirty || invalid) ? "rgba(255,255,255,.08)" : T.accent, color:(!hoursDirty || invalid) ? T.t4 : "#052010", fontSize:14, fontWeight:700, cursor:(!hoursDirty || invalid || hoursSaving) ? "default" : "pointer", fontFamily:FF }}>
                    {hoursSaving ? "Gemmer…" : "Gem åbningstider"}
                  </button>
                  {hoursDirty && !hoursSaving && (
                    <button onClick={()=>setHoursDraft(hours)}
                      style={{ padding:"12px 20px", borderRadius:10, border:`1px solid ${T.border}`, background:"transparent", color:T.t3, fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:FF }}>
                      Fortryd
                    </button>
                  )}
                  <span style={{ color:T.t4, fontSize:12.5 }}>
                    {hoursDirty ? "Ugemte ændringer" : hoursIsDefault ? "Bruger standard (alle dage 15:30–22:00)" : "Gemt"}
                  </span>
                </div>
              </div>
            );
          })()}

          {/* ── INDSTILLINGER (firma) ── */}
          {tab === "settings" && (() => {
            const d = settingsDraft;
            const set = (patch) => setSettingsDraft(v => ({ ...v, ...patch }));
            const setBi = (k, lang, val) => setSettingsDraft(v => ({ ...v, [k]: { ...v[k], [lang]: val } }));
            const norm = normalizeSettings(d);
            // Fields the server would silently fall back on — flag them in the UI.
            const bad = {
              phone: d.phone.trim() !== "" && norm.phone !== d.phone.trim(),
              email: d.email.trim() !== "" && norm.email !== d.email.trim().toLowerCase(),
              instagram: d.instagram.trim() !== "" && norm.instagram !== d.instagram.replace(/^@/, "").trim(),
              facebook: d.facebook.trim() !== "" && norm.facebook !== d.facebook.trim(),
            };
            const anyBad = Object.values(bad).some(Boolean);
            async function save() {
              if (settingsSaving || anyBad) return;
              setSettingsSaving(true);
              try {
                const r = await fetch("/api/admin/content", { method:"POST", headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" }, body: JSON.stringify({ type:"settings", settings: d }) });
                if (r.ok) { const j = await r.json(); const v = normalizeSettings(j.settings); setSiteSettings(v); setSettingsDraft(v); addToast("ok", "Indstillinger gemt – siden opdateres inden for et minut"); }
                else if (r.status === 401 || r.status === 403) { try { sessionStorage.removeItem("adm"); } catch {} setAuthed(false); setSecret(""); setLoginErr("Session udløbet – log ind igen."); }
                else addToast("err", "Kunne ikke gemme — prøv igen");
              } catch { addToast("err", "Netværksfejl — prøv igen"); }
              finally { setSettingsSaving(false); }
            }
            const box = { background:T.bg1, border:`1px solid ${T.border}`, borderRadius:16, padding:24, marginBottom:20 };
            const lab = (t, hint) => (<><p style={{ fontSize:10, letterSpacing:2, fontWeight:700, color:T.t3, textTransform:"uppercase", margin:"0 0 4px" }}>{t}</p>{hint && <p style={{ color:T.t4, fontSize:12.5, margin:"0 0 14px", lineHeight:1.5 }}>{hint}</p>}</>);
            const inp = (isBad) => ({ width:"100%", boxSizing:"border-box", background:T.bg0, border:`1px solid ${isBad ? T.dangerBorder : T.border}`, borderRadius:10, color:T.t1, fontSize:16, fontWeight:600, padding:"12px 14px", minHeight:46, fontFamily:FF });
            const field = (label, key, ph, help) => (
              <label style={{ display:"block", marginBottom:14 }}>
                <span style={{ display:"block", fontSize:12.5, color:T.t2, fontWeight:600, marginBottom:6 }}>{label}</span>
                <input value={d[key]} placeholder={ph} onChange={e => set({ [key]: e.target.value })} style={inp(bad[key])} />
                {bad[key] ? <span style={{ display:"block", color:T.danger, fontSize:12, marginTop:5, fontWeight:600 }}>{help}</span> : null}
              </label>
            );
            return (
              <div style={{ maxWidth:760 }}>
                <p style={{ color:T.t3, fontSize:13.5, lineHeight:1.6, margin:"0 0 22px", maxWidth:640 }}>
                  Kontaktoplysninger og tekster, der vises på hele hjemmesiden – topbanner, menu, kontaktsiden, footer, chat og Google-data. Ændringer slår igennem inden for ca. et minut.
                </p>

                <div style={box}>
                  {lab("Kontakt", "Vises overalt på siden, i chatten og i Googles virksomhedsdata.")}
                  <div style={{ display:"grid", gridTemplateColumns: narrow ? "1fr" : "1fr 1fr", gap:"0 16px" }}>
                    {field("Telefon", "phone", "+45 12 34 56 78", "Ugyldigt telefonnummer – brug fx +45 12 34 56 78")}
                    {field("E-mail", "email", "info@firma.dk", "Ugyldig e-mailadresse")}
                  </div>
                </div>

                <div style={box}>
                  {lab("Sociale medier")}
                  <div style={{ display:"grid", gridTemplateColumns: narrow ? "1fr" : "1fr 1fr", gap:"0 16px" }}>
                    {field("Instagram-brugernavn", "instagram", "elitevasksjaelland", "Kun bogstaver, tal, punktum og _ (uden @)")}
                    {field("Facebook-link", "facebook", "https://www.facebook.com/…", "Skal være et https://facebook.com/…-link")}
                  </div>
                </div>

                <div style={box}>
                  {lab("Topbanner", "Den grønne linje øverst på forsiden. Kort og konkret virker bedst (maks. 90 tegn).")}
                  {[["annMain","Hovedtekst"],["annSub","Undertekst"]].map(([k, l]) => (
                    <div key={k} style={{ display:"grid", gridTemplateColumns: narrow ? "1fr" : "1fr 1fr", gap:"0 16px" }}>
                      <label style={{ display:"block", marginBottom:14 }}>
                        <span style={{ display:"block", fontSize:12.5, color:T.t2, fontWeight:600, marginBottom:6 }}>{l} · dansk</span>
                        <input maxLength={90} value={d[k].da} onChange={e => setBi(k, "da", e.target.value)} style={inp(false)} />
                      </label>
                      <label style={{ display:"block", marginBottom:14 }}>
                        <span style={{ display:"block", fontSize:12.5, color:T.t2, fontWeight:600, marginBottom:6 }}>{l} · engelsk</span>
                        <input maxLength={90} value={d[k].en} onChange={e => setBi(k, "en", e.target.value)} style={inp(false)} />
                      </label>
                    </div>
                  ))}
                  <div style={{ marginTop:4, borderRadius:10, overflow:"hidden", border:`1px solid ${T.border}` }}>
                    <div style={{ background:"linear-gradient(90deg,#0f5a2c,#15703a)", color:"#fff", fontSize:13, padding:"10px 14px", display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
                      <strong>{norm.annMain.da}</strong><span style={{ opacity:.85 }}>{norm.annSub.da}</span>
                    </div>
                  </div>
                </div>

                <div style={{ ...box, background:"rgba(245,166,35,.06)", borderColor:"rgba(245,166,35,.25)" }}>
                  <p style={{ margin:0, color:T.t2, fontSize:13, lineHeight:1.6 }}>
                    <strong style={{ color:T.amber }}>Bemærk:</strong> Booking-e-mails (bekræftelse, påmindelse, annullering) bruger af sikkerhedshensyn stadig de oprindelige kontaktoplysninger. Skifter I telefonnummer eller e-mail, så giv besked, så de også opdateres.
                  </p>
                </div>

                <div style={{ display:"flex", alignItems:"center", gap:12, position:"sticky", bottom: narrow ? "calc(57px + env(safe-area-inset-bottom))" : 0, background:T.bg0, padding:"14px 0", borderTop:`1px solid ${T.border}`, flexWrap:"wrap" }}>
                  <button onClick={save} disabled={!settingsDirty || anyBad || settingsSaving}
                    style={{ padding:"12px 28px", borderRadius:10, border:"none", background:(!settingsDirty || anyBad) ? "rgba(255,255,255,.08)" : T.accent, color:(!settingsDirty || anyBad) ? T.t4 : "#052010", fontSize:14, fontWeight:700, cursor:(!settingsDirty || anyBad) ? "not-allowed" : "pointer", fontFamily:FF, minHeight:44 }}>
                    {settingsSaving ? "Gemmer…" : "Gem indstillinger"}
                  </button>
                  {settingsDirty && !settingsSaving && (
                    <button onClick={() => setSettingsDraft(siteSettings)} style={{ padding:"12px 20px", borderRadius:10, border:`1px solid ${T.border}`, background:"transparent", color:T.t3, fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:FF, minHeight:44 }}>Fortryd</button>
                  )}
                  <button onClick={() => setSettingsDraft(DEFAULT_SETTINGS)} style={{ marginLeft:"auto", padding:"10px 14px", borderRadius:10, border:`1px solid ${T.border}`, background:"transparent", color:T.t3, fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:FF, minHeight:40 }}>Nulstil til standard</button>
                </div>
              </div>
            );
          })()}

          {/* ── GALLERY ── */}
          {tab === "gallery" && (
            <>
              <div style={{ ...surface(uploadOpen), marginBottom:16, overflow:"hidden" }}>
                <button type="button" onClick={() => setUploadOpen(o => !o)}
                  style={{ width:"100%", display:"flex", alignItems:"center", gap:11, padding:"14px 18px", background:"transparent", border:"none", cursor:"pointer", fontFamily:FF, textAlign:"left" }}>
                  <span style={{ width:26, height:26, borderRadius:7, background:uploadOpen?T.accent:T.accentDim, border:`1px solid ${T.accentBorder}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"background .15s" }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={uploadOpen?T.bg0:T.accent} strokeWidth="3" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  </span>
                  <span style={{ flex:1, fontSize:14, fontWeight:700, color:T.t1 }}>Tilføj billede</span>
                  <span style={{ fontSize:11.5, color:T.t4 }}>Upload eller URL</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.t3} strokeWidth="2.5" strokeLinecap="round" style={{ transform:uploadOpen?"rotate(180deg)":"none", transition:"transform .2s" }}><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                {uploadOpen && (
                <div style={{ padding:"0 18px 18px", borderTop:`1px solid ${T.border}`, paddingTop:16 }}>

                {/* Dropzone */}
                <div
                  style={{ border:`2px dashed ${dragOver ? T.accent : hoverDropzone ? "rgba(55,210,120,.35)" : "rgba(55,210,120,.2)"}`, borderRadius:12, padding:"40px 24px", textAlign:"center", cursor:"pointer", transition:"all .2s", background:dragOver?"rgba(55,210,120,.04)":"transparent", transform:dragOver?"scale(1.005)":"none" }}
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={e => onDrop(e, "gallery")}
                  onClick={() => fileRef.current?.click()}
                  onMouseEnter={() => setHoverDropzone(true)}
                  onMouseLeave={() => setHoverDropzone(false)}
                >
                  {uploadProgress !== null ? (
                    <div>
                      <p style={{ color:T.t2, fontSize:13, margin:"0 0 12px" }}>Uploader… {uploadProgress}%</p>
                      <div style={{ width:"100%", height:4, background:T.border, borderRadius:2 }}>
                        <div style={{ width:`${uploadProgress}%`, height:4, background:T.accent, borderRadius:2, transition:"width .1s linear" }}/>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div style={{ width:48, height:48, borderRadius:"50%", background:T.accentDim, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px" }}>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={T.accent} strokeWidth="2" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                      </div>
                      <p style={{ fontSize:15, fontWeight:600, color:T.t1, margin:"0 0 4px" }}>Træk et billede hertil</p>
                      <p style={{ color:T.t3, fontSize:13, margin:0 }}>eller <span style={{ color:T.accent }}>klik for at vælge</span></p>
                      <p style={{ color:T.t4, fontSize:11, marginTop:8, marginBottom:0 }}>JPG · PNG · WEBP — maks 4,5 MB</p>
                    </>
                  )}
                  <input ref={fileRef} type="file" accept="image/*" style={{ display:"none" }} onChange={e => { uploadFile(e.target.files[0], "gallery"); e.target.value = ""; }} />
                </div>

                {/* Divider */}
                <div style={{ display:"flex", alignItems:"center", gap:12, margin:"20px 0" }}>
                  <div style={{ flex:1, height:1, background:T.border }}/>
                  <span style={{ fontSize:11, color:T.t4, letterSpacing:1, textTransform:"uppercase", whiteSpace:"nowrap" }}>eller URL</span>
                  <div style={{ flex:1, height:1, background:T.border }}/>
                </div>

                <div style={{ display:"flex", gap:8 }}>
                  <input style={{ flex:1, padding:"11px 14px", borderRadius:8, border:`1px solid ${T.border}`, background:T.bg0, color:T.t1, fontSize:16, outline:"none", fontFamily:FF }} placeholder="https://…" value={urlInput} onChange={e => setUrlInput(e.target.value)} />
                  <button onClick={() => addUrl("gallery")} disabled={cLoading||!urlInput.trim()}
                    style={{ padding:"11px 20px", background:T.accent, color:T.bg0, fontWeight:700, fontSize:13, borderRadius:8, border:"none", cursor:urlInput.trim()&&!cLoading?"pointer":"not-allowed", opacity:urlInput.trim()&&!cLoading?1:.4, whiteSpace:"nowrap", fontFamily:FF }}>
                    {cLoading ? "…" : "Tilføj"}
                  </button>
                </div>
                <input style={{ width:"100%", padding:"11px 14px", borderRadius:8, border:`1px solid ${T.border}`, background:T.bg0, color:T.t1, fontSize:16, outline:"none", fontFamily:FF, marginTop:8, boxSizing:"border-box" }} placeholder="Billedtekst (valgfri)" value={captionInput} onChange={e => setCaptionInput(e.target.value)} />
                <select value={albumInput} onChange={e => setAlbumInput(e.target.value)}
                  style={{ width:"100%", padding:"11px 14px", borderRadius:8, border:`1px solid ${T.border}`, background:T.bg0, color:T.t1, fontSize:14, outline:"none", fontFamily:FF, marginTop:8, boxSizing:"border-box", cursor:"pointer" }}>
                  <option value="Enkelt">Enkelt billede</option>
                  <option value="Før & Efter">Før & Efter</option>
                </select>
                </div>
                )}
              </div>

              <Toolbar>
                <SearchBox value={galQuery} onChange={setGalQuery} placeholder="Søg i billedtekster…" count={galFiltered.length} />
                <FilterChip active={galAlbum === "*"} onClick={() => setGalAlbum("*")} count={gallery.length}>Alle</FilterChip>
                {galAlbums.map(a => (
                  <FilterChip key={a} active={galAlbum === a} onClick={() => setGalAlbum(a)} count={gallery.filter(g => (g.album||"Enkelt") === a).length}>{a}</FilterChip>
                ))}
                <div style={{ flex:1 }} />
                <ToolButton onClick={() => { setGalSelect(v => !v); setGalSel(new Set()); }} tone={galSelect ? "accent" : undefined}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  {galSelect ? "Færdig" : "Vælg flere"}
                </ToolButton>
              </Toolbar>

              <SelectionBar
                n={galSel.size} total={galFiltered.length}
                onAll={() => setGalSel(new Set(galFiltered.map(i => i.id)))}
                onNone={() => setGalSel(new Set())}>
                <select value="" onChange={e => { if (e.target.value) bulkAlbum(e.target.value); }}
                  style={{ padding:"8px 11px", borderRadius:8, border:`1px solid ${T.border}`, background:T.bg0, color:T.t2, fontSize:12.5, fontFamily:FF, cursor:"pointer", outline:"none" }}>
                  <option value="">Flyt til album…</option>
                  <option value="Enkelt">Enkelt billede</option>
                  <option value="Før & Efter">Før &amp; Efter</option>
                </select>
                <ToolButton tone="danger" onClick={() => promptDelete(`Slet ${galSel.size} ${galSel.size===1?"billede":"billeder"} permanent?`, bulkDeleteGallery)}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                  Slet valgte
                </ToolButton>
              </SelectionBar>

              {gallery.length > 0 && galFiltered.length === 0 && (
                <EmptyState
                  icon={<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>}
                  title="Ingen billeder matcher"
                  hint="Prøv en anden søgning eller vælg et andet album." />
              )}

              {/* Unified gallery grid: default items + KV items */}
              <div style={{ display:"grid", gridTemplateColumns:`repeat(auto-fill, minmax(${narrow?"150px":"215px"},1fr))`, gap:14 }}>
                {galAlbum === "*" && !galQuery.trim() && DEFAULT_ALBUM.map(item => (
                  <div key={item.id} style={{ borderRadius:12, overflow:"hidden", background:T.bg1, border:`1px solid ${T.border}`, boxShadow:T.shadow, display:"flex", flexDirection:"column" }}>
                    <div style={{ position:"relative", overflow:"hidden" }}>
                      <img src={item.url} alt={item.caption||""} style={{ width:"100%", aspectRatio:"4/3", objectFit:"cover", display:"block" }} />
                      <span style={{ position:"absolute", top:8, right:8, background:"rgba(212,175,55,.15)", color:"#d4af37", border:"1px solid rgba(212,175,55,.3)", borderRadius:20, padding:"2px 10px", fontSize:11, fontWeight:700 }}>Standard</span>
                    </div>
                    {item.caption && (
                      <div style={{ padding:"8px 10px", borderTop:`1px solid ${T.border}` }}>
                        <span style={{ fontSize:11, color:T.t3, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", display:"block" }}>{item.caption}</span>
                      </div>
                    )}
                  </div>
                ))}
                {galFiltered.map((item, gi) => {
                  const isEditingThis = editingGallery?.id === item.id;
                  const picked = galSel.has(item.id);
                  return (
                    <div key={item.id}
                      onClick={() => { if (galSelect) toggleGalSel(item.id); }}
                      style={{ borderRadius:12, overflow:"hidden", background:T.bg1, border:`1px solid ${picked?T.accent:hoveredId===item.id?T.accentBorder:T.border}`, boxShadow:picked?`0 0 0 2px ${T.accentDim}`:hoveredId===item.id?T.shadowL:T.shadow, transition:"border .2s, box-shadow .2s, transform .15s", transform:hoveredId===item.id&&!galSelect?"translateY(-2px)":"none", display:"flex", flexDirection:"column", cursor:galSelect?"pointer":"default" }}
                      onMouseEnter={() => setHoveredId(item.id)}
                      onMouseLeave={() => setHoveredId(null)}
                    >
                      <div className="ev-thumb" style={{ position:"relative", overflow:"hidden", background:"rgba(255,255,255,.03)" }}>
                        <img src={item.url} alt={item.caption||""} loading="lazy"
                          onError={e => { e.currentTarget.style.visibility = "hidden"; e.currentTarget.parentElement.dataset.broken = "1"; }}
                          style={{ width:"100%", aspectRatio:"4/3", objectFit:"cover", display:"block" }} />
                        {/* A missing image used to render as raw alt text, which
                            looked like a layout bug rather than a dead link. */}
                        <span data-fallback style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:6, color:T.t4, pointerEvents:"none", transition:"opacity .2s" }}>
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M3 16l5-5 4 4 3-3 6 6"/><line x1="3" y1="3" x2="21" y2="21"/></svg>
                          <span style={{ fontSize:10.5 }}>Billedet kunne ikke hentes</span>
                        </span>

                        {/* Multi-select tick */}
                        {galSelect && (
                          <span style={{ position:"absolute", top:8, left:8, width:22, height:22, borderRadius:6, display:"flex", alignItems:"center", justifyContent:"center", zIndex:3,
                            background: picked ? T.accent : "rgba(0,0,0,.55)", border:`1px solid ${picked ? T.accent : "rgba(255,255,255,.35)"}` }}>
                            {picked && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={T.bg0} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                          </span>
                        )}

                        {/* Order controls — the stored order is what visitors see */}
                        {!galSelect && !isEditingThis && hoveredId === item.id && galAlbum === "*" && !galQuery.trim() && (
                          <div style={{ position:"absolute", top:8, left:8, zIndex:3 }} onClick={e => e.stopPropagation()}>
                            <ReorderButtons
                              first={gi === 0} last={gi === galFiltered.length - 1}
                              onUp={() => reorder("gallery", gallery, setGallery, item.id, -1)}
                              onDown={() => reorder("gallery", gallery, setGallery, item.id, 1)} />
                          </div>
                        )}

                        {!isEditingThis && !galSelect && (
                          <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,.55)", display:"flex", alignItems:"center", justifyContent:"center", gap:8, opacity:hoveredId===item.id?1:0, transition:".2s" }}>
                            <button onClick={() => setPreviewItem(item)}
                              style={{ width:36, height:36, borderRadius:"50%", background:"rgba(255,255,255,.12)", border:"1px solid rgba(255,255,255,.25)", color:"#fff", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                            </button>
                            <button onClick={() => setEditingGallery(withSnapshot({ id:item.id, caption:item.caption||"", album:item.album||"Enkelt" }, GAL_KEYS))}
                              style={{ width:36, height:36, borderRadius:"50%", background:"rgba(255,255,255,.12)", border:"1px solid rgba(255,255,255,.25)", color:"#fff", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            </button>
                            <button onClick={() => promptDelete("Slet dette billede fra galleriet?", () => deleteItem("gallery", item.id, item.source==="upload"?item.url:null))}
                              style={{ width:36, height:36, borderRadius:"50%", background:"rgba(255,255,255,.12)", border:"1px solid rgba(255,255,255,.25)", color:"#fff", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                            </button>
                          </div>
                        )}
                      </div>
                      {isEditingThis && (
                        <div style={{ padding:"12px 12px 10px", display:"flex", flexDirection:"column", gap:8 }}>
                          <input
                            value={editingGallery.caption}
                            onChange={e => setEditingGallery(d => ({...d, caption:e.target.value}))}
                            placeholder="Billedtekst…"
                            style={{ width:"100%", padding:"8px 10px", borderRadius:7, border:`1px solid ${T.accentBorder}`, background:T.bg0, color:T.t1, fontSize:12, outline:"none", fontFamily:FF, boxSizing:"border-box" }}
                          />
                          <select
                            value={editingGallery.album}
                            onChange={e => setEditingGallery(d => ({...d, album:e.target.value}))}
                            style={{ width:"100%", padding:"8px 10px", borderRadius:7, border:`1px solid ${T.border}`, background:T.bg0, color:editingGallery.album?T.t1:T.t4, fontSize:12, outline:"none", fontFamily:FF, cursor:"pointer" }}
                          >
                            <option value="Enkelt">Enkelt billede</option>
                            <option value="Før & Efter">Før &amp; Efter</option>
                          </select>
                          <div style={{ display:"flex", gap:6 }}>
                            <button
                              onClick={async () => {
                                try {
                                  const res = await fetch("/api/admin/content", {
                                    method:"PUT",
                                    headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" },
                                    body: JSON.stringify({ type:"gallery", id:item.id, item:{ caption:editingGallery.caption, album:editingGallery.album } }),
                                  });
                                  if (authFailed(res.status)) return;
                                  if (!res.ok) { addToast("err", "Kunne ikke gemme – prøv igen"); return; }
                                  addToast("ok", "Gemt!");
                                  setEditingGallery(null);
                                  fetchContent("gallery");
                                } catch { addToast("err", "Netværksfejl"); }
                              }}
                              style={{ flex:1, padding:"7px 0", minHeight:40, background:T.accent, color:T.bg0, border:"none", borderRadius:7, fontWeight:700, fontSize:12, cursor:"pointer", fontFamily:FF }}
                            >Gem</button>
                            <button
                              onClick={() => setEditingGallery(null)}
                              style={{ flex:1, padding:"7px 0", minHeight:40, background:"rgba(255,255,255,.06)", color:T.t3, border:"none", borderRadius:7, fontWeight:600, fontSize:12, cursor:"pointer", fontFamily:FF }}
                            >Annuller</button>
                          </div>
                        </div>
                      )}
                      {!isEditingThis && item.caption && (
                        <div style={{ padding:"8px 10px", borderTop:`1px solid ${T.border}` }}>
                          <span style={{ fontSize:11, color:T.t3, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", display:"block" }}>{item.caption}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {gallery.length === 0 && (
                <p style={{ fontSize:12, color:T.t3, marginTop:12, textAlign:"center" }}>De {DEFAULT_ALBUM.length} faste billeder vises altid på siden. Tilføj dine egne billeder ovenfor.</p>
              )}
            </>
          )}

          {/* ── FØR & EFTER ── */}
          {tab === "beforeafter" && (
            <>
              <div style={{ background:T.bg1, border:`1px solid ${T.border}`, borderRadius:16, padding:24, marginBottom:32 }}>
                <p style={{ fontSize:10, letterSpacing:2, fontWeight:700, color:T.t3, textTransform:"uppercase", margin:"0 0 16px" }}>Tilføj før/efter-par</p>

                {/* File uploads */}
                <div style={{ display:"grid", gridTemplateColumns:narrow?"1fr":"1fr 1fr", gap:12 }}>
                  <div>
                    <p style={{ fontSize:11, color:T.t4, margin:"0 0 6px", fontWeight:600 }}>Før-billede</p>
                    <div onClick={() => baBeforeRef.current?.click()}
                      style={{ border:`2px dashed ${baBeforeFile?T.accentBorder:"rgba(55,210,120,.2)"}`, borderRadius:10, padding:"22px 14px", textAlign:"center", cursor:"pointer", background:baBeforeFile?"rgba(55,210,120,.04)":"transparent" }}>
                      <p style={{ fontSize:13, color:baBeforeFile?T.accent:T.t3, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{baBeforeFile ? baBeforeFile.name : "Vælg før-billede"}</p>
                      <input ref={baBeforeRef} type="file" accept="image/*" style={{ display:"none" }} onChange={e => { setBaBeforeFile(e.target.files[0] || null); e.target.value = ""; }} />
                    </div>
                  </div>
                  <div>
                    <p style={{ fontSize:11, color:T.t4, margin:"0 0 6px", fontWeight:600 }}>Efter-billede</p>
                    <div onClick={() => baAfterRef.current?.click()}
                      style={{ border:`2px dashed ${baAfterFile?T.accentBorder:"rgba(55,210,120,.2)"}`, borderRadius:10, padding:"22px 14px", textAlign:"center", cursor:"pointer", background:baAfterFile?"rgba(55,210,120,.04)":"transparent" }}>
                      <p style={{ fontSize:13, color:baAfterFile?T.accent:T.t3, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{baAfterFile ? baAfterFile.name : "Vælg efter-billede"}</p>
                      <input ref={baAfterRef} type="file" accept="image/*" style={{ display:"none" }} onChange={e => { setBaAfterFile(e.target.files[0] || null); e.target.value = ""; }} />
                    </div>
                  </div>
                </div>

                <input style={{ width:"100%", padding:"11px 14px", borderRadius:8, border:`1px solid ${T.border}`, background:T.bg0, color:T.t1, fontSize:16, outline:"none", fontFamily:FF, marginTop:12, boxSizing:"border-box" }} placeholder="Billedtekst (valgfri)" value={baCaption} onChange={e => setBaCaption(e.target.value)} />

                <button onClick={uploadBeforeAfter} disabled={baLoading||!baBeforeFile||!baAfterFile}
                  style={{ width:"100%", marginTop:12, padding:"12px 0", background:T.accent, color:T.bg0, fontWeight:700, fontSize:14, borderRadius:8, border:"none", cursor:(baLoading||!baBeforeFile||!baAfterFile)?"not-allowed":"pointer", opacity:(baLoading||!baBeforeFile||!baAfterFile)?.4:1, fontFamily:FF }}>
                  {baLoading ? "…" : "Upload"}
                </button>

                {/* Divider */}
                <div style={{ display:"flex", alignItems:"center", gap:12, margin:"20px 0" }}>
                  <div style={{ flex:1, height:1, background:T.border }}/>
                  <span style={{ fontSize:11, color:T.t4, letterSpacing:1, textTransform:"uppercase", whiteSpace:"nowrap" }}>eller URL</span>
                  <div style={{ flex:1, height:1, background:T.border }}/>
                </div>

                <div style={{ display:"grid", gridTemplateColumns:narrow?"1fr":"1fr 1fr", gap:8 }}>
                  <input style={{ width:"100%", padding:"11px 14px", borderRadius:8, border:`1px solid ${T.border}`, background:T.bg0, color:T.t1, fontSize:16, outline:"none", fontFamily:FF, boxSizing:"border-box" }} placeholder="Før-URL https://…" value={baBeforeUrl} onChange={e => setBaBeforeUrl(e.target.value)} />
                  <input style={{ width:"100%", padding:"11px 14px", borderRadius:8, border:`1px solid ${T.border}`, background:T.bg0, color:T.t1, fontSize:16, outline:"none", fontFamily:FF, boxSizing:"border-box" }} placeholder="Efter-URL https://…" value={baAfterUrl} onChange={e => setBaAfterUrl(e.target.value)} />
                </div>
                <button onClick={addBeforeAfterUrl} disabled={baLoading||!baBeforeUrl.trim()||!baAfterUrl.trim()}
                  style={{ width:"100%", marginTop:8, padding:"11px 0", background:T.accentDim, color:T.accent, fontWeight:700, fontSize:13, borderRadius:8, border:`1px solid ${T.accentBorder}`, cursor:(baLoading||!baBeforeUrl.trim()||!baAfterUrl.trim())?"not-allowed":"pointer", opacity:(baLoading||!baBeforeUrl.trim()||!baAfterUrl.trim())?.4:1, fontFamily:FF }}>
                  Tilføj via URL
                </button>
              </div>

              {/* Default / Standard before-after items */}
              <div style={{ marginBottom:28 }}>
                <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
                  <span style={{ fontSize:10, letterSpacing:2, fontWeight:700, color:T.t3, textTransform:"uppercase" }}>Standardbilleder ({DEFAULT_BEFORE_AFTER.length})</span>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:`repeat(auto-fill, minmax(${narrow?"260px":"300px"},1fr))`, gap:14 }}>
                  {DEFAULT_BEFORE_AFTER.map(item => (
                    <div key={item.id} style={{ borderRadius:12, overflow:"hidden", background:T.bg1, border:`1px solid ${T.border}`, boxShadow:T.shadow, display:"flex", flexDirection:"column" }}>
                      <div style={{ display:"flex", gap:2, padding:8 }}>
                        <div style={{ flex:1, position:"relative" }}>
                          <span style={{ position:"absolute", top:6, left:6, fontSize:10, fontWeight:700, color:T.bg0, background:T.gold, borderRadius:4, padding:"2px 7px" }}>Før</span>
                          <img src={item.before} alt="" style={{ width:"100%", height:104, objectFit:"cover", borderRadius:8, display:"block" }} />
                        </div>
                        <div style={{ flex:1, position:"relative" }}>
                          <span style={{ position:"absolute", top:6, left:6, fontSize:10, fontWeight:700, color:T.bg0, background:T.accent, borderRadius:4, padding:"2px 7px" }}>Efter</span>
                          <img src={item.after} alt="" style={{ width:"100%", height:104, objectFit:"cover", borderRadius:8, display:"block" }} />
                        </div>
                      </div>
                      <div style={{ padding:"8px 10px", borderTop:`1px solid ${T.border}`, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                        {item.caption
                          ? <span style={{ fontSize:11, color:T.t3, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", flex:1, minWidth:0 }}>{item.caption}</span>
                          : <span style={{ flex:1 }}/>}
                        <span style={{ background:"rgba(212,175,55,.15)", color:"#d4af37", border:"1px solid rgba(212,175,55,.3)", borderRadius:20, padding:"2px 10px", fontSize:11, fontWeight:700, flexShrink:0, marginLeft:8 }}>Standard</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* KV / uploaded before-after items */}
              {beforeAfter.length > 0 && (
                <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
                  <span style={{ fontSize:10, letterSpacing:2, fontWeight:700, color:T.t3, textTransform:"uppercase" }}>Egne par ({beforeAfter.length})</span>
                </div>
              )}

              {beforeAfter.length > 0 ? (
                <div style={{ display:"grid", gridTemplateColumns:`repeat(auto-fill, minmax(${narrow?"260px":"300px"},1fr))`, gap:14 }}>
                  {beforeAfter.map((item, bi) => {
                    const isEditingThis = editingBA?.id === item.id;
                    return (
                      <div key={item.id}
                        style={{ borderRadius:12, overflow:"hidden", background:T.bg1, border:`1px solid ${hoveredId===item.id?T.accentBorder:T.border}`, boxShadow:hoveredId===item.id?T.shadowL:T.shadow, transition:"border .2s, box-shadow .2s", display:"flex", flexDirection:"column" }}
                        onMouseEnter={() => setHoveredId(item.id)}
                        onMouseLeave={() => setHoveredId(null)}
                      >
                        <div style={{ display:"flex", gap:2, padding:8, position:"relative" }}>
                          {hoveredId === item.id && (
                            <div style={{ position:"absolute", top:12, right:12, zIndex:4 }}>
                              <ReorderButtons
                                first={bi === 0} last={bi === beforeAfter.length - 1}
                                onUp={() => reorder("beforeafter", beforeAfter, setBeforeAfter, item.id, -1)}
                                onDown={() => reorder("beforeafter", beforeAfter, setBeforeAfter, item.id, 1)} />
                            </div>
                          )}
                          <div style={{ flex:1, position:"relative" }}>
                            <span style={{ position:"absolute", top:6, left:6, fontSize:10, fontWeight:700, color:T.bg0, background:T.gold, borderRadius:4, padding:"2px 7px", zIndex:1 }}>Før</span>
                            <img src={item.before} alt="" style={{ width:"100%", height:104, objectFit:"cover", borderRadius:8, display:"block" }} />
                          </div>
                          <div style={{ flex:1, position:"relative" }}>
                            <span style={{ position:"absolute", top:6, left:6, fontSize:10, fontWeight:700, color:T.bg0, background:T.accent, borderRadius:4, padding:"2px 7px", zIndex:1 }}>Efter</span>
                            <img src={item.after} alt="" style={{ width:"100%", height:104, objectFit:"cover", borderRadius:8, display:"block" }} />
                          </div>
                          {!isEditingThis && (
                            <div style={{ position:"absolute", inset:8, background:"rgba(0,0,0,.55)", display:"flex", alignItems:"center", justifyContent:"center", gap:8, opacity:hoveredId===item.id?1:0, transition:".2s", borderRadius:8 }}>
                              <button onClick={() => setEditingBA(withSnapshot({ id:item.id, caption:item.caption||"" }, BA_KEYS))}
                                style={{ width:36, height:36, borderRadius:"50%", background:"rgba(255,255,255,.12)", border:"1px solid rgba(255,255,255,.25)", color:"#fff", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                              </button>
                              <button onClick={() => promptDelete("Slet dette før/efter-par?", () => deleteBeforeAfter(item))}
                                style={{ width:36, height:36, borderRadius:"50%", background:"rgba(255,255,255,.12)", border:"1px solid rgba(255,255,255,.25)", color:"#fff", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                              </button>
                            </div>
                          )}
                        </div>

                        {isEditingThis ? (
                          <div style={{ padding:"4px 10px 12px", display:"flex", flexDirection:"column", gap:8 }}>
                            <input
                              value={editingBA.caption}
                              onChange={e => setEditingBA(d => ({...d, caption:e.target.value}))}
                              placeholder="Billedtekst…"
                              style={{ width:"100%", padding:"8px 10px", borderRadius:7, border:`1px solid ${T.accentBorder}`, background:T.bg0, color:T.t1, fontSize:12, outline:"none", fontFamily:FF, boxSizing:"border-box" }}
                            />
                            <div style={{ display:"flex", gap:6 }}>
                              <button onClick={() => saveBeforeAfterCaption(item.id)}
                                style={{ flex:1, padding:"7px 0", minHeight:40, background:T.accent, color:T.bg0, border:"none", borderRadius:7, fontWeight:700, fontSize:12, cursor:"pointer", fontFamily:FF }}>Gem</button>
                              <button onClick={() => setEditingBA(null)}
                                style={{ flex:1, padding:"7px 0", minHeight:40, background:"rgba(255,255,255,.06)", color:T.t3, border:"none", borderRadius:7, fontWeight:600, fontSize:12, cursor:"pointer", fontFamily:FF }}>Annuller</button>
                            </div>
                          </div>
                        ) : (
                          item.caption && (
                            <div style={{ padding:"8px 10px", borderTop:`1px solid ${T.border}` }}>
                              <span style={{ fontSize:11, color:T.t3, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", display:"block" }}>{item.caption}</span>
                            </div>
                          )
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ padding:"48px 24px", textAlign:"center" }}>
                  <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke={T.t4} strokeWidth="1.5" strokeLinecap="round" style={{ marginBottom:20, opacity:.4 }}><rect x="2" y="5" width="11" height="14" rx="2"/><rect x="11" y="5" width="11" height="14" rx="2"/><line x1="12" y1="3" x2="12" y2="21"/></svg>
                  <p style={{ fontSize:17, fontWeight:700, color:T.t2, margin:"0 0 6px" }}>Ingen egne par endnu</p>
                  <p style={{ fontSize:13, color:T.t3, margin:0 }}>Tilføj dit første par ovenfor</p>
                </div>
              )}
            </>
          )}

          {/* ── FAQ ── */}
          {tab === "faq" && (() => {
            function getDraft(item) {
              if (faqDrafts[item.id]) return faqDrafts[item.id];
              return { qDa:item.q?.da||item.q||"", qEn:item.q?.en||item.qEn||"", aDa:item.a?.da||item.a||"", aEn:item.a?.en||item.aEn||"" };
            }
            async function addFaq(e) {
              e.preventDefault();
              if (cmsLoading) return;
              if (!faqNewQda.trim() || !faqNewAda.trim()) return;
              setCmsLoading(true); setCmsMsg(null);
              try {
                const res = await fetch("/api/admin/content", {
                  method:"POST",
                  headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" },
                  body: JSON.stringify({ type:"faq", item:{ q:{da:faqNewQda.trim(), en:faqNewQen.trim()||faqNewQda.trim()}, a:{da:faqNewAda.trim(), en:faqNewAen.trim()||faqNewAda.trim()} } }),
                });
                if (authFailed(res.status)) return;
                const data = await res.json().catch(() => ({}));
                if (res.ok && data.ok) { addToast("ok", "Tilføjet!"); setFaqNewQda(""); setFaqNewAda(""); setFaqNewQen(""); setFaqNewAen(""); setAddFaqOpen(false); fetchContent("faq"); }
                else addToast("err", data.error || "Fejl – prøv igen");
              } catch { addToast("err", "Netværksfejl"); }
              finally { setCmsLoading(false); }
            }
            async function saveFaqItem(id) {
              const item = faqItems.find(i => i.id === id);
              if (!item) return;
              const draft = getDraft(item);
              setCmsLoading(true); setCmsMsg(null);
              // Without the try/finally a dropped connection left cmsLoading
              // stuck on true, which disables every button on the tab until
              // the manager reloads the page.
              try {
                const res = await fetch("/api/admin/content", {
                  method:"PUT",
                  headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" },
                  body: JSON.stringify({ type:"faq", id, item:{ q:{da:draft.qDa||"", en:draft.qEn||draft.qDa||""}, a:{da:draft.aDa||"", en:draft.aEn||draft.aDa||""} } }),
                });
                if (authFailed(res.status)) return;
                const data = await res.json().catch(() => ({}));
                if (res.ok && data.ok) { addToast("ok", "Gemt!"); setExpandedFaqId(null); setFaqDrafts(d => { const n={...d}; delete n[id]; return n; }); fetchContent("faq"); }
                else addToast("err", data.error || "Fejl – prøv igen");
              } catch { addToast("err", "Netværksfejl – dine ændringer er ikke gemt"); }
              finally { setCmsLoading(false); }
            }
            async function deleteFaq(id) {
              try {
                const res = await fetch("/api/admin/content", { method:"DELETE", headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" }, body:JSON.stringify({ type:"faq", id }) });
                if (authFailed(res.status)) return;
                if (!res.ok) { addToast("err", "Sletning fejlede – prøv igen"); return; }
                addToast("ok", "Slettet");
                fetchContent("faq");
              } catch { addToast("err", "Netværksfejl"); }
            }
            async function seedAllFaq() {
              if (cmsLoading) return;
              setCmsLoading(true); setCmsMsg(null);
              try {
                // Delete existing items first to avoid duplicates
                for (const item of faqItems) {
                  const d = await fetch("/api/admin/content", { method:"DELETE", headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" }, body:JSON.stringify({ type:"faq", id:item.id }) });
                  if (authFailed(d.status)) return;
                  if (!d.ok) throw new Error("delete");
                }
                for (const faq of DEFAULT_FAQ) {
                  const p = await fetch("/api/admin/content", { method:"POST", headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" }, body: JSON.stringify({ type:"faq", item:{ q:faq.q, a:faq.a } }) });
                  if (authFailed(p.status)) return;
                  if (!p.ok) throw new Error("post");
                }
                addToast("ok", "Alle standarddata gemt!");
              } catch { addToast("err", "Noget gik galt undervejs — tjek listen og prøv igen"); }
              finally { setCmsLoading(false); fetchContent("faq"); }
            }
            const txStyle = { width:"100%", padding:"9px 12px", borderRadius:7, border:`1px solid ${T.border}`, background:T.bg0, color:T.t1, fontSize:13, outline:"none", fontFamily:FF, boxSizing:"border-box", resize:"vertical" };
            return (
              <>
                {/* ADD NEW — collapsible at top */}
                <div style={{ background:T.bg1, border:`1px solid ${addFaqOpen?T.accentBorder:T.border}`, borderRadius:12, marginBottom:16, overflow:"hidden", transition:"border .15s" }}>
                  <button type="button" onClick={() => setAddFaqOpen(o => !o)}
                    style={{ width:"100%", display:"flex", alignItems:"center", gap:10, padding:"14px 18px", background:"transparent", border:"none", cursor:"pointer", fontFamily:FF, textAlign:"left" }}>
                    <span style={{ width:24, height:24, borderRadius:6, background:addFaqOpen?T.accent:T.accentDim, border:`1px solid ${T.accentBorder}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"background .15s" }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={addFaqOpen?T.bg0:T.accent} strokeWidth="3" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    </span>
                    <span style={{ flex:1, fontSize:14, fontWeight:700, color:T.t1 }}>Tilføj nyt spørgsmål</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.t3} strokeWidth="2.5" strokeLinecap="round" style={{ transform:addFaqOpen?"rotate(180deg)":"none", transition:"transform .2s" }}><polyline points="6 9 12 15 18 9"/></svg>
                  </button>
                  {addFaqOpen && (
                    <div style={{ padding:"0 18px 18px", borderTop:`1px solid ${T.border}` }}>
                      <form onSubmit={addFaq} style={{ display:"flex", flexDirection:"column", gap:8, paddingTop:14 }}>
                        <div style={{ display:"grid", gridTemplateColumns:narrow?"1fr":"1fr 1fr", gap:8 }}>
                          <div>
                            <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Spørgsmål (DA) *</p>
                            <input value={faqNewQda} onChange={e=>setFaqNewQda(e.target.value)} placeholder="Spørgsmål på dansk…" style={{...txStyle, resize:"none"}} />
                          </div>
                          <div>
                            <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Question (EN)</p>
                            <input value={faqNewQen} onChange={e=>setFaqNewQen(e.target.value)} placeholder="Question in English…" style={{...txStyle, resize:"none"}} />
                          </div>
                          <div>
                            <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Svar (DA) *</p>
                            <textarea value={faqNewAda} onChange={e=>setFaqNewAda(e.target.value)} placeholder="Svar på dansk…" rows={3} style={txStyle} />
                          </div>
                          <div>
                            <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Answer (EN)</p>
                            <textarea value={faqNewAen} onChange={e=>setFaqNewAen(e.target.value)} placeholder="Answer in English…" rows={3} style={txStyle} />
                          </div>
                        </div>
                        <button type="submit" disabled={cmsLoading||!faqNewQda.trim()||!faqNewAda.trim()}
                          style={{ padding:"11px 0", background:T.accent, color:T.bg0, fontWeight:700, fontSize:14, borderRadius:8, border:"none", cursor:(cmsLoading||!faqNewQda.trim()||!faqNewAda.trim())?"not-allowed":"pointer", opacity:(cmsLoading||!faqNewQda.trim()||!faqNewAda.trim())?.4:1, fontFamily:FF }}>
                          {cmsLoading ? "…" : "Tilføj spørgsmål"}
                        </button>
                      </form>
                    </div>
                  )}
                </div>

                {/* ACCORDION LIST */}
                {faqItems.length > 0 && faqItems.length < 5 && (
                  <div style={{ marginBottom:12, background:"rgba(245,166,35,.08)", border:"1px solid rgba(245,166,35,.35)", borderRadius:10, padding:"11px 16px", fontSize:13, color:"#f5a623", display:"flex", alignItems:"center", gap:8 }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    <span>Kun {faqItems.length} spørgsmål gemt — offentlig side viser standarddata indtil du har gemt mindst 5. Klik <strong>Gem alle standarddata</strong> nedenfor for at udfylde.</span>
                  </div>
                )}
                {faqItems.length > 3 && (
                  <Toolbar>
                    <SearchBox value={faqQuery} onChange={setFaqQuery} placeholder="Søg i spørgsmål og svar…" count={faqShown.length} />
                    <ToolButton onClick={() => setExpandedFaqId(null)} disabled={!expandedFaqId}>Fold sammen</ToolButton>
                  </Toolbar>
                )}
                {faqItems.length > 0 && faqShown.length === 0 && (
                  <EmptyState
                    icon={<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>}
                    title="Ingen spørgsmål matcher" hint="Prøv en anden søgning." />
                )}
                {faqItems.length > 0 ? (
                  <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
                    {faqShown.map((item) => {
                      const idx = faqItems.findIndex(f => f.id === item.id);
                      const isOpen = expandedFaqId === item.id;
                      const draft = getDraft(item);
                      const titleDa = item.q?.da || item.q || "(intet spørgsmål)";
                      return (
                        <div key={item.id} style={{ background:T.bg1, border:`1px solid ${isOpen?T.accentBorder:T.border}`, borderRadius:11, overflow:"hidden", transition:"border .15s" }}>
                          <div style={{ display:"flex", alignItems:"center" }}>
                            <button type="button" onClick={() => setExpandedFaqId(isOpen ? null : item.id)}
                              style={{ flex:1, display:"flex", alignItems:"center", gap:10, padding:"13px 16px", background:"transparent", border:"none", cursor:"pointer", fontFamily:FF, textAlign:"left", minWidth:0 }}>
                              <span style={{ fontSize:11, fontWeight:700, color:isOpen?T.accent:T.t4, minWidth:22, flexShrink:0 }}>#{idx+1}</span>
                              <span style={{ flex:1, fontSize:14, fontWeight:isOpen?700:500, color:isOpen?T.t1:T.t2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{titleDa}</span>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={isOpen?T.accent:T.t4} strokeWidth="2.5" strokeLinecap="round" style={{ transform:isOpen?"rotate(180deg)":"none", transition:"transform .2s", flexShrink:0 }}><polyline points="6 9 12 15 18 9"/></svg>
                            </button>
                            {!faqQuery.trim() && (
                              <div style={{ display:"flex", alignItems:"center", paddingRight:6, flexShrink:0 }}>
                                <ReorderButtons vertical
                                  first={idx === 0} last={idx === faqItems.length - 1}
                                  onUp={() => reorder("faq", faqItems, setFaqItems, item.id, -1)}
                                  onDown={() => reorder("faq", faqItems, setFaqItems, item.id, 1)} />
                              </div>
                            )}
                            <button type="button" onClick={() => promptDelete("Slet dette FAQ-punkt? Handlingen kan ikke fortrydes.", () => deleteFaq(item.id))}
                              style={{ padding:"13px 14px", background:"transparent", border:"none", borderLeft:`1px solid ${T.border}`, cursor:"pointer", color:T.t4, display:"flex", alignItems:"center", flexShrink:0, transition:"color .15s" }}
                              onMouseEnter={e => e.currentTarget.style.color=T.danger}
                              onMouseLeave={e => e.currentTarget.style.color=T.t4}>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                            </button>
                          </div>
                          {isOpen && (
                            <div style={{ borderTop:`1px solid ${T.border}`, padding:"14px 16px", display:"flex", flexDirection:"column", gap:10 }}>
                              <div style={{ display:"grid", gridTemplateColumns:narrow?"1fr":"1fr 1fr", gap:8 }}>
                                <div>
                                  <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Spørgsmål (DA)</p>
                                  <input value={draft.qDa} onChange={e => { const v=e.target.value; setFaqDrafts(d => { const cur=d[item.id]||{qDa:item.q?.da||"",qEn:item.q?.en||"",aDa:item.a?.da||"",aEn:item.a?.en||""}; return {...d,[item.id]:{...cur,qDa:v}}; }); }} style={{...txStyle, resize:"none"}} />
                                </div>
                                <div>
                                  <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Question (EN)</p>
                                  <input value={draft.qEn} onChange={e => { const v=e.target.value; setFaqDrafts(d => { const cur=d[item.id]||{qDa:item.q?.da||"",qEn:item.q?.en||"",aDa:item.a?.da||"",aEn:item.a?.en||""}; return {...d,[item.id]:{...cur,qEn:v}}; }); }} style={{...txStyle, resize:"none"}} />
                                </div>
                                <div>
                                  <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Svar (DA)</p>
                                  <textarea value={draft.aDa} onChange={e => { const v=e.target.value; setFaqDrafts(d => { const cur=d[item.id]||{qDa:item.q?.da||"",qEn:item.q?.en||"",aDa:item.a?.da||"",aEn:item.a?.en||""}; return {...d,[item.id]:{...cur,aDa:v}}; }); }} rows={4} style={txStyle} />
                                </div>
                                <div>
                                  <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Answer (EN)</p>
                                  <textarea value={draft.aEn} onChange={e => { const v=e.target.value; setFaqDrafts(d => { const cur=d[item.id]||{qDa:item.q?.da||"",qEn:item.q?.en||"",aDa:item.a?.da||"",aEn:item.a?.en||""}; return {...d,[item.id]:{...cur,aEn:v}}; }); }} rows={4} style={txStyle} />
                                </div>
                              </div>
                              <div style={{ display:"flex", gap:8 }}>
                                <button type="button" onClick={() => saveFaqItem(item.id)} disabled={cmsLoading}
                                  style={{ flex:1, padding:"10px 0", background:T.accent, color:T.bg0, border:"none", borderRadius:8, fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:FF }}>Gem ændringer</button>
                                <button type="button" onClick={() => { setExpandedFaqId(null); setFaqDrafts(d => { const n={...d}; delete n[item.id]; return n; }); }}
                                  style={{ flex:1, padding:"10px 0", background:"rgba(255,255,255,.06)", color:T.t3, border:"none", borderRadius:8, fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:FF }}>Annuller</button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
                {faqItems.length > 0 && faqItems.length < 5 && (
                  <>
                    <button onClick={() => { if (faqItems.length === 0 || confirm(`Dette SLETTER dine ${faqItems.length} nuværende spørgsmål og erstatter dem med ${DEFAULT_FAQ.length} standardspørgsmål. Handlingen kan ikke fortrydes. Fortsæt?`)) seedAllFaq(); }} disabled={cmsLoading} style={{ marginTop:10, width:"100%", padding:"11px 0", background:T.accent, border:"none", borderRadius:9, color:T.bg0, fontWeight:700, fontSize:13, cursor:cmsLoading?"not-allowed":"pointer", fontFamily:FF }}>
                      {cmsLoading ? "Gemmer…" : "Gem alle standarddata (erstatter nuværende)"}
                    </button>
                    <p style={{ fontSize:11, color:T.t4, margin:"18px 0 8px", letterSpacing:1, fontWeight:700, textTransform:"uppercase" }}>Eller gem enkeltvis:</p>
                    <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
                      {DEFAULT_FAQ.map((faq, idx) => (
                        <div key={idx} style={{ background:T.bg1, border:`1px solid ${T.border}`, borderRadius:11, display:"flex", alignItems:"center", padding:"12px 16px", gap:10 }}>
                          <span style={{ fontSize:11, fontWeight:700, color:T.t4, minWidth:22, flexShrink:0 }}>#{idx+1}</span>
                          <span style={{ flex:1, fontSize:14, color:T.t2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{faq.q.da}</span>
                          <button type="button" onClick={async () => { const r = await fetch("/api/admin/content", { method:"POST", headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" }, body:JSON.stringify({ type:"faq", item:{ q:faq.q, a:faq.a } }) }); if (authFailed(r.status)) return; if (!r.ok) { addToast("err", "Kunne ikke gemme — prøv igen"); return; } addToast("ok", "Gemt"); fetchContent("faq"); }}
                            style={{ padding:"5px 12px", minHeight:40, background:T.accentDim, border:`1px solid ${T.accentBorder}`, borderRadius:7, color:T.accent, fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:FF, whiteSpace:"nowrap", flexShrink:0 }}>+ Gem</button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
                {faqItems.length === 0 && (
                  <>
                    <div style={{ marginBottom:12, background:"rgba(55,210,120,.06)", border:`1px solid ${T.accentBorder}`, borderRadius:10, padding:"12px 16px", display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, flexWrap:"wrap" }}>
                      <span style={{ fontSize:13, color:T.accent, fontWeight:600, lineHeight:1.5 }}>Disse {DEFAULT_FAQ.length} standardspørgsmål vises på siden lige nu. Klik én gang på &quot;Gør redigerbare&quot; for at kunne rette, slette og tilføje.</span>
                      <button onClick={seedAllFaq} disabled={cmsLoading}
                        style={{ padding:"8px 18px", minHeight:44, background:T.accent, color:T.bg0, border:"none", borderRadius:8, fontWeight:700, fontSize:13, cursor:cmsLoading?"not-allowed":"pointer", opacity:cmsLoading?.6:1, fontFamily:FF, whiteSpace:"nowrap" }}>
                        {cmsLoading ? "Gemmer…" : "Gør redigerbare"}
                      </button>
                    </div>
                    <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
                      {DEFAULT_FAQ.map((faq, idx) => (
                        <div key={idx} style={{ background:T.bg1, border:`1px solid ${T.border}`, borderRadius:11, display:"flex", alignItems:"center", padding:"12px 16px", gap:10 }}>
                          <span style={{ fontSize:11, fontWeight:700, color:T.t4, minWidth:22, flexShrink:0 }}>#{idx+1}</span>
                          <span style={{ flex:1, fontSize:14, color:T.t2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{faq.q.da}</span>
                          <span style={{ fontSize:11, fontWeight:700, color:T.accent, background:T.accentDim, border:`1px solid ${T.accentBorder}`, borderRadius:99, padding:"3px 10px", flexShrink:0 }}>Vises på siden</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            );
          })()}

          {/* ── PRISER ── */}
          {tab === "priser" && (() => {
            const CARS = ["lille","mellem","stor","varebil"];
            const CAR_LABELS = { lille:"Lille bil", mellem:"Mellemstor bil", stor:"Stor bil / SUV", varebil:"Varebil" };
            const PKGS = ["hele","udv","indv","guld"];
            const PKG_LABELS = { hele:"Hele bilen", udv:"Udvendig", indv:"Indvendig", guld:"Guld pakke" };

            async function savePrices() {
              if (cmsLoading) return;
              setCmsLoading(true); setCmsMsg(null);
              try {
                const res = await fetch("/api/admin/content", {
                  method:"POST",
                  headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" },
                  body: JSON.stringify({ type:"packages", prices:priceEdits }),
                });
                if (authFailed(res.status)) return;
                const data = await res.json().catch(() => ({}));
                if (res.ok && data.ok) {
                  // Adopt the server's cleaned matrix so the UI matches exactly
                  // what was stored (empty/0/NaN cells were dropped server-side).
                  const saved = data.prices || {};
                  setPricesData(saved); setPriceEdits(saved); setPricesFromDefault(false);
                  addToast("ok", "Priser gemt!");
                } else addToast("err", data.error || "Fejl – prøv igen");
              } catch { addToast("err", "Netværksfejl"); }
              finally { setCmsLoading(false); }
            }

            function setPrice(carId, pkgId, val) {
              // Store as a number (or "" when cleared) so comparisons against the
              // numeric KV values don't false-positive on string-vs-number.
              const v = val === "" ? "" : Number(val);
              setPriceEdits(prev => ({
                ...prev,
                [carId]: { ...(prev[carId]||{}), [pkgId]: v }
              }));
            }

            const hasChanges = JSON.stringify(priceEdits) !== JSON.stringify(pricesData);

            return (
              <>
                {pricesFromDefault && (
                  <div style={{ marginBottom:16, background:"rgba(55,210,120,.06)", border:`1px solid ${T.accentBorder}`, borderRadius:10, padding:"12px 16px" }}>
                    <span style={{ fontSize:13, color:T.accent, fontWeight:600 }}>Viser standardpriser — rediger og klik &apos;Gem priser&apos; for at gemme</span>
                  </div>
                )}
                <div style={{ background:T.bg1, border:`1px solid ${T.border}`, borderRadius:16, padding:24, marginBottom:16, overflowX:"auto" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
                    <p style={{ fontSize:10, letterSpacing:2, fontWeight:700, color:T.t3, textTransform:"uppercase", margin:0 }}>Prismatrix (kr.)</p>
                    <button onClick={savePrices} disabled={cmsLoading||!hasChanges}
                      style={{ padding:"9px 20px", minHeight:44, background:hasChanges&&!cmsLoading?T.accent:"rgba(55,210,120,.2)", color:T.bg0, border:"none", borderRadius:8, fontWeight:700, fontSize:13, cursor:hasChanges&&!cmsLoading?"pointer":"not-allowed", opacity:hasChanges&&!cmsLoading?1:.5, fontFamily:FF }}>
                      {cmsLoading ? "Gemmer…" : "Gem priser"}
                    </button>
                  </div>
                  <table style={{ width:"100%", borderCollapse:"collapse", minWidth:470 }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign:"left", padding:"8px 10px", fontSize:11, color:T.t4, fontWeight:700, letterSpacing:.5, textTransform:"uppercase", borderBottom:`1px solid ${T.border}` }}>Biltype</th>
                        {PKGS.map(p => (
                          <th key={p} style={{ textAlign:"center", padding:"8px 10px", fontSize:11, color:T.accent, fontWeight:700, letterSpacing:.5, textTransform:"uppercase", borderBottom:`1px solid ${T.border}` }}>{PKG_LABELS[p]}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {CARS.map((carId, ri) => (
                        <tr key={carId} style={{ background: ri%2===0?"transparent":"rgba(255,255,255,.02)" }}>
                          <td style={{ padding:"10px 10px", fontSize:13, color:T.t1, fontWeight:600, borderBottom:`1px solid rgba(255,255,255,.04)`, whiteSpace:"nowrap" }}>{CAR_LABELS[carId]}</td>
                          {PKGS.map(pkgId => {
                            const val = (priceEdits[carId]||{})[pkgId] ?? ""; // ?? keeps a typed 0 visible
                            return (
                              <td key={pkgId} style={{ padding:"8px 3px", borderBottom:`1px solid rgba(255,255,255,.04)` }}>
                                <input
                                  type="number" min="0" step="1"
                                  value={val}
                                  onChange={e => setPrice(carId, pkgId, e.target.value)}
                                  placeholder="–"
                                  style={{ width:"100%", padding:"8px 2px", minHeight:44, borderRadius:7, border:`1px solid ${T.border}`, background:T.bg0, color:T.accent, fontSize:16, fontWeight:700, outline:"none", fontFamily:FF, textAlign:"center", boxSizing:"border-box" }}
                                />
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize:12, color:T.t4, margin:0 }}>Priser vises som &quot;kr. X&quot; på hjemmesiden. Tomme felter bruger standardpriser fra koden.</p>
              </>
            );
          })()}

          {/* ── EKSTRA ── */}
          {tab === "extras" && (() => {
            async function addExtra(e) {
              e.preventDefault();
              if (cmsLoading) return;
              if (!extNewNameDa.trim()) return;
              setCmsLoading(true); setCmsMsg(null);
              try {
                const res = await fetch("/api/admin/content", {
                  method:"POST",
                  headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" },
                  body: JSON.stringify({ type:"extras", item:{ name:{da:extNewNameDa.trim(), en:extNewNameEn.trim()||extNewNameDa.trim()}, desc:{da:extNewDescDa.trim(), en:extNewDescEn.trim()||extNewDescDa.trim()}, price:Number(extNewPrice)||0 } }),
                });
                if (authFailed(res.status)) return;
                const data = await res.json().catch(() => ({}));
                if (res.ok && data.ok) { addToast("ok", "Tilføjet!"); setExtNewNameDa(""); setExtNewNameEn(""); setExtNewDescDa(""); setExtNewDescEn(""); setExtNewPrice(""); fetchContent("extras"); }
                else addToast("err", data.error || "Fejl – prøv igen");
              } catch { addToast("err", "Netværksfejl"); }
              finally { setCmsLoading(false); }
            }
            async function saveExtra(item) {
              if (cmsLoading) return;
              setCmsLoading(true);
              try {
                const res = await fetch("/api/admin/content", {
                  method:"PUT",
                  headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" },
                  body: JSON.stringify({ type:"extras", id:item.id, item:{ name:{da:item.nameDa||"", en:item.nameEn||item.nameDa||""}, desc:{da:item.descDa||"", en:item.descEn||item.descDa||""}, price:Number(item.price)||0 } }),
                });
                if (authFailed(res.status)) return;
                const data = await res.json().catch(() => ({}));
                if (res.ok && data.ok) { addToast("ok", "Gemt!"); setEditingExt(null); fetchContent("extras"); }
                else addToast("err", data.error || "Fejl – prøv igen");
              } catch { addToast("err", "Netværksfejl – dine ændringer er ikke gemt"); }
              finally { setCmsLoading(false); }
            }
            async function deleteExtra(id) {
              try {
                const res = await fetch("/api/admin/content", { method:"DELETE", headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" }, body:JSON.stringify({ type:"extras", id }) });
                if (authFailed(res.status)) return;
                if (!res.ok) { addToast("err", "Sletning fejlede – prøv igen"); return; }
                addToast("ok", "Slettet");
                fetchContent("extras");
              } catch { addToast("err", "Netværksfejl"); }
            }
            const inp = (val, onChange, ph) => <input value={val} onChange={e=>onChange(e.target.value)} placeholder={ph} style={{ width:"100%", padding:"10px 13px", borderRadius:8, border:`1px solid ${T.border}`, background:T.bg0, color:T.t1, fontSize:16, outline:"none", fontFamily:FF, boxSizing:"border-box" }} />;
            return (
              <>
                <div style={{ background:T.bg1, border:`1px solid ${T.border}`, borderRadius:16, padding:24, marginBottom:28 }}>
                  <p style={{ fontSize:10, letterSpacing:2, fontWeight:700, color:T.t3, textTransform:"uppercase", margin:"0 0 16px" }}>Tilføj ekstra ydelse</p>
                  <form onSubmit={addExtra} style={{ display:"flex", flexDirection:"column", gap:8 }}>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                      <div>
                        <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Navn (DA) *</p>
                        {inp(extNewNameDa, setExtNewNameDa, "f.eks. Polering")}
                      </div>
                      <div>
                        <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Name (EN)</p>
                        {inp(extNewNameEn, setExtNewNameEn, "e.g. Polishing")}
                      </div>
                      <div>
                        <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Beskrivelse (DA)</p>
                        {inp(extNewDescDa, setExtNewDescDa, "Kort beskrivelse…")}
                      </div>
                      <div>
                        <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Description (EN)</p>
                        {inp(extNewDescEn, setExtNewDescEn, "Short description…")}
                      </div>
                    </div>
                    <div>
                      <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Pris (kr.)</p>
                      <input type="number" min="0" step="1" value={extNewPrice} onChange={e=>setExtNewPrice(e.target.value)} placeholder="f.eks. 299" style={{ padding:"10px 13px", borderRadius:8, border:`1px solid ${T.border}`, background:T.bg0, color:T.accent, fontSize:16, fontWeight:700, outline:"none", fontFamily:FF, width:160 }} />
                    </div>
                    <button type="submit" disabled={cmsLoading||!extNewNameDa.trim()}
                      style={{ padding:"11px 0", background:T.accent, color:T.bg0, fontWeight:700, fontSize:14, borderRadius:8, border:"none", cursor:(cmsLoading||!extNewNameDa.trim())?"not-allowed":"pointer", opacity:(cmsLoading||!extNewNameDa.trim())?.4:1, fontFamily:FF }}>
                      {cmsLoading ? "…" : "Tilføj ydelse"}
                    </button>
                  </form>
                </div>

                {extrasItems.length > 3 && (
                  <Toolbar>
                    <SearchBox value={extQuery} onChange={setExtQuery} placeholder="Søg i ydelser…" count={extShown.length} />
                  </Toolbar>
                )}
                {extrasItems.length > 0 && (
                  <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                    {extShown.map((item) => {
                      const exIdx = extrasItems.findIndex(e => e.id === item.id);
                      const isEditing = editingExt?.id === item.id;
                      // Support both nested {da,en} format (KV) and flat (legacy)
                      const nameDa = item.name?.da || item.name || "";
                      const nameEn = item.name?.en || item.nameEn || "";
                      const descDa = item.desc?.da || item.desc || "";
                      const descEn = item.desc?.en || item.descEn || "";
                      const draft = isEditing ? editingExt : { nameDa, nameEn, descDa, descEn, price: item.price||"" };
                      return (
                        <div key={item.id} style={{ background:T.bg1, border:`1px solid ${isEditing?T.accentBorder:T.border}`, borderRadius:12, padding:20 }}>
                          {isEditing ? (
                            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                                <div>
                                  <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Navn (DA)</p>
                                  {inp(draft.nameDa||"", v=>setEditingExt(d=>({...d,nameDa:v})), "Navn…")}
                                </div>
                                <div>
                                  <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Name (EN)</p>
                                  {inp(draft.nameEn||"", v=>setEditingExt(d=>({...d,nameEn:v})), "Name…")}
                                </div>
                                <div>
                                  <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Beskrivelse (DA)</p>
                                  {inp(draft.descDa||"", v=>setEditingExt(d=>({...d,descDa:v})), "Beskrivelse…")}
                                </div>
                                <div>
                                  <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Description (EN)</p>
                                  {inp(draft.descEn||"", v=>setEditingExt(d=>({...d,descEn:v})), "Description…")}
                                </div>
                              </div>
                              <div>
                                <p style={{ fontSize:11, color:T.t4, margin:"0 0 4px", fontWeight:600 }}>Pris (kr.)</p>
                                <input type="number" min="0" step="1" value={draft.price||""} onChange={e=>setEditingExt(d=>({...d,price:e.target.value}))} style={{ padding:"10px 13px", borderRadius:8, border:`1px solid ${T.border}`, background:T.bg0, color:T.accent, fontSize:16, fontWeight:700, outline:"none", fontFamily:FF, width:160 }} />
                              </div>
                              <div style={{ display:"flex", gap:8 }}>
                                <button onClick={() => saveExtra(draft)} disabled={cmsLoading}
                                  style={{ flex:1, padding:"9px 0", background:T.accent, color:T.bg0, border:"none", borderRadius:8, fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:FF }}>Gem</button>
                                <button onClick={() => setEditingExt(null)}
                                  style={{ flex:1, padding:"9px 0", background:"rgba(255,255,255,.06)", color:T.t3, border:"none", borderRadius:8, fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:FF }}>Annuller</button>
                              </div>
                            </div>
                          ) : (
                            <div style={{ display:"flex", alignItems:"center", gap:16 }}>
                              <div style={{ flex:1, minWidth:0 }}>
                                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
                                  <span style={{ fontSize:14, fontWeight:700, color:T.t1 }}>{nameDa}</span>
                                  {nameEn && <span style={{ fontSize:12, color:T.t4, fontStyle:"italic" }}>/ {nameEn}</span>}
                                  {item.price ? <span style={{ fontSize:13, fontWeight:700, color:T.accent, background:T.accentDim, borderRadius:6, padding:"2px 8px" }}>kr. {item.price}</span> : null}
                                </div>
                                {descDa && <p style={{ fontSize:12, color:T.t3, margin:0, lineHeight:1.5 }}>{descDa}</p>}
                              </div>
                              <div style={{ display:"flex", gap:6, flexShrink:0 }}>
                                {!extQuery.trim() && (
                                  <ReorderButtons vertical
                                    first={exIdx === 0} last={exIdx === extrasItems.length - 1}
                                    onUp={() => reorder("extras", extrasItems, setExtrasItems, item.id, -1)}
                                    onDown={() => reorder("extras", extrasItems, setExtrasItems, item.id, 1)} />
                                )}
                                <button onClick={() => setEditingExt(withSnapshot({ id:item.id, nameDa, nameEn, descDa, descEn, price:item.price||"" }, EXT_KEYS))}
                                  style={{ padding:"6px 12px", background:T.accentDim, border:`1px solid ${T.accentBorder}`, borderRadius:6, color:T.accent, fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:FF }}>Rediger</button>
                                <button onClick={() => promptDelete("Slet denne ekstra ydelse?", () => deleteExtra(item.id))}
                                  style={{ padding:"6px 12px", background:T.dangerDim, border:`1px solid ${T.dangerBorder}`, borderRadius:6, color:T.danger, fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:FF }}>Slet</button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
                {extrasItems.length === 0 && (() => {
                  async function seedAllExtras() {
                    setCmsLoading(true); setCmsMsg(null);
                    try {
                      for (const ext of DEFAULT_EXTRAS) {
                        const r = await fetch("/api/admin/content", {
                          method:"POST",
                          headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" },
                          body: JSON.stringify({ type:"extras", item:{ id:ext.id, name:ext.name, desc:ext.desc, price:ext.price } }),
                        });
                        if (authFailed(r.status)) return;
                        if (!r.ok) throw new Error(String(r.status));
                      }
                      addToast("ok", "Alle standarddata gemt!");
                    } catch {
                      addToast("err", "Kunne ikke gemme alle — prøv igen");
                    } finally {
                      setCmsLoading(false);
                      fetchContent("extras");
                    }
                  }
                  return (
                    <>
                      <div style={{ marginBottom:16, background:"rgba(55,210,120,.06)", border:`1px solid ${T.accentBorder}`, borderRadius:10, padding:"12px 16px", display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, flexWrap:"wrap" }}>
                        <span style={{ fontSize:13, color:T.accent, fontWeight:600, lineHeight:1.5 }}>Disse {DEFAULT_EXTRAS.length} standardydelser vises på siden lige nu. Klik én gang på &quot;Gør redigerbare&quot; for at kunne rette priser, slette og tilføje.</span>
                        <button onClick={seedAllExtras} disabled={cmsLoading}
                          style={{ padding:"8px 18px", minHeight:44, background:T.accent, color:T.bg0, border:"none", borderRadius:8, fontWeight:700, fontSize:13, cursor:cmsLoading?"not-allowed":"pointer", opacity:cmsLoading?.6:1, fontFamily:FF, whiteSpace:"nowrap" }}>
                          {cmsLoading ? "Gemmer…" : "Gør redigerbare"}
                        </button>
                      </div>
                      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                        {DEFAULT_EXTRAS.map((ext, idx) => (
                          <div key={idx} style={{ background:T.bg1, border:`1px solid ${T.border}`, borderRadius:12, padding:20, display:"flex", gap:12, alignItems:"center" }}>
                            <div style={{ flex:1, minWidth:0 }}>
                              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
                                <span style={{ fontSize:14, fontWeight:700, color:T.t2 }}>{ext.name.da}</span>
                                {ext.name.en && <span style={{ fontSize:12, color:T.t4, fontStyle:"italic" }}>/ {ext.name.en}</span>}
                                <span style={{ fontSize:13, fontWeight:700, color:T.accent, background:T.accentDim, borderRadius:6, padding:"2px 8px" }}>kr. {ext.price}</span>
                              </div>
                              {ext.desc?.da && <p style={{ fontSize:12, color:T.t3, margin:0, lineHeight:1.5 }}>{ext.desc.da}</p>}
                            </div>
                            <span style={{ fontSize:11, fontWeight:700, color:T.accent, background:T.accentDim, border:`1px solid ${T.accentBorder}`, borderRadius:99, padding:"3px 10px", flexShrink:0 }}>Vises på siden</span>
                          </div>
                        ))}
                      </div>
                        </>
                  );
                })()}
              </>
            );
          })()}

          {/* ── VIDEOS ── */}
          {tab === "videos" && (
            <>
              <div style={{ background:T.bg1, border:`1px solid ${T.border}`, borderRadius:16, padding:24, marginBottom:32 }}>
                <p style={{ fontSize:10, letterSpacing:2, fontWeight:700, color:T.t3, textTransform:"uppercase", margin:"0 0 16px" }}>Tilføj video</p>
                <input style={{ width:"100%", padding:"11px 14px", borderRadius:8, border:`1px solid ${T.border}`, background:T.bg0, color:T.t1, fontSize:16, outline:"none", fontFamily:FF, boxSizing:"border-box", marginBottom:8 }} placeholder="YouTube eller Vimeo URL" value={urlInput} onChange={e => setUrlInput(e.target.value)} />
                <input style={{ width:"100%", padding:"11px 14px", borderRadius:8, border:`1px solid ${T.border}`, background:T.bg0, color:T.t1, fontSize:16, outline:"none", fontFamily:FF, boxSizing:"border-box", marginBottom:12 }} placeholder="Titel (valgfri)" value={captionInput} onChange={e => setCaptionInput(e.target.value)} />
                <button onClick={() => addUrl("videos")} disabled={cLoading||!urlInput.trim()}
                  style={{ width:"100%", padding:12, background:T.accent, color:T.bg0, fontWeight:700, fontSize:14, borderRadius:8, border:"none", cursor:urlInput.trim()&&!cLoading?"pointer":"not-allowed", opacity:urlInput.trim()&&!cLoading?1:.4, fontFamily:FF }}>
                  {cLoading ? "Tilføjer…" : "Tilføj video"}
                </button>
              </div>

              {videos.length > 0 && (
                <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
                  <span style={{ fontSize:11, letterSpacing:2, fontWeight:700, color:T.t3, textTransform:"uppercase" }}>Videoer i galleriet</span>
                  <span style={{ background:T.bg2, color:T.t3, borderRadius:20, padding:"2px 9px", fontSize:12 }}>{videos.length}</span>
                </div>
              )}

              {videos.length > 0 ? (
                <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                  {videos.map((item, vi) => (
                    <div key={item.id} style={{ ...surface(), borderRadius:12, overflow:"hidden" }}>
                      <div style={{ display:"flex", alignItems:"stretch" }}>
                        <div style={{ display:"flex", flexDirection:"column", justifyContent:"center", padding:"0 8px", flexShrink:0 }}>
                          <ReorderButtons vertical
                            first={vi === 0} last={vi === videos.length - 1}
                            onUp={() => reorder("videos", videos, setVideos, item.id, -1)}
                            onDown={() => reorder("videos", videos, setVideos, item.id, 1)} />
                        </div>
                        {item.thumbnail
                          ? <img src={item.thumbnail} alt="" style={{ width:160, height:90, objectFit:"cover", flexShrink:0 }} />
                          : <div style={{ width:160, height:90, background:T.bg0, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                              <svg width="28" height="28" viewBox="0 0 24 24" fill={T.accent}><polygon points="5 3 19 12 5 21 5 3"/></svg>
                            </div>}
                        <div style={{ flex:1, padding:"14px 16px", display:"flex", flexDirection:"column", gap:4, minWidth:0 }}>
                          <p style={{ margin:0, fontSize:15, fontWeight:600, color:T.t1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.title || "Video"}</p>
                          <p style={{ margin:0, fontSize:11, color:T.t3, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.url}</p>
                          <span style={{ marginTop:"auto", alignSelf:"flex-start", fontSize:10, color:T.accent, fontWeight:700, textTransform:"uppercase", letterSpacing:.5, background:T.accentDim, borderRadius:4, padding:"2px 8px" }}>{item.platform||"video"}</span>
                        </div>
                        <div style={{ display:"flex", flexDirection:"column", gap:6, padding:"12px 14px", justifyContent:"center", flexShrink:0 }}>
                          <button onClick={() => setExpandedVideoId(expandedVideoId===item.id?null:item.id)}
                            style={{ padding:"7px 14px", background:T.accentDim, border:`1px solid ${T.accentBorder}`, borderRadius:8, color:T.accent, fontSize:12, fontWeight:600, cursor:"pointer", whiteSpace:"nowrap", fontFamily:FF }}>
                            {expandedVideoId===item.id?"Luk":"Vis"}
                          </button>
                          <button onClick={() => promptDelete("Slet denne video?", () => deleteItem("videos", item.id, null))}
                            style={{ padding:"7px 14px", background:T.dangerDim, border:`1px solid ${T.dangerBorder}`, borderRadius:8, color:T.danger, fontSize:12, fontWeight:600, cursor:"pointer", whiteSpace:"nowrap", fontFamily:FF }}>
                            Slet
                          </button>
                        </div>
                      </div>
                      <div style={{ overflow:"hidden", maxHeight:expandedVideoId===item.id?360:0, transition:"max-height .3s ease", borderTop:expandedVideoId===item.id?`1px solid ${T.border}`:"none" }}>
                        {expandedVideoId===item.id && <iframe src={toEmbedUrl(item.url)} width="100%" height="340" style={{ display:"block", border:"none" }} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding:"72px 24px", textAlign:"center" }}>
                  <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke={T.t4} strokeWidth="1.5" strokeLinecap="round" style={{ marginBottom:20, opacity:.4 }}><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
                  <p style={{ fontSize:17, fontWeight:700, color:T.t2, margin:"0 0 6px" }}>Ingen videoer endnu</p>
                  <p style={{ fontSize:13, color:T.t3, margin:0 }}>Indsæt et YouTube- eller Vimeo-link ovenfor</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* BOOKING DETAIL MODAL */}
      {selectedBooking && (() => {
        const b = selectedBooking;
        const cancelled = b.status === "cancelled";

        async function doCancel() {
          setModalState("loading");
          try {
            const r = await fetch("/api/admin/delete-booking", {
              method:"PATCH",
              headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" },
              body:JSON.stringify({ token:b.token }),
            });
            if (r.ok) {
              setBookings(bs => bs.map(x => x.token===b.token ? {...x, status:"cancelled"} : x));
              setSelectedBooking(sb => sb ? {...sb, status:"cancelled"} : null);
              addToast("ok", "Booking annulleret");
            } else if (!authFailed(r.status)) {
              addToast("err", "Kunne ikke annullere — prøv igen");
            }
            setModalState("idle");
          } catch { addToast("err", "Netværksfejl — prøv igen"); setModalState("idle"); }
        }

        async function doDelete() {
          setModalState("loading");
          try {
            const r = await fetch("/api/admin/delete-booking", {
              method:"DELETE",
              headers:{ Authorization:`Bearer ${secret}`, "Content-Type":"application/json" },
              body:JSON.stringify({ token:b.token }),
            });
            if (r.ok) {
              setBookings(bs => bs.filter(x => x.token!==b.token));
              setSelectedBooking(null);
              addToast("ok", "Booking slettet");
            } else {
              if (!authFailed(r.status)) addToast("err", "Kunne ikke slette — prøv igen");
              setModalState("idle");
            }
          } catch { addToast("err", "Netværksfejl — prøv igen"); setModalState("idle"); }
        }

        const statusColor = STATUS_COLOR[b.status] || T.t3;
        const statusLabel = STATUS_LABEL[b.status] || b.status;

        return (
          <div onClick={() => setSelectedBooking(null)}
            style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.88)", backdropFilter:"blur(10px)", zIndex:300, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
            <div onClick={e => e.stopPropagation()} role="dialog" aria-modal="true"
              style={{ background:T.bg1, border:`1px solid ${T.border}`, borderRadius:20, padding:32, maxWidth:480, width:"100%", boxShadow:T.shadowL, maxHeight:"90dvh", overflowY:"auto", boxSizing:"border-box" }}>

              {/* Header */}
              <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:20 }}>
                <div style={{ flex:1, minWidth:0, marginRight:12 }}>
                  <div style={{ fontSize:20, fontWeight:800, color:T.t1, marginBottom:8, lineHeight:1.2 }}>{b.name || "Ukendt"}</div>
                  <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                    <span style={{ fontSize:12, fontWeight:700, padding:"4px 12px", borderRadius:20, background:"rgba(0,0,0,.4)", color:statusColor, border:`1px solid ${statusColor}33` }}>{statusLabel}</span>
                    {b.phone && (
                      <a href={`tel:${b.phone}`}
                        style={{ display:"flex", alignItems:"center", gap:6, padding:"4px 12px", borderRadius:20, background:T.accentDim, border:`1px solid ${T.accentBorder}`, color:T.accent, fontSize:12, fontWeight:700, textDecoration:"none" }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.15 1.28 2 2 0 012.11 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
                        {b.phone}
                      </a>
                    )}
                  </div>
                </div>
                <button onClick={() => setSelectedBooking(null)}
                  style={{ width:36, height:36, borderRadius:"50%", background:"rgba(255,255,255,.08)", border:`1px solid ${T.border}`, color:T.t2, fontSize:16, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:FF, flexShrink:0 }}>
                  ✕
                </button>
              </div>

              {/* Details */}
              <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:24 }}>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                  <div style={{ background:T.bg0, borderRadius:10, padding:"12px 14px" }}>
                    <div style={{ fontSize:10, color:T.t4, fontWeight:700, letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>Dato</div>
                    <div style={{ fontSize:14, color:T.t1, fontWeight:600 }}>{fmtDate(b.date)}</div>
                  </div>
                  <div style={{ background:T.bg0, borderRadius:10, padding:"12px 14px" }}>
                    <div style={{ fontSize:10, color:T.t4, fontWeight:700, letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>Tidspunkt</div>
                    <div style={{ fontSize:14, color:T.t1, fontWeight:600 }}>
                      {b.time
                        ? (() => {
                            const [h, mm] = b.time.split(":").map(Number);
                            const startMin = h * 60 + (mm || 0);
                            const CAR_MIN = { lille:120, mellem:180, stor:240, varebil:180 };
                            // Absolute minutes: durationMin (new) → slots*30 (legacy) → car type.
                            const durMin = b.durationMin || (b.slotsNeeded ? b.slotsNeeded*30 : (Array.isArray(b.slots) && b.slots.length ? b.slots.length*30 : (CAR_MIN[b.carId] || CAR_MIN.mellem)));
                            const endMin = startMin + durMin;
                            const endTime = `${String(Math.floor(endMin/60)).padStart(2,"0")}:${String(endMin%60).padStart(2,"0")}`;
                            return `kl. ${b.time}–${endTime} (${(durMin/60).toLocaleString("da-DK")} timer)`;
                          })()
                        : "-"}
                    </div>
                  </div>
                  <div style={{ background:T.bg0, borderRadius:10, padding:"12px 14px" }}>
                    <div style={{ fontSize:10, color:T.t4, fontWeight:700, letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>Pakke</div>
                    <div style={{ fontSize:14, color:T.t1, fontWeight:600 }}>{b.pkg || "-"}</div>
                  </div>
                  <div style={{ background:T.bg0, borderRadius:10, padding:"12px 14px" }}>
                    <div style={{ fontSize:10, color:T.t4, fontWeight:700, letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>Pris</div>
                    <div style={{ fontSize:14, color:T.accent, fontWeight:700 }}>{b.price || "-"}</div>
                  </div>
                </div>

                {b.car && (
                  <div style={{ background:T.bg0, borderRadius:10, padding:"12px 14px" }}>
                    <div style={{ fontSize:10, color:T.t4, fontWeight:700, letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>Bil</div>
                    <div style={{ fontSize:14, color:T.t1, fontWeight:600 }}>{b.car}</div>
                  </div>
                )}

                {(b.addr || b.zip || b.city) && (
                  <div style={{ background:T.bg0, borderRadius:10, padding:"12px 14px" }}>
                    <div style={{ fontSize:10, color:T.t4, fontWeight:700, letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>Adresse</div>
                    <div style={{ fontSize:14, color:T.t1 }}>{[b.addr, b.zip, b.city].filter(Boolean).join(", ")}</div>
                  </div>
                )}

                {b.email && (
                  <div style={{ background:T.bg0, borderRadius:10, padding:"12px 14px" }}>
                    <div style={{ fontSize:10, color:T.t4, fontWeight:700, letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>E-mail</div>
                    <div style={{ fontSize:14, color:T.t1 }}>{b.email}</div>
                  </div>
                )}

                {b.phone && (
                  <div style={{ background:T.bg0, borderRadius:10, padding:"12px 14px" }}>
                    <div style={{ fontSize:10, color:T.t4, fontWeight:700, letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>Telefon</div>
                    <div style={{ fontSize:14, color:T.t1 }}>{b.phone}</div>
                  </div>
                )}

                {b.msg && (
                  <div style={{ background:T.bg0, borderRadius:10, padding:"12px 14px" }}>
                    <div style={{ fontSize:10, color:T.t4, fontWeight:700, letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>Besked</div>
                    <div style={{ fontSize:13, color:T.t2, fontStyle:"italic", lineHeight:1.5 }}>{b.msg}</div>
                  </div>
                )}

                <div style={{ background:T.bg0, borderRadius:10, padding:"12px 14px" }}>
                  <div style={{ fontSize:10, color:T.t4, fontWeight:700, letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>Booket</div>
                  <div style={{ fontSize:13, color:T.t3 }}>{fmtBooked(b.bookedAt)}</div>
                </div>
              </div>

              {/* Actions */}
              {modalState === "loading" && (
                <div style={{ textAlign:"center", color:T.t3, fontSize:13, padding:"8px 0 16px" }}>Behandler…</div>
              )}

              {modalState === "idle" && (
                <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  {!cancelled && (
                    <button onClick={() => { setMovingBooking(b); setSelectedBooking(null); }}
                      style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8, width:"100%", padding:"12px 0", background:T.accentDim, color:T.accent, border:`1px solid ${T.accentBorder}`, borderRadius:10, fontWeight:700, fontSize:14, cursor:"pointer", fontFamily:FF }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12h13"/><path d="m12 5 7 7-7 7"/></svg>
                      Flyt til et andet tidspunkt
                    </button>
                  )}
                  {!cancelled && (
                    <button onClick={() => setModalState("confirmCancel")}
                      style={{ width:"100%", padding:"12px 0", background:T.goldDim, color:T.gold, border:`1px solid ${T.goldBorder}`, borderRadius:10, fontWeight:700, fontSize:14, cursor:"pointer", fontFamily:FF }}>
                      Annuller booking
                    </button>
                  )}
                  <button onClick={() => setModalState("confirmDelete")}
                    style={{ width:"100%", padding:"12px 0", background:T.dangerDim, color:T.danger, border:`1px solid ${T.dangerBorder}`, borderRadius:10, fontWeight:700, fontSize:14, cursor:"pointer", fontFamily:FF }}>
                    Slet permanent
                  </button>
                </div>
              )}

              {modalState === "confirmCancel" && (
                <div style={{ background:"rgba(0,0,0,.3)", border:`1px solid ${T.dangerBorder}`, borderRadius:12, padding:"16px 18px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.gold} strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    <span style={{ color:T.t1, fontSize:14, fontWeight:700 }}>Annuller booking</span>
                  </div>
                  <p style={{ color:T.t2, fontSize:13, margin:"0 0 14px", lineHeight:1.6 }}>
                    Kunden modtager en annullerings-e-mail automatisk. Tidslottet frigives til nye bookinger.
                  </p>
                  <div style={{ display:"flex", gap:8 }}>
                    <button onClick={doCancel} style={{ flex:1, padding:"11px 0", background:"#c0392b", color:"#fff", border:"none", borderRadius:9, fontWeight:700, fontSize:14, cursor:"pointer", fontFamily:FF }}>Send e-mail og annuller</button>
                    <button onClick={() => setModalState("idle")} style={{ flex:1, padding:"11px 0", background:"rgba(255,255,255,.07)", color:T.t3, border:"none", borderRadius:9, fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:FF }}>Tilbage</button>
                  </div>
                </div>
              )}

              {modalState === "confirmDelete" && (
                <div style={{ background:"rgba(0,0,0,.3)", border:`1px solid ${T.dangerBorder}`, borderRadius:12, padding:"16px 18px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.danger} strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    <span style={{ color:T.t1, fontSize:14, fontWeight:700 }}>Slet permanent</span>
                  </div>
                  <p style={{ color:T.t2, fontSize:13, margin:"0 0 14px", lineHeight:1.6 }}>
                    Bookingen slettes fuldstændigt. Kunden modtager en annullerings-e-mail. Kan ikke fortrydes.
                  </p>
                  <div style={{ display:"flex", gap:8 }}>
                    <button onClick={doDelete} style={{ flex:1, padding:"11px 0", background:"#c0392b", color:"#fff", border:"none", borderRadius:9, fontWeight:700, fontSize:14, cursor:"pointer", fontFamily:FF }}>Send e-mail og slet</button>
                    <button onClick={() => setModalState("idle")} style={{ flex:1, padding:"11px 0", background:"rgba(255,255,255,.07)", color:T.t3, border:"none", borderRadius:9, fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:FF }}>Tilbage</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* NEW BOOKING — manager takes a phone call */}
      {newBookingOpen && (
        <NewBookingModal
          secret={secret}
          hours={hours}
          extrasItems={extrasItems}
          prices={Object.keys(pricesData).length ? pricesData : DEFAULT_PRICES}
          narrow={narrow}
          addToast={addToast}
          authFailed={authFailed}
          onClose={() => setNewBookingOpen(false)}
          onCreated={(b) => {
            setNewBookingOpen(false);
            // Show it instantly, then reconcile with the server so the
            // calendar reflects whatever else changed in the meantime.
            setBookings(prev => [b, ...prev.filter(x => x.token !== b.token)]);
            loadBookings(secret, true);
            if (tab !== "bookings" && tab !== "oversigt") setTab("bookings");
          }}
        />
      )}

      {/* MOVE A BOOKING */}
      {movingBooking && (
        <MoveBookingModal
          booking={movingBooking}
          secret={secret}
          hours={hours}
          narrow={narrow}
          addToast={addToast}
          authFailed={authFailed}
          onClose={() => setMovingBooking(null)}
          onMoved={(b) => {
            setMovingBooking(null);
            setBookings(prev => prev.map(x => x.token === b.token ? b : x));
            loadBookings(secret, true);
          }}
        />
      )}

      {/* TOASTS */}
      {/* Toasts sit above the booking modal (z 300) by design, so on a phone
          a top-right toast landed straight on the modal's header and hid the
          customer's name. Bottom-centred on narrow screens, top-right on
          desktop — the toast is still visible without covering anything. */}
      {toasts.length > 0 && (
        <div style={{
          position:"fixed", zIndex:310, display:"flex", flexDirection:"column", gap:8, pointerEvents:"none",
          ...(narrow
            ? { left:12, right:12, bottom:"calc(12px + env(safe-area-inset-bottom))", alignItems:"center" }
            : { top:72, right:20 }),
        }}>
          {toasts.map(t => {
            const ok = t.type === "ok";
            return (
              <div key={t.id} style={{ display:"flex", alignItems:"center", gap:10, background:ok?"rgba(13,34,20,.97)":"rgba(30,13,12,.97)", border:`1px solid ${ok?T.accentBorder:T.dangerBorder}`, borderRadius:10, padding:"11px 16px", minWidth:220, maxWidth:320, boxShadow:"0 4px 20px rgba(0,0,0,.5)" }}>
                {ok
                  ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.accent} strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                  : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.danger} strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>}
                <span style={{ fontSize:13, fontWeight:600, color:ok?T.accent:T.danger, flex:1, fontFamily:FF }}>{t.text}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* NAV GUARD MODAL */}
      {navGuard && (
        <div onClick={() => setNavGuard(null)}
          style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.75)", backdropFilter:"blur(8px)", zIndex:250, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
          <div onClick={e => e.stopPropagation()} role="dialog" aria-modal="true"
            style={{ background:T.bg1, border:`1px solid ${T.goldBorder}`, borderRadius:16, padding:28, maxWidth:360, width:"100%", boxShadow:T.shadowL }}>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
              <div style={{ width:38, height:38, borderRadius:"50%", background:T.goldDim, border:`1px solid ${T.goldBorder}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={T.gold} strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              </div>
              <span style={{ fontSize:16, fontWeight:700, color:T.t1 }}>Ugemte ændringer</span>
            </div>
            <p style={{ color:T.t2, fontSize:14, margin:"0 0 24px", lineHeight:1.6 }}>Du har ændringer der ikke er gemt. Vil du forlade denne side og miste ændringerne?</p>
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => {
                  const g = navGuard;
                  setNavGuard(null);
                  setFaqDrafts({}); setEditingExt(null); setEditingGallery(null); setEditingBA(null); setPriceEdits(pricesData); setHoursDraft(hours); setSettingsDraft(siteSettings);
                  if (g.logout) { logout(); return; }
                  setTab(g.pendingTab); setMsg(null); setUrlInput(""); setCmsMsg(null); setExpandedFaqId(null); setAddFaqOpen(false);
                }}
                style={{ flex:1, padding:"11px 0", background:"rgba(245,166,35,.15)", color:T.gold, border:`1px solid ${T.goldBorder}`, borderRadius:9, fontWeight:700, fontSize:14, cursor:"pointer", fontFamily:FF }}>
                Forlad alligevel
              </button>
              <button onClick={() => setNavGuard(null)}
                style={{ flex:1, padding:"11px 0", background:T.accentDim, color:T.accent, border:`1px solid ${T.accentBorder}`, borderRadius:9, fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:FF }}>
                Bliv her
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirm && (
        <div onClick={() => setDeleteConfirm(null)}
          style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.75)", backdropFilter:"blur(8px)", zIndex:250, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
          <div onClick={e => e.stopPropagation()} role="dialog" aria-modal="true"
            style={{ background:T.bg1, border:`1px solid ${T.dangerBorder}`, borderRadius:16, padding:28, maxWidth:360, width:"100%", boxShadow:T.shadowL }}>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
              <div style={{ width:38, height:38, borderRadius:"50%", background:T.dangerDim, border:`1px solid ${T.dangerBorder}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={T.danger} strokeWidth="2.5" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
              </div>
              <span style={{ fontSize:16, fontWeight:700, color:T.t1 }}>Bekræft sletning</span>
            </div>
            <p style={{ color:T.t2, fontSize:14, margin:"0 0 24px", lineHeight:1.6 }}>{deleteConfirm.label}</p>
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={async () => { const fn = deleteConfirm.onConfirm; setDeleteConfirm(null); try { await fn?.(); } catch {} }}
                style={{ flex:1, padding:"11px 0", background:"#c0392b", color:"#fff", border:"none", borderRadius:9, fontWeight:700, fontSize:14, cursor:"pointer", fontFamily:FF }}>
                Slet
              </button>
              <button onClick={() => setDeleteConfirm(null)}
                style={{ flex:1, padding:"11px 0", background:"rgba(255,255,255,.07)", color:T.t3, border:"none", borderRadius:9, fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:FF }}>
                Annuller
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIGHTBOX */}
      {previewItem && (
        <div onClick={() => setPreviewItem(null)}
          style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.88)", backdropFilter:"blur(10px)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
          <button onClick={() => setPreviewItem(null)} aria-label="Luk"
            style={{ position:"absolute", top:20, right:20, width:40, height:40, borderRadius:"50%", background:"rgba(255,255,255,.1)", border:"1px solid rgba(255,255,255,.15)", color:T.t1, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", fontFamily:FF, fontSize:18, flexShrink:0 }}>
            ✕
          </button>
          <div onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" style={{ textAlign:"center" }}>
            <img src={previewItem.url} alt={previewItem.caption||""} style={{ maxWidth:"90vw", maxHeight:"80vh", objectFit:"contain", borderRadius:12, boxShadow:"0 8px 48px rgba(0,0,0,.7)", display:"block" }} />
            {previewItem.caption && <p style={{ color:T.t2, fontSize:14, marginTop:16, margin:"16px 0 0" }}>{previewItem.caption}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
