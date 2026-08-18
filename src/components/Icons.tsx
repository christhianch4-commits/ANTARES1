import type { ReactNode } from "react";

export interface IconProps {
  className?: string;
}

const S = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const W = ({ className, children }: IconProps & { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...S}>
    {children}
  </svg>
);

export const IHome = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M3.5 10.5L12 3.5l8.5 7" />
    <path d="M5.5 9.5V20h13V9.5" />
    <path d="M9.5 20v-5.5h5V20" />
  </W>
);

export const IGrades = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M4 20V4.5" />
    <path d="M4 20h16" />
    <path d="M8.5 16.5v-4" />
    <path d="M13 16.5V7.5" />
    <path d="M17.5 16.5v-6.5" />
  </W>
);

export const IClipboard = ({ className }: IconProps) => (
  <W className={className}>
    <rect x="5" y="4.5" width="14" height="16.5" rx="2" />
    <path d="M9 4.5V3.2A1.2 1.2 0 0 1 10.2 2h3.6A1.2 1.2 0 0 1 15 3.2v1.3" />
    <path d="M8.5 10.5l2 2 4.5-4.5" />
    <path d="M8.5 16.5h7" />
  </W>
);

export const IBook = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v16H7a2.5 2.5 0 0 0-2.5 2.5V5.5z" />
    <path d="M19.5 19v2H7a2.5 2.5 0 0 1-2.5-2.5" />
    <path d="M8.5 8h7" />
  </W>
);

export const IBookOpen = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M12 6.5C10 4.8 7 4.5 4 4.8v13.4c3-.3 6 0 8 1.6 2-1.6 5-1.9 8-1.6V4.8c-3-.3-6 0-8 1.7z" />
    <path d="M12 6.5v13.3" />
  </W>
);

export const IQr = ({ className }: IconProps) => (
  <W className={className}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
    <path d="M13.5 13.5h3v3h-3zM17.5 17.5h3v3h-3zM20.5 13.5v.01M13.5 20.5h.01" />
  </W>
);

export const ICalendar = ({ className }: IconProps) => (
  <W className={className}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
    <path d="M3.5 9.5h17M8 2.8V6M16 2.8V6" />
    <path d="M7.5 13h3M7.5 16.5h6" />
  </W>
);

export const IBell = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M6 10a6 6 0 0 1 12 0c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6z" />
    <path d="M10 19.5a2.2 2.2 0 0 0 4 0" />
  </W>
);

export const IUser = ({ className }: IconProps) => (
  <W className={className}>
    <circle cx="12" cy="8" r="3.6" />
    <path d="M5 20c1.2-3.4 3.8-5 7-5s5.8 1.6 7 5" />
  </W>
);

export const IUsers = ({ className }: IconProps) => (
  <W className={className}>
    <circle cx="9" cy="8.5" r="3.2" />
    <path d="M3 19.5c1-3 3.2-4.5 6-4.5s5 1.5 6 4.5" />
    <path d="M15.5 5.8a3.2 3.2 0 0 1 0 5.4M18 15.4c1.6.7 2.6 2 3 4.1" />
  </W>
);

export const ISend = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M21 3.5L10.5 14" />
    <path d="M21 3.5l-6.8 17-3.7-6.5L4 10.3l17-6.8z" />
  </W>
);

export const IPlus = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M12 5v14M5 12h14" strokeWidth={2.2} />
  </W>
);

export const IX = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M6 6l12 12M18 6L6 18" strokeWidth={2} />
  </W>
);

export const ICheck = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M4.5 12.5l5 5L19.5 7" strokeWidth={2.2} />
  </W>
);

export const IChevL = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M14.5 5.5L8 12l6.5 6.5" strokeWidth={2} />
  </W>
);

export const IChevR = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M9.5 5.5L16 12l-6.5 6.5" strokeWidth={2} />
  </W>
);

export const IChevD = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M5.5 9.5L12 16l6.5-6.5" strokeWidth={2} />
  </W>
);

export const IAlert = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M12 3.5L2.5 20h19L12 3.5z" />
    <path d="M12 10v4.5" />
    <path d="M12 17.3v.01" strokeWidth={2.4} />
  </W>
);

export const ISearch = ({ className }: IconProps) => (
  <W className={className}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L21 21" strokeWidth={2} />
  </W>
);

export const IMail = ({ className }: IconProps) => (
  <W className={className}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3.5 7l8.5 6 8.5-6" />
  </W>
);

export const IPen = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M14.5 4.5l5 5L8 21H3v-5L14.5 4.5z" />
    <path d="M12.5 6.5l5 5" />
  </W>
);

export const ISwitch = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M4 7h12M13 3.5L16.5 7 13 10.5" />
    <path d="M20 17H8M11 13.5L7.5 17l3.5 3.5" />
  </W>
);

export const IScan = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M3.5 8V5a1.5 1.5 0 0 1 1.5-1.5H8M16 3.5h3A1.5 1.5 0 0 1 20.5 5v3M20.5 16v3a1.5 1.5 0 0 1-1.5 1.5h-3M8 20.5H5A1.5 1.5 0 0 1 3.5 19v-3" />
    <path d="M3.5 12h17" />
  </W>
);

export const IPin = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M12 21s-6.5-5.6-6.5-10.4a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" />
    <circle cx="12" cy="10.5" r="2.3" />
  </W>
);

export const IClock = ({ className }: IconProps) => (
  <W className={className}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </W>
);

export const IWallet = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h12.5v3" />
    <path d="M3.5 7.5V17A2.5 2.5 0 0 0 6 19.5h14.5V8H6a2.5 2.5 0 0 1-2.5-.5z" />
    <path d="M16.5 13.7h.01" strokeWidth={2.6} />
  </W>
);

export const IDownload = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M12 3.5v11M7.5 10L12 14.5 16.5 10" />
    <path d="M4.5 17v2A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5v-2" />
  </W>
);

export const ISpark = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
    <path d="M18.5 15.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1z" />
  </W>
);

export const IArrowR = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M4 12h15M13.5 5.5L20 12l-6.5 6.5" strokeWidth={2} />
  </W>
);

export const ITrash = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M4.5 6.5h15M9 6V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V6" />
    <path d="M6.5 6.5l.8 12.5A2 2 0 0 0 9.3 21h5.4a2 2 0 0 0 2-1.9l.8-12.6" />
    <path d="M10 10.5v6M14 10.5v6" />
  </W>
);

export const IRefresh = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M20 12a8 8 0 1 1-2.3-5.6" />
    <path d="M20 3.5V7h-3.5" />
  </W>
);

export const IStar = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M12 3.5l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.2l5.6-.7L12 3.5z" />
  </W>
);

export const IGate = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M4 20.5V5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v15" />
    <path d="M8.5 4v16.5M15.5 4v16.5" />
    <path d="M12 4v6.5" />
    <circle cx="12" cy="14" r="1.6" />
    <path d="M3 20.5h18" />
  </W>
);

export const ICrest = ({ className }: IconProps) => (
  <W className={className}>
    <path d="M12 2.5l7.5 2.8v6.2c0 4.8-3.2 8.1-7.5 10-4.3-1.9-7.5-5.2-7.5-10V5.3L12 2.5z" />
    <path d="M12 7.2l1.3 2.7 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4L12 7.2z" />
  </W>
);
