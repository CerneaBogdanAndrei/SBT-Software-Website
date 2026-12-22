const paths = {
  phone:
    "M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z",
  chat: "M4 4h16v12H9l-5 4V4Z M8 9h8 M8 12h5",
  moon: "M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M12 2v2 M12 20v2 M4.500 4.500l1.500 1.500 M18 18l1.500 1.500 M2 12h2 M20 12h2 M4.500 19.500 6 18 M18 6l1.500-1.500",
  menu: "M3 6h18 M3 12h18 M3 18h18",
  close: "M5 5l14 14 M19 5L5 19",
  pause: "M7 4v16 M17 4v16",
  play: "M7 4l12 8-12 8V4Z",
  mail: "M3 5h18v14H3V5Z M3 6l9 7 9-7",
  pin: "M12 21s7-6.5 7-12a7 7 0 1 0-14 0c0 5.500 7 12 7 12Z M12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      <path d={paths[name]} />
    </svg>
  );
}
