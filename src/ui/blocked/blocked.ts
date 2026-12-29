const REASONS: Record<string, string> = {
  porn: "This page was blocked because it contains pornographic content.",
  gambling: "This page was blocked because it is a gambling site or promotes betting.",
  ads: "This page was blocked because it is an advertising or popunder redirect.",
};
const category = new URLSearchParams(location.search).get("cat") ?? "";
document.getElementById("reason")!.textContent = REASONS[category] ?? "This content has been filtered by KoreAI.";

document.getElementById("back")!.addEventListener("click", () => {
  const steps = new URLSearchParams(location.search).get("via") === "content" ? 2 : 1;
  if (history.length > steps) history.go(-steps);
  else void chrome.tabs.update({ url: "chrome://newtab/" });
});
document.getElementById("options")!.addEventListener("click", () => chrome.runtime.openOptionsPage());
