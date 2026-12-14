const base = { "aria-hidden": "true", fill: "none", viewBox: "0 0 24 24" };

export function StoreIcon(props) {
  return (
    <svg {...base} {...props}>
      <path
        d="M4 9.5 5.6 5h12.8L20 9.5M4 9.5h16M4 9.5v9.2h16V9.5M9 18.7v-5.2h6v5.2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export function PlayIcon(props) {
  return (
    <svg {...base} {...props}>
      <path
        d="M8 5.4v13.2M8 5.4 18.6 12 8 18.6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export function GlobeIcon(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M4 12h16M12 4c2.6 2.4 3.9 5 3.9 8s-1.3 5.6-3.9 8c-2.6-2.4-3.9-5-3.9-8S9.4 6.4 12 4Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}

export function SwapIcon(props) {
  return (
    <svg {...base} {...props}>
      <path
        d="M5 8h13m0 0-3-3m3 3-3 3M19 16H6m0 0 3-3m-3 3 3 3"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export function LayersIcon(props) {
  return (
    <svg {...base} {...props}>
      <path
        d="m12 4 8 4-8 4-8-4 8-4ZM4 12l8 4 8-4M4 16l8 4 8-4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function CalendarIcon(props) {
  return (
    <svg {...base} {...props}>
      <rect x="4" y="5.5" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4 10h16M9 3.8v3M15 3.8v3" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
    </svg>
  );
}

export function PercentIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="m6.5 17.5 11-11" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
      <circle cx="7.5" cy="7.5" r="2" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="16.5" cy="16.5" r="2" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function ShieldCheckIcon(props) {
  return (
    <svg {...base} {...props}>
      <path
        d="M12 3.6 19 6v5.4c0 4.2-3 7.3-7 9-4-1.7-7-4.8-7-9V6l7-2.4Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <path d="m9.2 12 2 2 3.6-4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
    </svg>
  );
}

export function ShieldAlertIcon(props) {
  return (
    <svg {...base} {...props}>
      <path
        d="M12 3.6 19 6v5.4c0 4.2-3 7.3-7 9-4-1.7-7-4.8-7-9V6l7-2.4Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <path d="M12 9v3.4M12 15.6v.2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
    </svg>
  );
}

export function InfoIcon(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 11v4.4M12 8.2v.2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
    </svg>
  );
}

export function SunIcon(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M12 3.2v2M12 18.8v2M3.2 12h2M18.8 12h2M5.8 5.8l1.4 1.4M16.8 16.8l1.4 1.4M18.2 5.8l-1.4 1.4M7.2 16.8l-1.4 1.4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

export function MoonIcon(props) {
  return (
    <svg {...base} {...props}>
      <path
        d="M20 13.4A8 8 0 1 1 10.6 4a6.4 6.4 0 0 0 9.4 9.4Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

export function TrendIcon({down = true, ...props}) {
  return (
    <svg {...base} {...props}>
      <path
        d={down ? "M4 7.5 10 13.5l4-4 6 6M20 9.5v6h-6" : "M4 16.5 10 10.5l4 4 6-6M20 14.5v-6h-6"}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export function EqualIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M5 9.5h14M5 14.5h14" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </svg>
  );
}
