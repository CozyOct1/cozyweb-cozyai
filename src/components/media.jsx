const SVG_ICONS = new Set(["cursor", "github-copilot"]);

export function VendorIcon({slug, className = "size-5"}) {
  return (
    <img
      alt=""
      aria-hidden="true"
      className={`shrink-0 rounded-[5px] object-cover ring-1 ring-foreground/10 ${className}`}
      loading="lazy"
      src={`/vendors/${slug}.${SVG_ICONS.has(slug) ? "svg" : "png"}`}
    />
  );
}

export function Flag({code, className = "w-5"}) {
  return (
    <img
      alt=""
      aria-hidden="true"
      className={`aspect-[3/2] shrink-0 rounded-[3px] object-cover ring-1 ring-foreground/15 ${className}`}
      loading="lazy"
      src={`/flags/${code}.svg`}
    />
  );
}
