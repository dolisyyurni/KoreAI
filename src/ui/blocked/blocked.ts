const REASONS: Record<string, string> = {
  porn: "Detected as pornographic content.",
  gambling: "Detected as a gambling site or content.",
};
const category = new URLSearchParams(location.search).get("cat") ?? "";
document.getElementById("reason")!.textContent = REASONS[category] ?? "This content has been filtered.";

document.getElementById("back")!.addEventListener("click", () => {
  const steps = new URLSearchParams(location.search).get("via") === "content" ? 2 : 1;
  if (history.length > steps) history.go(-steps);
  else void chrome.tabs.update({ url: "chrome://newtab/" });
});
document.getElementById("options")!.addEventListener("click", () => chrome.runtime.openOptionsPage());