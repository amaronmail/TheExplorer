const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const primaryNavLinks = [...primaryNav.querySelectorAll('a[href^="#"]')];
const siteSearchToggle = document.querySelector("#site-search-toggle");
const siteSearchDialog = document.querySelector("#site-search-dialog");
const siteSearchClose = document.querySelector("#site-search-close");
const siteSearchForm = document.querySelector(".site-search-form");
const siteSearchInput = document.querySelector("#site-search-input");
const siteSearchStatus = document.querySelector("#site-search-status");
const siteSearchResults = document.querySelector("#site-search-results");
const languageSwitch = document.querySelector("#language-switch");
const languageTranslationStatus = document.querySelector("#language-translation-status");
const yearElement = document.querySelector("#year");
const countryTimeElements = [...document.querySelectorAll("[data-country-time]")];
const countryTimeFormatters = countryTimeElements.map((element) => {
  const timeZone = element.dataset.timeZone;
  if (!timeZone) throw new Error("Country clock is missing its time zone.");
  return new Intl.DateTimeFormat(undefined, {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short"
  });
});
function updateCountryLocalTimes() {
  const now = new Date();
  const timestamp = now.toISOString();
  countryTimeElements.forEach((element, index) => {
    element.textContent = countryTimeFormatters[index].format(now);
    element.dateTime = timestamp;
  });
}
updateCountryLocalTimes();
window.setInterval(updateCountryLocalTimes, 60_000);
const currencyRateStatus = document.querySelector("#currency-rate-status");
let latestCurrencyRates = null;
let currencyRateDate = null;
let activeVisaCurrencyCode = null;
const currencyCodeByCard = {
  "currency-usd": "USD",
  "currency-eur": "EUR",
  "currency-jpy": "JPY",
  "currency-gbp": "GBP",
  "currency-cny": "CNY",
  "currency-chf": "CHF",
  "currency-cad": "CAD",
  "currency-sgd": "SGD"
};
const visaCurrencyCodes = ["INR", "VND", "THB", "MYR", "IDR"];
const currencyNameByCode = {
  INR: "Indian Rupee",
  VND: "Vietnamese Dong",
  THB: "Thai Baht",
  MYR: "Malaysian Ringgit",
  IDR: "Indonesian Rupiah"
};
const currencyRateElements = [...document.querySelectorAll(".currency-symbol-grid li")].map((card) => {
  const country = card.querySelector(".currency-country");
  const currencyClass = [...card.classList].find((className) => className in currencyCodeByCard);
  const code = currencyCodeByCard[currencyClass];
  if (!country || !code) throw new Error("Currency card is missing its country or currency code.");
  const rateElement = document.createElement("span");
  rateElement.className = "currency-rate";
  rateElement.dataset.currencyRate = code;
  rateElement.textContent = "Loading rate…";
  country.insertAdjacentElement("afterend", rateElement);
  return rateElement;
});
const currencyRateFormatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 4 });
async function updateCurrencyRates() {
  currencyRateStatus.textContent = "Loading daily reference rates…";
  try {
    const response = await fetch(
      "https://open.er-api.com/v6/latest/USD",
      { cache: "no-store" }
    );
    if (!response.ok) throw new Error(`Exchange-rate service returned ${response.status}.`);
    const data = await response.json();
    if (data.result !== "success" || data.base_code !== "USD" || !data.rates ||
        !Number.isFinite(data.time_last_update_unix)) {
      throw new Error("Exchange-rate service returned an unexpected response.");
    }
    const requiredCurrencyCodes = new Set([
      ...currencyRateElements.map((element) => element.dataset.currencyRate),
      ...visaCurrencyCodes
    ]);
    requiredCurrencyCodes.forEach((code) => {
      if (!Number.isFinite(data.rates[code]) || data.rates[code] <= 0) {
        throw new Error(`Exchange-rate service did not return a valid ${code} rate.`);
      }
    });

    currencyRateElements.forEach((element) => {
      const code = element.dataset.currencyRate;
      const rate = code === "USD" ? 1 : data.rates[code];
      if (!Number.isFinite(rate) || rate <= 0) {
        throw new Error(`Exchange-rate service did not return a valid ${code} rate.`);
      }
      element.textContent = `1 USD = ${currencyRateFormatter.format(rate)} ${code}`;
    });

    currencyRateDate = new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeZone: "UTC"
    }).format(new Date(data.time_last_update_unix * 1000));
    latestCurrencyRates = data.rates;
    const sourceLink = document.createElement("a");
    sourceLink.href = "https://www.exchangerate-api.com/";
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.textContent = "ExchangeRate-API";
    currencyRateStatus.replaceChildren(
      document.createTextNode(`Indicative exchange rates · updated daily · as of ${currencyRateDate} · `),
      sourceLink
    );
    if (activeVisaCurrencyCode) renderVisaCurrencyRate(activeVisaCurrencyCode);
  } catch (error) {
    console.error("Could not load currency exchange rates.", error);
    latestCurrencyRates = null;
    currencyRateDate = null;
    currencyRateElements.forEach((element) => {
      element.textContent = `Rate unavailable (${element.dataset.currencyRate})`;
    });
    currencyRateStatus.textContent = "Exchange rates are unavailable right now; the page will retry automatically.";
    if (activeVisaCurrencyCode) renderVisaCurrencyRate(activeVisaCurrencyCode);
  }
}
updateCurrencyRates();
window.setInterval(updateCurrencyRates, 60 * 60 * 1000);
const guruToggle = document.querySelector(".guru-toggle");
const guruSeal = document.querySelector(".guru-seal");
const guruStory = document.querySelector("#guru-story");
const guestbookForm = document.querySelector("#guestbook-form");
const guestbookName = document.querySelector("#guestbook-name");
const guestbookCountry = document.querySelector("#guestbook-country");
const guestbookMessage = document.querySelector("#guestbook-message");
const guestbookSubmit = guestbookForm.querySelector('button[type="submit"]');
const guestbookStatus = document.querySelector("#guestbook-status");
const guestbookCount = document.querySelector("#guestbook-count");
const guestbookEmpty = document.querySelector("#guestbook-empty");
const guestbookList = document.querySelector("#guestbook-list");
const guestbookStorageKey = "askamar.guestbook.v1";
const guestbookMaximumNotes = 50;
const journeyTimeline = document.querySelector(".timeline");
const timelineProgressDot = document.querySelector(".timeline-progress-dot");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const routeStops = [...document.querySelectorAll(".timeline .stop")];
const routeSummaryCounters = [...document.querySelectorAll(".route-summary strong[data-count-to]")];
const mapStopControls = [...document.querySelectorAll("[data-map-stop]")];
const routeMapCanvas = document.querySelector("#route-map-canvas");
const passageMap = document.querySelector("#route-map");
const mapOpenButton = document.querySelector("#map-open-button");
const mapDialog = document.querySelector("#map-dialog");
const mapDialogContent = document.querySelector("#map-dialog-content");
const mapDialogClose = document.querySelector("#map-dialog-close");
const mapPlaceholder = document.createComment("Map panel position");
const mapHome = passageMap && passageMap.parentNode;
const mapStatus = document.querySelector("#map-status");
const mapCurrentNumber = document.querySelector("#map-current-number");
const mapCurrentCity = document.querySelector("#map-current-city");
const mapCurrentRegion = document.querySelector("#map-current-region");
const mapCurrentPhoto = document.querySelector("#map-current-photo");
const mapCurrentPhotoLink = document.querySelector("#map-current-photo-link");
const mapCurrentPhotoCredit = document.querySelector("#map-current-photo-credit");
const mapCurrentPhotoLicense = document.querySelector("#map-current-photo-license");
const pageProgress = document.querySelector("#voyage-progress-line");
const visaCountryButtons = [...document.querySelectorAll("[data-visa-country]")];
const visaDialog = document.querySelector("#visa-dialog");
const visaDialogClose = document.querySelector("#visa-dialog-close");
const visaDialogStatus = document.querySelector("#visa-dialog-status");
const visaDialogFlag = document.querySelector("#visa-dialog-flag");
const visaDialogTitle = document.querySelector("#visa-dialog-title");
const visaDialogStamp = document.querySelector(".visa-dialog-stamp");
const visaDialogStampCode = document.querySelector("#visa-dialog-stamp-code");
const visaDialogSummary = document.querySelector("#visa-dialog-summary");
const visaDialogCurrencyRate = document.querySelector("#visa-dialog-currency-rate");
const visaDialogRequirements = document.querySelector("#visa-dialog-requirements");
const visaDialogSources = document.querySelector("#visa-dialog-sources");
const visaCountryInfo = {
  india: {
    name: "India",
    currencyCode: "INR",
    stampCode: "IN",
    stampShape: "round",
    status: "HOME COUNTRY · NO VISA REQUIRED",
    summary: "For an Indian citizen travelling on an Indian passport, entry to India does not require a visa.",
    requirements: [
      "Carry your valid Indian passport for the journey and return crossing.",
      "Check the passport's expiry date before travelling; renew it through Passport Seva if needed."
    ],
    sources: [
      { label: "Passport Seva · Government of India", url: "https://www.passportindia.gov.in/psp/" },
      { label: "Bureau of Immigration · Ministry of Home Affairs", url: "https://boi.mha.gov.in/boi/" }
    ]
  },
  vietnam: {
    name: "Vietnam",
    currencyCode: "VND",
    stampCode: "VN",
    stampShape: "rect",
    status: "E-VISA REQUIRED BEFORE TRAVEL",
    summary: "Indian passport holders should obtain a Vietnamese visa before travel. The official e-visa system accepts applications from foreign nationals; an e-visa may be granted for up to 90 days.",
    requirements: [
      "Apply through the official Vietnam e-visa portal and wait for approval before departure.",
      "Use the approved e-visa for the permitted entry window, entry count and length of stay shown on the document.",
      "Check that passport details on the approval exactly match the passport used at the border."
    ],
    sources: [
      { label: "Vietnam National Electronic Visa system", url: "https://evisa.gov.vn/" }
    ]
  },
  thailand: {
    name: "Thailand",
    currencyCode: "THB",
    stampCode: "TH",
    stampShape: "round",
    status: "30-DAY TOURISM EXEMPTION · EFFECTIVE 15 SEP 2026",
    summary: "The Royal Thai Embassy in New Delhi says the 30-day visa exemption for Indian ordinary-passport holders visiting for tourism took effect on 15 September 2026 and remains effective until further announcement.",
    requirements: [
      "This exemption is for tourism only and permits a stay of up to 30 days; arrange the appropriate visa before travel for a longer stay or another purpose.",
      "Submit the Thailand Digital Arrival Card (TDAC) through the official portal within the three days before arrival.",
      "Recheck the embassy notice close to departure, especially for travel in 2027, because the exemption is subject to further announcement."
    ],
    sources: [
      { label: "Royal Thai Embassy, New Delhi · Visa exemption update", url: "https://newdelhi.thaiembassy.org/en/content/the-revision-of-thailand-s-visa-exemption-and-voa?cate=614489aad04d1e09fa498c92" },
      { label: "Thailand Digital Arrival Card · Immigration Bureau", url: "https://tdac.immigration.go.th/arrival-card/" },
      { label: "Official Thailand e-Visa portal", url: "https://www.thaievisa.go.th/" }
    ]
  },
  malaysia: {
    name: "Malaysia",
    currencyCode: "MYR",
    stampCode: "MY",
    stampShape: "rect",
    status: "INDIAN VISA EXEMPTION LISTED THROUGH 31 DEC 2026",
    summary: "Malaysia Immigration currently lists Indian citizens as visa-exempt until 31 December 2026. Its published notice does not confirm an extension into 2027.",
    requirements: [
      "For travel on or before 31 December 2026, check the permitted stay and entry conditions with Immigration Malaysia before departure.",
      "For travel in 2027, treat visa status as unconfirmed until Malaysia Immigration publishes an extension; if no extension is announced, obtain the required visa before travelling.",
      "Indian visitors generally need to submit the Malaysia Digital Arrival Card (MDAC) in the three days before arrival; check the official site for exemptions and current instructions."
    ],
    sources: [
      { label: "Immigration Department of Malaysia · Visa requirements by country", url: "https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/" },
      { label: "Malaysia Digital Arrival Card · Immigration Department", url: "https://imigresen-online.imi.gov.my/mdac/main" },
      { label: "Malaysia eVISA portal", url: "https://malaysiavisa.imi.gov.my/" }
    ]
  },
  indonesia: {
    name: "Indonesia",
    currencyCode: "IDR",
    stampCode: "ID",
    stampShape: "round",
    status: "CONFIRM TOURIST VISA ELIGIBILITY BEFORE TRAVEL",
    summary: "Indonesia's official visa system checks eligibility by passport nationality, travel purpose and intended stay. Use its live selector for Indian ordinary passports rather than relying on a third-party visa list.",
    requirements: [
      "Travel with a passport valid for at least six months from arrival and a return or onward ticket.",
      "In the official visa selector, choose India, tourism and your planned stay to confirm current eligibility, visa type, fee and documents; obtain any required visa or e-VOA before travel.",
      "Complete the All Indonesia arrival declaration through the official portal in the three days before arrival, following its latest instructions."
    ],
    sources: [
      { label: "Indonesia Immigration · Official visa selector", url: "https://evisa.imigrasi.go.id/web/visa-selection" },
      { label: "All Indonesia · Government arrival declaration", url: "https://allindonesia.imigrasi.go.id/" }
    ]
  }
};
const journeyStops = [
  { city: "New Delhi", region: "India · Journey origin", coordinates: [28.6139, 77.209], photo: "images/cities/new-delhi.jpg", photoAlt: "India Gate and surrounding park in New Delhi", photoTitle: "India Gate from the west", photographer: "Nikhil B", photoSource: "https://commons.wikimedia.org/wiki/File:India_Gate,_New_Delhi_from_West.jpg", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  { city: "Ho Chi Minh City", region: "Vietnam · Chapter I", coordinates: [10.8231, 106.6297], photo: "images/cities/ho-chi-minh-city.jpg", photoAlt: "Ho Chi Minh City Hall in Saigon", photoTitle: "Ho Chi Minh City Hall", photographer: "Diego Delso", photoSource: "https://commons.wikimedia.org/wiki/File:Ayuntamiento,_Ciudad_Ho_Chi_Minh,_Vietnam,_2013-08-14,_DD_09.JPG", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/" },
  { city: "Vung Tau", region: "Vietnam · Chapter II", coordinates: [10.346, 107.0843], photo: "images/cities/vung-tau.jpg", photoAlt: "Christ of Vung Tau statue overlooking the coast", photoTitle: "Christ of Vung Tau", photographer: "Chris Phan", photoSource: "https://commons.wikimedia.org/wiki/File:Statue_of_Jesus_in_Vung_Tau.jpg", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/" },
  { city: "Bangkok", region: "Thailand · Chapter III", coordinates: [13.7563, 100.5018], photo: "images/cities/bangkok.jpg", photoAlt: "Wat Arun temple on the Chao Phraya River in Bangkok", photoTitle: "Wat Arun", photographer: "Diego Delso", photoSource: "https://commons.wikimedia.org/wiki/File:Templo_Wat_Arun,_Bangkok,_Tailandia,_2013-08-22,_DD_30.jpg", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/" },
  { city: "Hat Yai", region: "Thailand · Chapter IV", coordinates: [7.0084, 100.4747], photo: "images/cities/hat-yai.jpg", photoAlt: "Hat Yai skyline with mountains in the background", photoTitle: "Hat Yai city skyline", photographer: "TomMumuPangPangEmma", photoSource: "https://commons.wikimedia.org/wiki/File:May_-_2025_Hat_Yai_City_skyline_landscape_and_Mountain_scenery_behind.jpg", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en" },
  { city: "Padang Besar", region: "Malaysia · Chapter V", coordinates: [6.667, 100.324], photo: "images/cities/padang-besar.jpg", photoAlt: "Padang Besar KTM railway station exterior", photoTitle: "Padang Besar station", photographer: "Wiki Farazi", photoSource: "https://commons.wikimedia.org/wiki/File:Padang_Besar_KTM_Exterior_20231224_105246.jpg", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en" },
  { city: "Kuala Lumpur", region: "Malaysia · Chapter VI", coordinates: [3.139, 101.6869], photo: "images/cities/kuala-lumpur.jpg", photoAlt: "Petronas Twin Towers in Kuala Lumpur", photoTitle: "Petronas Twin Towers", photographer: "CEphoto, Uwe Aranas", photoSource: "https://commons.wikimedia.org/wiki/File:Kuala_Lumpur_Malaysia_Petronas-Twin-Towers-01.jpg", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/" },
  { city: "Johor Bahru", region: "Malaysia · Chapter VII", coordinates: [1.4927, 103.7414], photo: "images/cities/johor-bahru.jpg", photoAlt: "Sultan Abu Bakar Mosque entrance in Johor Bahru", photoTitle: "Sultan Abu Bakar Mosque", photographer: "Chongkian", photoSource: "https://commons.wikimedia.org/wiki/File:Sultan_Abu_Bakar_Mosque_-_Entrance_Gate.jpg", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  { city: "Batam Island", region: "Indonesia · Chapter VIII", coordinates: [1.1281, 104.0533], photo: "images/cities/batam.jpg", photoAlt: "Barelang Bridge crossing the water in Batam", photoTitle: "Barelang Bridge", photographer: "Soham Banerjee", photoSource: "https://commons.wikimedia.org/wiki/File:Barelang_Bridge,_Batam.jpg", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/" }
];
journeyStops.push(
  { ...journeyStops[7], region: "Malaysia · Return leg" },
  { ...journeyStops[6], region: "Malaysia · Return leg" },
  { ...journeyStops[0], region: "India · Journey end" }
);
const journeyLegs = [
  { destination: 1, mode: "flight", coordinates: [journeyStops[0].coordinates, journeyStops[1].coordinates] },
  { destination: 2, mode: "road", coordinates: [journeyStops[1].coordinates, journeyStops[2].coordinates] },
  { destination: 3, mode: "road", coordinates: [journeyStops[2].coordinates, journeyStops[1].coordinates] },
  { destination: 3, mode: "flight", coordinates: [journeyStops[1].coordinates, journeyStops[3].coordinates] },
  { destination: 4, mode: "road", coordinates: [journeyStops[3].coordinates, journeyStops[4].coordinates] },
  { destination: 5, mode: "road", coordinates: [journeyStops[4].coordinates, journeyStops[5].coordinates] },
  { destination: 6, mode: "rail", coordinates: [journeyStops[5].coordinates, journeyStops[6].coordinates] },
  { destination: 7, mode: "road", coordinates: [journeyStops[6].coordinates, journeyStops[7].coordinates] },
  { destination: 8, mode: "ferry", coordinates: [journeyStops[7].coordinates, journeyStops[8].coordinates] },
  { destination: 9, mode: "ferry", coordinates: [journeyStops[8].coordinates, journeyStops[9].coordinates] },
  { destination: 10, mode: "road", coordinates: [journeyStops[9].coordinates, journeyStops[10].coordinates] },
  { destination: 11, mode: "flight", coordinates: [journeyStops[10].coordinates, journeyStops[11].coordinates] }
];
const routeMarkers = [];
const routeLegLayers = [];
let geographicMap = null;

yearElement.textContent = new Date().getFullYear();

function setActiveStop(index) {
  const stop = journeyStops[index];
  if (!stop) return;

  mapStopControls.forEach((item) => {
    if (Number(item.dataset.mapStop) === index) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  });

  routeStops.forEach((stop, stopIndex) => {
    stop.classList.toggle("is-active", stopIndex === index - 1);
  });

  mapCurrentNumber.textContent = `${String(index + 1).padStart(2, "0")} / ${String(journeyStops.length).padStart(2, "0")}`;
  mapCurrentCity.textContent = stop.city;
  mapCurrentRegion.textContent = stop.region;
  mapCurrentPhoto.src = stop.photo;
  mapCurrentPhoto.alt = stop.photoAlt;
  mapCurrentPhotoLink.href = stop.photoSource;
  mapCurrentPhotoLink.setAttribute("aria-label", `Open the ${stop.photoTitle} photo source`);
  mapCurrentPhotoCredit.href = stop.photoSource;
  mapCurrentPhotoCredit.textContent = `${stop.photoTitle} · ${stop.photographer}`;
  mapCurrentPhotoLicense.href = stop.licenseUrl;
  mapCurrentPhotoLicense.textContent = stop.license;
  routeMarkers.forEach((marker, markerIndex) => {
    const markerElement = marker.getElement();
    if (markerElement) markerElement.classList.toggle("is-active", markerIndex === index);
    marker.setZIndexOffset(markerIndex === index ? 1000 : 0);
  });
  routeLegLayers.forEach((leg) => {
    leg.progress.setStyle({ opacity: index >= leg.destination ? 0.95 : 0 });
  });
}

function focusTimelineStop(mapStopIndex) {
  const stop = routeStops[mapStopIndex - 1];
  if (!stop) return;
  const hash = `#${stop.id}`;
  if (window.location.hash !== hash) window.history.pushState(null, "", hash);
  stop.scrollIntoView({
    behavior: reduceMotion.matches ? "auto" : "smooth",
    block: "center"
  });
}

function focusMapStop(index) {
  const stop = journeyStops[index];
  if (!stop) return;
  setActiveStop(index);

  if (mapDialog && mapDialog.open) {
    if (geographicMap) {
      geographicMap.setView(stop.coordinates, Math.max(geographicMap.getZoom(), 8), {
        animate: !reduceMotion.matches
      });
    }
    return;
  }

  focusTimelineStop(index);
}

function openMapDialog() {
  if (!mapDialog || !mapDialogContent || !passageMap || !mapHome || mapDialog.open) return;
  mapHome.insertBefore(mapPlaceholder, passageMap);
  mapDialogContent.append(passageMap);
  mapDialog.showModal();
  window.requestAnimationFrame(() => geographicMap?.invalidateSize({ pan: false }));
  mapDialogClose.focus();
}

function restoreMapPanel() {
  if (mapPlaceholder.parentNode) {
    mapPlaceholder.parentNode.insertBefore(passageMap, mapPlaceholder);
    mapPlaceholder.remove();
  }
  window.requestAnimationFrame(() => geographicMap?.invalidateSize({ pan: false }));
  mapOpenButton.focus();
}

mapOpenButton.addEventListener("click", openMapDialog);
mapDialogClose.addEventListener("click", () => mapDialog.close());
mapDialog.addEventListener("close", restoreMapPanel);
mapDialog.addEventListener("click", (event) => {
  if (event.target === mapDialog) mapDialog.close();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mapDialog.open) {
    event.preventDefault();
    mapDialog.close();
  }
});

function openVisaDialog(country, button) {
  activeVisaCurrencyCode = country.currencyCode || null;
  renderVisaCurrencyRate(activeVisaCurrencyCode);
  visaDialogStatus.textContent = country.status;
  visaDialogTitle.textContent = country.name;
  visaDialogStamp.dataset.shape = country.stampShape;
  visaDialogStampCode.textContent = country.stampCode;
  const flag = button.querySelector(".country-flag").cloneNode(true);
  const clipPath = flag.querySelector("clipPath");
  if (clipPath) {
    const originalId = clipPath.id;
    const dialogId = `${originalId}-dialog`;
    clipPath.id = dialogId;
    flag.querySelectorAll("[clip-path]").forEach((element) => {
      if (element.getAttribute("clip-path") === `url(#${originalId})`) {
        element.setAttribute("clip-path", `url(#${dialogId})`);
      }
    });
  }
  visaDialogFlag.replaceChildren(flag);
  visaDialogSummary.textContent = country.summary;
  visaDialogRequirements.replaceChildren(...country.requirements.map((requirement) => {
    const item = document.createElement("li");
    item.textContent = requirement;
    return item;
  }));
  visaDialogSources.replaceChildren(...country.sources.map((source) => {
    const link = document.createElement("a");
    link.href = source.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = source.label;
    return link;
  }));
  visaDialog.showModal();
  visaDialogClose.focus();
}

function renderVisaCurrencyRate(currencyCode) {
  visaDialogCurrencyRate.hidden = !currencyCode;
  if (!currencyCode) {
    visaDialogCurrencyRate.textContent = "";
    return;
  }
  if (!latestCurrencyRates) {
    visaDialogCurrencyRate.textContent = `Loading ${currencyCode} exchange rate…`;
    return;
  }
  const usdRate = latestCurrencyRates[currencyCode];
  const inrRate = currencyCode === "INR" ? 1 : usdRate / latestCurrencyRates.INR;
  if (!Number.isFinite(usdRate) || usdRate <= 0 || !Number.isFinite(inrRate) || inrRate <= 0) {
    visaDialogCurrencyRate.textContent = `Exchange rate unavailable (${currencyCode})`;
    return;
  }
  visaDialogCurrencyRate.textContent =
    `1 USD = ${currencyRateFormatter.format(usdRate)} ${currencyCode}\n` +
    `1 INR = ${currencyRateFormatter.format(inrRate)} ${currencyCode} · indicative daily rate · as of ${currencyRateDate}\n` +
    `(${currencyCode} = ${currencyNameByCode[currencyCode]})`;
}

visaCountryButtons.forEach((button) => {
  const country = visaCountryInfo[button.dataset.visaCountry];
  if (!country) {
    console.error(`Missing entry information for country: ${button.dataset.visaCountry}`);
    return;
  }
  button.addEventListener("click", () => openVisaDialog(country, button));
});

visaDialogClose.addEventListener("click", () => visaDialog.close());
visaDialog.addEventListener("close", () => {
  activeVisaCurrencyCode = null;
});
visaDialog.addEventListener("click", (event) => {
  if (event.target === visaDialog) visaDialog.close();
});

mapStopControls.forEach((control) => {
  control.addEventListener("click", (event) => {
    const index = Number(control.dataset.mapStop);
    event.preventDefault();
    focusMapStop(index);
  });
});

function initializeGeographicMap() {
  if (!routeMapCanvas || !mapStatus) return;
  if (!window.L) {
    routeMapCanvas.classList.add("map-unavailable");
    mapStatus.dataset.state = "error";
    mapStatus.textContent = "The map library did not load. Check your internet connection; the chapter links still work.";
    return;
  }

  const map = window.L.map(routeMapCanvas, {
    scrollWheelZoom: false,
    zoomSnap: 0.25,
    minZoom: 3,
    maxZoom: 13
  });
  geographicMap = map;
  mapStatus.dataset.state = "loading";
  mapStatus.textContent = "Loading map tiles…";
  function addTileLayer(url, attribution, isFallback) {
    const tileLayer = window.L.tileLayer(url, {
      maxZoom: 19,
      updateWhenIdle: true,
      keepBuffer: 1,
      attribution
    });
    let fallbackHasErrors = false;
    tileLayer.on("load", () => {
      if (!map.hasLayer(tileLayer) || mapStatus.dataset.state === "error") return;
      mapStatus.dataset.state = "ready";
      mapStatus.textContent = isFallback
        ? "Backup map tiles · drag to pan · use + / − to zoom"
        : "Drag to pan · use + / − to zoom";
    });
    tileLayer.on("tileerror", () => {
      if (!map.hasLayer(tileLayer)) return;
      if (!isFallback) {
        mapStatus.dataset.state = "loading";
        mapStatus.textContent = "Map tiles unavailable; trying an alternate style…";
        map.removeLayer(tileLayer);
        addTileLayer(
          "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
          true
        );
        return;
      }
      if (fallbackHasErrors) return;
      fallbackHasErrors = true;
      mapStatus.dataset.state = "error";
      mapStatus.textContent = "Map tiles could not load in either style. Check your internet connection; the chapter links still work.";
    });
    tileLayer.addTo(map);
    return tileLayer;
  }
  addTileLayer(
    "https://tile.openstreetmap.de/{z}/{x}/{y}.png",
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    false
  );

  const routeStyles = {
    road: { color: "#ae583d", dashArray: null },
    flight: { color: "#8d62ad", dashArray: "8 8" },
    rail: { color: "#4f8064", dashArray: null },
    ferry: { color: "#378ba3", dashArray: "4 7" }
  };

  journeyLegs.forEach((leg) => {
    const style = routeStyles[leg.mode];
    window.L.polyline(leg.coordinates, {
      color: style.color,
      dashArray: style.dashArray,
      weight: 3,
      opacity: 0.25,
      interactive: false
    }).addTo(map);
    const progress = window.L.polyline(leg.coordinates, {
      color: style.color,
      dashArray: style.dashArray,
      weight: 4,
      opacity: 0,
      interactive: false
    }).addTo(map);
    routeLegLayers.push({ destination: leg.destination, progress });
  });

  journeyStops.forEach((stop, index) => {
    const number = String(index + 1).padStart(2, "0");
    const marker = window.L.marker(stop.coordinates, {
      title: `Map point ${number}: ${stop.city}`,
      alt: `Map point ${number}: ${stop.city}, ${stop.region.split(" · ")[0]}`,
      icon: window.L.divIcon({
        className: `route-map-marker route-map-marker--${number}`,
        html: `<span class="map-pin" aria-hidden="true">${number}</span>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      })
    }).addTo(map);
    marker.bindTooltip(`${stop.city}, ${stop.region.split(" · ")[0]}`, { direction: "top", offset: [0, -16] });
    marker.on("click", () => {
      focusMapStop(index);
    });
    routeMarkers.push(marker);
  });

  map.fitBounds(window.L.latLngBounds(journeyStops.map((stop) => stop.coordinates)), {
    padding: [24, 24],
    maxZoom: 5.5
  });
  setActiveStop(0);
}

routeStops.forEach((stop, index) => {
  stop.style.setProperty("--stop-index", String(index));
});

function animateRouteSummaryCounters() {
  routeSummaryCounters.forEach((counter) => {
    const target = Number(counter.dataset.countTo);
    const duration = 1300;
    let startTime = null;
    const updateCounter = (timestamp) => {
      if (startTime === null) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const value = progress === 1 ? target : Math.floor(target * easedProgress);
      counter.textContent = value < 10 ? `0${value}` : String(value);
      if (progress < 1) window.requestAnimationFrame(updateCounter);
    };
    window.requestAnimationFrame(updateCounter);
  });
}

if ("IntersectionObserver" in window && !reduceMotion.matches) {
  document.body.classList.add("motion-ready");
  routeSummaryCounters.forEach((counter) => {
    counter.textContent = "00";
  });
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      if (entry.target.classList.contains("prologue")) animateRouteSummaryCounters();
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal, .stop").forEach((element) => revealObserver.observe(element));
}

let progressUpdateScheduled = false;
function updateVoyageProgress() {
  if (progressUpdateScheduled) return;
  progressUpdateScheduled = true;
  window.requestAnimationFrame(() => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    pageProgress.style.transform = `scaleX(${Math.min(Math.max(progress, 0), 1)})`;
    const readingLine = window.innerHeight * 0.45;
    if (journeyTimeline && timelineProgressDot && routeStops.length) {
      const timelineBounds = journeyTimeline.getBoundingClientRect();
      const firstMarker = routeStops[0].querySelector(".stop-marker > span").getBoundingClientRect();
      const lastMarker = routeStops[routeStops.length - 1].querySelector(".stop-marker > span").getBoundingClientRect();
      const firstMarkerY = firstMarker.top - timelineBounds.top + firstMarker.height / 2;
      const lastMarkerY = lastMarker.top - timelineBounds.top + lastMarker.height / 2;
      const readingPosition = readingLine - timelineBounds.top;
      timelineProgressDot.style.top = `${Math.min(Math.max(readingPosition, firstMarkerY), lastMarkerY)}px`;
    }
    const activeStopIndex = routeStops.findIndex((stop) => {
      const bounds = stop.getBoundingClientRect();
      return bounds.top <= readingLine && bounds.bottom >= readingLine;
    });
    if (activeStopIndex !== -1) {
      const activeStop = routeStops[activeStopIndex];
      if (!activeStop.classList.contains("is-active")) setActiveStop(activeStopIndex + 1);
      const activeMarker = activeStop.querySelector(".stop-marker > span").getBoundingClientRect();
      const activeMarkerCenter = activeMarker.top + activeMarker.height / 2;
      timelineProgressDot.classList.toggle("is-at-marker", Math.abs(readingLine - activeMarkerCenter) <= activeMarker.height / 2 + 4);
    } else {
      timelineProgressDot.classList.remove("is-at-marker");
    }
    progressUpdateScheduled = false;
  });
}

window.addEventListener("scroll", updateVoyageProgress, { passive: true });
window.addEventListener("resize", updateVoyageProgress);
updateVoyageProgress();
initializeGeographicMap();

let lastClickedPrimaryNavLink = null;
function setActivePrimaryNavLink(activeLink) {
  primaryNavLinks.forEach((link) => {
    const isCurrent = link === activeLink;
    link.classList.toggle("is-current", isCurrent);
    if (isCurrent) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function syncActivePrimaryNavLink() {
  const hashLink = primaryNavLinks.find((link) => link.hash === window.location.hash);
  const activeLink = lastClickedPrimaryNavLink && lastClickedPrimaryNavLink.hash === window.location.hash
    ? lastClickedPrimaryNavLink
    : hashLink;
  lastClickedPrimaryNavLink = null;
  setActivePrimaryNavLink(activeLink);
}

syncActivePrimaryNavLink();
window.addEventListener("hashchange", syncActivePrimaryNavLink);

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  primaryNav.classList.toggle("is-open", !isExpanded);
});

primaryNav.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (link) {
    if (primaryNavLinks.includes(link)) {
      lastClickedPrimaryNavLink = link;
      setActivePrimaryNavLink(link);
    }
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    primaryNav.classList.remove("is-open");
  }
});

let siteSearchMatches = [];

function normalizeSearchText(text) {
  return text.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function updateSiteSearch() {
  const query = normalizeSearchText(siteSearchInput.value.trim());
  siteSearchResults.replaceChildren();
  siteSearchMatches = [];

  if (!query) {
    siteSearchStatus.textContent = "Search all the notes and stops on this page.";
    return;
  }

  const terms = query.split(/\s+/);
  const searchableElements = document.querySelectorAll(
    "main h1, main h2, main h3, main h4, main p, main li, main label, main figcaption, main .country-ribbon-item, main .youtube-video-card, .site-footer p, .site-footer > span, .site-footer-made"
  );
  const allMatches = [...searchableElements].filter((element) => {
    if (element.closest("dialog")) return false;
    const hiddenAncestor = element.closest("[hidden]");
    if (hiddenAncestor && !guruStory.contains(element)) return false;
    const text = normalizeSearchText(element.textContent);
    return text && terms.every((term) => text.includes(term));
  });
  const matches = allMatches.slice(0, 20);

  siteSearchMatches = matches;
  siteSearchStatus.textContent = matches.length
    ? `${matches.length}${allMatches.length > matches.length ? "+" : ""} ${matches.length === 1 ? "match" : "matches"} found.`
    : "No matches found. Try another word or place.";

  matches.forEach((element, index) => {
    const section = element.closest("section");
    const heading = section && section.querySelector("h1, h2, h3, h4");
    const item = document.createElement("li");
    const result = document.createElement("button");
    const title = document.createElement("strong");
    const snippet = document.createElement("span");
    const text = element.textContent.trim().replace(/\s+/g, " ");

    result.type = "button";
    result.dataset.searchResult = String(index);
    title.textContent = heading ? heading.textContent.trim().replace(/\s+/g, " ") : "Page content";
    snippet.textContent = text.length > 180 ? `${text.slice(0, 177)}…` : text;
    result.append(title, snippet);
    item.append(result);
    siteSearchResults.append(item);
  });
}

siteSearchToggle.addEventListener("click", () => {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
  primaryNav.classList.remove("is-open");
  siteSearchDialog.showModal();
  siteSearchInput.focus();
});

let googleTranslatePromise = null;
let googleTranslateScript = null;

function updateLanguageSwitch(language) {
  const isHindi = language === "hi";
  languageSwitch.setAttribute("aria-checked", String(isHindi));
  languageSwitch.setAttribute("aria-label", `Page language: ${isHindi ? "Hindi" : "English"}`);
  languageSwitch.title = `Switch page language to ${isHindi ? "English" : "Hindi"}`;
  languageSwitch.querySelectorAll("[data-language-label]").forEach((label) => {
    label.classList.toggle("is-active", label.dataset.languageLabel === language);
  });
  document.documentElement.lang = language;
}

function setGoogleTranslateCookie(language) {
  const value = `/en/${language}`;
  document.cookie = `googtrans=${value}; path=/; max-age=31536000; SameSite=Lax`;
  if (window.location.hostname) {
    document.cookie = `googtrans=${value}; domain=${window.location.hostname}; path=/; max-age=31536000; SameSite=Lax`;
  }
}

function loadGoogleTranslate() {
  if (document.querySelector(".goog-te-combo")) return Promise.resolve(document.querySelector(".goog-te-combo"));
  if (googleTranslatePromise) return googleTranslatePromise;

  googleTranslatePromise = new Promise((resolve, reject) => {
    let settled = false;
    const finish = (error, select) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      if (error) reject(error);
      else resolve(select);
    };
    const findLanguageSelect = (attempt = 0) => {
      const select = document.querySelector(".goog-te-combo");
      if (select) {
        finish(null, select);
      } else if (attempt < 100) {
        window.setTimeout(() => findLanguageSelect(attempt + 1), 100);
      } else {
        finish(new Error("Google Translate did not create its language selector."));
      }
    };
    const timeout = window.setTimeout(() => {
      finish(new Error("Google Translate did not respond in time."));
    }, 15000);

    window.googleTranslateElementInit = () => {
      try {
        new window.google.translate.TranslateElement(
          { pageLanguage: "en", includedLanguages: "hi", autoDisplay: false },
          "google_translate_element"
        );
        findLanguageSelect();
      } catch (error) {
        finish(error);
      }
    };

    googleTranslateScript = document.createElement("script");
    googleTranslateScript.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    googleTranslateScript.async = true;
    googleTranslateScript.onerror = () => finish(new Error("Google Translate could not be loaded."));
    document.head.append(googleTranslateScript);
  }).catch((error) => {
    googleTranslatePromise = null;
    if (googleTranslateScript) googleTranslateScript.remove();
    googleTranslateScript = null;
    throw error;
  });

  return googleTranslatePromise;
}

function waitForHindiTranslation() {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    const check = () => {
      if (/[\u0900-\u097F]/.test(document.querySelector("main").textContent)) {
        resolve();
      } else if (attempts++ >= 150) {
        reject(new Error("Google Translate did not translate the page content."));
      } else {
        window.setTimeout(check, 100);
      }
    };
    check();
  });
}

async function setPageLanguage(language) {
  if (language === "en" && languageSwitch.getAttribute("aria-checked") === "true") {
    setGoogleTranslateCookie("en");
    window.location.reload();
    return;
  }

  updateLanguageSwitch(language);
  if (language === "hi") setGoogleTranslateCookie("hi");
  languageTranslationStatus.classList.remove("is-error");
  languageTranslationStatus.textContent = language === "hi" ? "Loading Hindi translation…" : "Switching to English…";
  try {
    const languageSelect = await loadGoogleTranslate();
    await new Promise((resolve) => window.setTimeout(resolve, 500));
    languageSelect.value = language === "hi" ? "hi" : "";
    languageSelect.dispatchEvent(new Event("input", { bubbles: true }));
    languageSelect.dispatchEvent(new Event("change", { bubbles: true }));
    if (language === "hi") await waitForHindiTranslation();
    languageTranslationStatus.textContent = language === "hi"
      ? "Page translated to Hindi by Google Translate."
      : "Page language set to English.";
  } catch (error) {
    console.error("Could not change the page language.", error);
    languageTranslationStatus.classList.add("is-error");
    languageTranslationStatus.textContent = "Translation is unavailable. Check your connection and try again.";
  }
}

updateLanguageSwitch("en");
setGoogleTranslateCookie("en");

languageSwitch.addEventListener("click", () => {
  const nextLanguage = languageSwitch.getAttribute("aria-checked") === "true" ? "en" : "hi";
  setPageLanguage(nextLanguage);
});

siteSearchClose.addEventListener("click", () => siteSearchDialog.close());
siteSearchForm.addEventListener("submit", (event) => event.preventDefault());
siteSearchInput.addEventListener("input", updateSiteSearch);

siteSearchResults.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const result = event.target.closest("[data-search-result]");
  if (!result) return;

  const target = siteSearchMatches[Number(result.dataset.searchResult)];
  if (!target) return;
  if (guruStory.contains(target) && guruStory.hidden) toggleGuruStory();
  siteSearchDialog.close();
  target.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "center" });
});

function toggleGuruStory() {
  const isExpanded = guruToggle.getAttribute("aria-expanded") === "true";
  const isOpening = isExpanded === false;
  guruToggle.setAttribute("aria-expanded", String(isOpening));
  guruSeal.setAttribute("aria-expanded", String(isOpening));
  guruStory.hidden = isExpanded;
  if (isOpening) {
    guruStory.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "nearest" });
  }
}

guruToggle.addEventListener("click", toggleGuruStory);
guruSeal.addEventListener("click", toggleGuruStory);

function isGuestbookMessage(entry) {
  return entry
    && typeof entry.id === "string"
    && typeof entry.name === "string"
    && entry.name.trim().length > 0
    && entry.name.length <= guestbookName.maxLength
    && (typeof entry.country === "undefined"
      || (typeof entry.country === "string"
        && entry.country.trim().length > 0
        && entry.country.length <= guestbookCountry.maxLength))
    && typeof entry.text === "string"
    && entry.text.trim().length > 0
    && entry.text.length <= guestbookMessage.maxLength
    && typeof entry.createdAt === "string"
    && Number.isFinite(Date.parse(entry.createdAt));
}

function setGuestbookStatus(message, state) {
  guestbookStatus.textContent = message;
  if (state) guestbookStatus.dataset.state = state;
  else delete guestbookStatus.dataset.state;
}

function loadGuestbookMessages() {
  try {
    const savedMessages = window.localStorage.getItem(guestbookStorageKey);
    if (savedMessages === null) return [];

    const parsedMessages = JSON.parse(savedMessages);
    if (!Array.isArray(parsedMessages) || parsedMessages.some((entry) => !isGuestbookMessage(entry))) {
      throw new TypeError("Saved guestbook notes have an unexpected format.");
    }

    return parsedMessages.slice(-guestbookMaximumNotes).map((entry) => (
      typeof entry.country === "undefined" ? { ...entry, country: "Not shared" } : entry
    ));
  } catch (error) {
    console.error("Could not load guestbook notes from this browser.", error);
    guestbookCount.textContent = "Unavailable";
    guestbookEmpty.hidden = true;
    guestbookSubmit.disabled = true;
    setGuestbookStatus("Saved notes could not be read, so this guestbook is temporarily unavailable.", "error");
    return null;
  }
}

function saveGuestbookMessages(messages) {
  try {
    window.localStorage.setItem(guestbookStorageKey, JSON.stringify(messages));
    return true;
  } catch (error) {
    console.error("Could not save guestbook notes in this browser.", error);
    setGuestbookStatus("Your note was not saved. Browser storage may be disabled or full.", "error");
    return false;
  }
}

let guestbookMessages = loadGuestbookMessages();

function renderGuestbookMessages() {
  guestbookList.querySelectorAll("[data-saved-note]").forEach((item) => item.remove());

  const totalNotes = guestbookMessages.length + 1;
  guestbookCount.textContent = `${totalNotes} ${totalNotes === 1 ? "note" : "notes"}`;
  guestbookEmpty.hidden = true;

  guestbookMessages.slice().reverse().forEach((message) => {
    const item = document.createElement("li");
    item.className = "guestbook-entry";
    item.dataset.savedNote = "true";

    const article = document.createElement("article");
    const header = document.createElement("header");
    header.className = "guestbook-entry-header";

    const name = document.createElement("h4");
    name.textContent = message.name;

    const identity = document.createElement("div");
    identity.className = "guestbook-entry-identity";

    const country = document.createElement("span");
    country.className = "guestbook-entry-country";
    country.textContent = `Country: ${message.country}`;

    const date = document.createElement("time");
    date.dateTime = message.createdAt;
    date.textContent = new Date(message.createdAt).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric"
    });

    const text = document.createElement("p");
    text.textContent = message.text;

    const removeButton = document.createElement("button");
    removeButton.className = "guestbook-delete";
    removeButton.type = "button";
    removeButton.dataset.noteId = message.id;
    removeButton.setAttribute("aria-label", `Remove note from ${message.name}`);
    removeButton.textContent = "Remove note";

    identity.append(name, country);
    header.append(identity, date);
    article.append(header, text, removeButton);
    item.append(article);
    guestbookList.append(item);
  });
}

if (guestbookMessages) renderGuestbookMessages();

guestbookForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!guestbookMessages) return;

  const name = guestbookName.value.trim();
  const country = guestbookCountry.value.trim();
  const text = guestbookMessage.value.trim();
  if (!name || !country || !text) {
    setGuestbookStatus("Add your name, country, and a message before saving.", "error");
    (name ? (country ? guestbookMessage : guestbookCountry) : guestbookName).focus();
    return;
  }
  if (name.length > guestbookName.maxLength || country.length > guestbookCountry.maxLength || text.length > guestbookMessage.maxLength) {
    setGuestbookStatus("Your name, country, or message is longer than the allowed limit.", "error");
    return;
  }
  if (guestbookMessages.length >= guestbookMaximumNotes) {
    setGuestbookStatus("This browser has reached the 50-note limit. Remove an earlier note before adding another.", "error");
    return;
  }

  const message = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    country,
    text,
    createdAt: new Date().toISOString()
  };
  const updatedMessages = [...guestbookMessages, message];
  if (!saveGuestbookMessages(updatedMessages)) return;

  guestbookMessages = updatedMessages;
  renderGuestbookMessages();
  guestbookForm.reset();
  setGuestbookStatus("Your note is saved in this browser only.", "success");
});

guestbookList.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const removeButton = event.target.closest("[data-note-id]");
  if (!removeButton || !guestbookMessages) return;

  const updatedMessages = guestbookMessages.filter((message) => message.id !== removeButton.dataset.noteId);
  if (updatedMessages.length === guestbookMessages.length) return;
  if (!saveGuestbookMessages(updatedMessages)) return;

  guestbookMessages = updatedMessages;
  renderGuestbookMessages();
  setGuestbookStatus("The note was removed from this browser.", "success");
});
