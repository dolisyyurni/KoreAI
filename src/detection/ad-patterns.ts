export const AD_DOMAINS = [
  "doubleclick.net",
  "googlesyndication.com",
  "googleadservices.com",
  "googletagservices.com",
  "adservice.google.com",
  "adnxs.com",
  "taboola.com",
  "outbrain.com",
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
  "phicirry.com",
  "adsterra.com",
  "adsterratools.com",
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
  "acint.net",
  "adsco.re",
  "onclickalgo.com",
  "onclickperformance.com",
  "onclickprediction.com",
  "onclickmax.com",
  "onclicksuper.com",
  "onclicktop.com",
  "onclkds.com",
  "mgid.com",
  "adskeeper.com",
  "adskeeper.co.uk",
  "bidgear.com",
  "revcontent.com",
  "bidvertiser.com",
  "infolinks.com",
  "yllix.com",
  "a-ads.com",
  "galaksion.com",
  "evadav.com",
  "richads.com",
  "kadam.net",
  "zeropark.com",
  "dtscout.com",
  "coinzilla.com",
  "cointraffic.io",
  "aniview.com",
  "criteo.com",
  "criteo.net",
  "adroll.com",
  "smartadserver.com",
  "pubmatic.com",
  "rubiconproject.com",
  "openx.net",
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
  "xlirdr.com",
  "mnaspm.com",
  "reebr.com",
  "rmhfrtnd.com",
  "bbrdbr.com",
  "zybrdr.com",
  "jads.co",
  "safelinkconverter.com",
  "ouo.io",
  "ouo.press",
  "shorte.st",
  "shrinkme.io",
  "linkvertise.com",
  "adf.ly",
  "cuty.io",
  "exe.io",
  "bc.vc",
  "semawur.com",
  "duit.cc",
  "idsly.bid",
  "bicolink.com",
  "vidverto.io",
  "voluumtrk.com",
  "redirectvoluum.com",
  "redtrack.io",
  "ad-delivery.net",
  "adkernel.com",
  "admixer.net",
  "adsrvr.org",
  "spotxchange.com",
  "zergnet.com",
];

export const AD_PATH_RE = /\/(?:pagead|adsbygoogle|adserver|popunder|popads|smartlink|adframe|ad-banner|ads-banner|banner-iklan|iklan|interstitial|clickunder|prebid)(?:[/?._-]|$)/i;

export const GAMBLING_HOST_RE = /(?:^|[.-])(?:slot\d*|gacor\d*|maxwin\d*|togel\d*|toto\d*|judi\w*|judol\w*|sbobet\w*|sbotop\w*|casino\w*|bet365|1xbet|melbet|1win|parimatch|dafabet|betway|poker\w*|domino\w*|qiuqiu|bandar\w*|mpo\d+|pkv\w*|dewaslot\w*|idnplay|idnpoker|pgsoft|pragmatic\w*|joker123|nexus\w*|mega888|918kiss|bk8|fun88|w88|m88|stake|rollbit|roobet)(?:[.-]|$)/i;

export const PORN_HOST_RE = /(?:^|[.-])(?:porn\w*|xxx\w*|bokep\w*|hentai\w*|xvideos|xnxx|xhamster|redtube|youporn|spankbang|eporner|chaturbate|stripchat|bongacams|livejasmin|cam4|sex(?:tube|video|cam|\d+)?)(?:[.-]|$)/i;

export const GAMBLING_TEXT_RE = /\b(?:slot\s*gacor|gacor|maxwin|rtp\s*(?:live|slot|gacor)|judi(?:\s*online)?|judol|togel(?:\s*online)?|toto\s*macau|sbobet|sbotop|slot\s*88|slot\s*777|slot88|slot777|gacor88|mpo88|dewa88|situs\s*slot|daftar\s*slot|link\s*alternatif|bonus\s*new\s*member|deposit\s*pulsa|depo\s*\d+k|freebet|mix\s*parlay|taruhan\s*bola|agen\s*judi|bandar\s*togel|scatter\s*hitam|mahjong\s*ways|pragmatic\s*play|pg\s*soft|poker\s*online|casino\s*online|online\s*casino|free\s*spins|bet\s*now|sports\s*betting|live\s*casino|jackpot\s*slot)\b/i;

