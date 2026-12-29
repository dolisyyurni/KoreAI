export function observeDom(handlers: {
  added: (el: Element) => void;
  srcChanged: (img: HTMLImageElement) => void;
  changed: () => void;
}): () => void {
  let timer: number | undefined;
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "attributes") {
        if (m.target instanceof HTMLImageElement) handlers.srcChanged(m.target);
        continue;
      }
      m.addedNodes.forEach((n) => { if (n instanceof Element) handlers.added(n); });
    }
    timer ??= window.setTimeout(() => { timer = undefined; handlers.changed(); }, 1500);
  });
  observer.observe(document.documentElement, {
    childList: true, subtree: true, attributes: true, attributeFilter: ["src", "srcset"],
  });
  return () => { observer.disconnect(); clearTimeout(timer); };
}