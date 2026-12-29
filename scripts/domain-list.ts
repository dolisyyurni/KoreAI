import { normalizeDomain } from "../src/shared/domain";

export const POPUNDER_DOMAINS = [
  "popads.net",
  "popcash.net",
  "propellerads.com",
  "propellerclick.com",
  "monetag.com",
  "alwingulla.com",
  "nap5k.com",
  "gizokraijaw.net",
  "tzegilo.com",
  "bvtpk.com",
  "grookilte.com",
  "upgulpinon.com",
  "whoursie.com",
  "adsterra.com",
  "highperformanceformat.com",
  "highcpmgate.com",
  "highcpmrevenuegate.com",
  "effectivegatecpm.com",
  "effectivecpmrate.com",
  "profitablegatecpm.com",
  "profitableratecpm.com",
  "topcreativeformat.com",
  "exoclick.com",
  "exosrv.com",
  "magsrv.com",
  "realsrv.com",
  "pemsrv.com",
  "tsyndicate.com",
  "juicyads.com",
  "trafficjunky.com",
  "trafficjunky.net",
  "trafficstars.com",
  "ero-advertising.com",
  "clickadu.com",
  "clickaine.com",
  "hilltopads.com",
  "hilltopads.net",
  "adcash.com",
  "acscdn.com",
  "adsco.re",
  "onclickalgo.com",
  "onclickperformance.com",
  "onclickprediction.com",
  "onclickmax.com",
  "onclicksuper.com",
  "onclicktop.com",
  "onclkds.com",
  "galaksion.com",
  "evadav.com",
  "richads.com",
  "propu.sh",
  "pushub.net",
  "pushame.com",
  "pushwhy.com",
  "notifpush.com",
  "notix.io",
  "rtmark.net",
  "revenuehits.com",
  "popmyads.com",
  "popunder.ru",
  "popunder.net",
  "popwin.net",
  "plugrush.com",
  "yllix.com",
  "onmarshtompor.com",
  "itskiddien.com",
  "grookilte.net",
  "stoampaliy.net",
  "oatchoam.com",
  "auzooroo.com",
  "dooloust.net",
  "woohauwh.com",
  "soajunny.com",
  "paupsobor.com",
  "gleethoo.net",
  "chuzigge.com",
  "pheedro.com",
  "thaudray.com",
  "toucheem.com",
  "wheegoth.com",
  "xugoruck.com",
  "mybestmv.com",
  "bestcontentfood.top",
  "bestcontentoperation.top",
  "bestcontentservice.top",
  "go.xlirdr.com",
  "go.mnaspm.com",
  "go.reebr.com",
  "go.rmhfrtnd.com",
  "go.bbrdbr.com",
  "go.zybrdr.com",
];

const AD_URL_FILTERS = [
  "/pagead/js/adsbygoogle",
  "/pagead/managed/",
  "/adsbygoogle.js",
  "/adserver/",
  "/popunder.js",
  "/popunder/",
  "/popads.js",
  "/pop.js?",
  "/invoke.js",
  "/smartlink?",
  "/banner-iklan/",
  "/iklan/",
  "/ads-banner/",
  "/ad-banner/",
  "/adframe.",
  "/prebid.js",
];

export function parseList(text: string): string[] {
  const out = new Set<string>();
  for (const line of text.split(/\r?\n/)) {
    const parts = line.replace(/#.*/, "").trim().split(/\s+/);
    const raw = parts.length > 1 ? parts[1] : parts[0];
    if (!raw || raw === "0.0.0.0") continue;
    const domain = normalizeDomain(raw);
    if (domain && !/^[\d.]+$/.test(domain)) out.add(domain);
  }

  return [...out].filter((d) => {
    const labels = d.split(".");
    return !labels.slice(1, -1).some((_, i) => out.has(labels.slice(i + 1).join(".")));
  }).sort();
}

export function toRules(domains: string[], category: "porn" | "gambling" | "ads", chunk = 5000) {
  const rules: object[] = [];
  const subresources = [
    "sub_frame", "stylesheet", "script", "image", "font", "object",
    "xmlhttprequest", "ping", "media", "websocket", "other",
  ];
  for (let i = 0; i < domains.length; i += chunk) {
    const requestDomains = domains.slice(i, i + chunk);
    rules.push({
      id: rules.length + 1,
      priority: 1,
      action: { type: "block" },
      condition: { requestDomains, resourceTypes: subresources },
    });

    if (category !== "ads") {
      rules.push({
        id: rules.length + 1,
        priority: 1,
        action: { type: "redirect", redirect: { extensionPath: `/src/ui/blocked/index.html?cat=${category}` } },
        condition: { requestDomains, resourceTypes: ["main_frame"] },
      });
    }
  }

  if (category === "ads") {
    rules.push({
      id: rules.length + 1,
      priority: 2,
      action: { type: "block" },
      condition: { requestDomains: POPUNDER_DOMAINS, resourceTypes: ["main_frame"] },
    });

    for (const urlFilter of AD_URL_FILTERS) {
      rules.push({
        id: rules.length + 1,
        priority: 2,
        action: { type: "block" },
        condition: {
          urlFilter,
          domainType: "thirdParty",
          resourceTypes: ["script", "sub_frame", "image", "xmlhttprequest", "other"],
        },
      });
    }
  }

  return rules;
}