export const AD_HINT_RE = /(?:^|[\s_-])(?:iklan|ads?|adbox|adsense|adslot|adunit|adframe|adbanner|banner[-_]?ad|floating[-_]?ad|sticky[-_]?ad|sponsor(?:ed)?[-_]?ad|popunder|popup[-_]?ad|promo[-_]?slot|banner[-_]?judi)(?:$|[\s_-])/i;

export const BANNER_SIZE_RE = /(?:^|[^\d])(?:728x90|970x90|970x250|468x60|320x50|320x100|300x250|300x600|336x280|160x600|120x600|250x250)(?:[^\d]|$)/i;

export const SHORTENER_HOST_RE = /(?:^|\.)(?:bit\.ly|tinyurl\.com|t\.co|s\.id|cutt\.ly|rb\.gy|is\.gd|shorturl\.at|linktr\.ee|rebrand\.ly|tiny\.cc|clck\.ru|ow\.ly|buff\.ly|v\.gd|t\.ly)$/i;

export const VIDEO_EMBED_HOST_RE = /(?:^|\.)(?:youtube\.com|youtube-nocookie\.com|youtu\.be|vimeo\.com|dailymotion\.com|ok\.ru|vk\.com|drive\.google\.com|vidhide|streamwish|filemoon|dood|mixdrop|streamtape|uqload|fembed|hydrax|abyss|player|jwplayer)/i;

export const AD_CONTAINER_SELECTORS = [
  "ins.adsbygoogle",
  "[id^='google_ads_']",
  "[id^='div-gpt-ad']",
  "[id^='aswift_']",
  "[id*='taboola']",
  "[class*='taboola']",
  "[id*='outbrain']",
  "[class*='outbrain']",
  "[id*='mgid']",
  "[class*='mgid']",
  "[id*='adskeeper']",
  "[class*='adskeeper']",
  "[id*='bidgear']",
  "[class*='bidgear']",
  "[id*='adsterra']",
  "[class*='adsterra']",
  "[id*='exoclick']",
  "[class*='exoclick']",
  "[id*='iklan' i]",
  "[class*='iklan' i]",
  "[id*='banner-judi' i]",
  "[class*='banner-judi' i]",
  "[id*='ads-banner' i]",
  "[class*='ads-banner' i]",
  "[id*='ad-banner' i]",
  "[class*='ad-banner' i]",
  "[id*='floating-ad' i]",
  "[class*='floating-ad' i]",
  "[id*='sticky-ad' i]",
  "[class*='sticky-ad' i]",
  "[id*='floating-banner' i]",
  "[class*='floating-banner' i]",
  "[class*='ad-container' i]",
  "[class*='ad-wrapper' i]",
  "[class*='ad-slot' i]",
  "[class*='ad-box' i]",
  "[class*='adsbox' i]",
  "[class*='advertisement' i]",
  "[class*='sponsor-banner' i]",
  "[class*='sponsored-ad' i]",
  "[class*='popup-ad' i]",
  "[class*='popunder' i]",
  "[data-ad-slot]",
  "[data-ad-client]",
  "[data-google-query-id]",
];

export function extractHost(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl, typeof location !== "undefined" ? location.href : "https://example.com");
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

export function isAdDomain(host: string): boolean {
  return AD_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
}

export function isBlockedNavigationUrl(rawUrl: string, currentHost?: string): "ads" | "gambling" | "porn" | null {
  if (!rawUrl) return null;
  let u: URL;
  try {
    u = new URL(rawUrl, typeof location !== "undefined" ? location.href : "https://example.com");
  } catch {
    return null;
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;
  const host = u.hostname.toLowerCase().replace(/^www\./, "");
  if (currentHost && (host === currentHost || host.endsWith(`.${currentHost}`))) {
    return AD_PATH_RE.test(u.pathname + u.search) ? "ads" : null;
  }
  if (isAdDomain(host)) return "ads";
  if (PORN_HOST_RE.test(host)) return "porn";
  if (GAMBLING_HOST_RE.test(host)) return "gambling";
  if (AD_PATH_RE.test(u.pathname + u.search)) return "ads";
  return null;
}

export function isSuspiciousBannerUrl(rawUrl: string): boolean {
  return isBlockedNavigationUrl(rawUrl) !== null;
}
