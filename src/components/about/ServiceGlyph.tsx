import type { AboutServiceGlyph } from "@/data/about";

export function ServiceGlyph({
  name,
  className,
}: {
  name: AboutServiceGlyph;
  className?: string;
}) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };

  if (name === "palette") {
    return (
      <svg {...common}>
        <path d="M12 3.2c-4.9 0-8.8 3.9-8.8 8.8s3.9 8.8 8.8 8.8c1.2 0 1.9-.8 1.9-1.8 0-1.5-1.3-1.9-1.3-3 0-.9.7-1.6 1.6-1.6h1.6a5 5 0 0 0 5-5c0-3.6-3.9-6.2-8.8-6.2Z" />
        <circle cx="7.6" cy="12.4" r="1.05" fill="currentColor" stroke="none" />
        <circle cx="10.4" cy="8.2" r="1.05" fill="currentColor" stroke="none" />
        <circle cx="15.2" cy="8.9" r="1.05" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (name === "cake") {
    return (
      <svg {...common}>
        <path d="M3.6 20.6h16.8" />
        <path d="M5.6 20.6v-6.3a2.8 2.8 0 0 1 2.8-2.8h7.2a2.8 2.8 0 0 1 2.8 2.8v6.3" />
        <path d="M5.6 16.3c1.2 0 1.2-1.1 2.4-1.1s1.2 1.1 2.4 1.1 1.2-1.1 2.4-1.1 1.2 1.1 2.4 1.1 1.2-1.1 2.4-1.1" />
        <path d="M12 11.5V8.7" />
        <path d="M12 5.3c.8.8 1.2 1.4 1.2 2a1.2 1.2 0 1 1-2.4 0c0-.6.4-1.2 1.2-2Z" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (name === "puppet") {
    return (
      <svg {...common}>
        <path d="M5.4 3.4h13.2" />
        <path d="M8.8 3.4v8.2M15.2 3.4v8.2M12 3.4v4.4" />
        <circle cx="12" cy="10" r="2.2" />
        <path d="M12 12.2v4" />
        <path d="M12 13.4 8.8 11.6M12 13.4l3.2-1.8" />
        <path d="M12 16.2 10 20.6M12 16.2l2 4.4" />
      </svg>
    );
  }

  if (name === "face") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8.6" />
        <path d="M9.2 10.1v.9M14.8 10.1v.9" />
        <path d="M8.7 14.1a4.1 4.1 0 0 0 6.6 0" />
        <path d="M17.4 14.1l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5Z" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (name === "gamepad") {
    return (
      <svg {...common}>
        <path d="M8.4 8h7.2a5.4 5.4 0 0 1 5.3 4.4l.7 3.9a2.6 2.6 0 0 1-4.6 2.1L15.4 16H8.6l-1.6 2.4a2.6 2.6 0 0 1-4.6-2.1l.7-3.9A5.4 5.4 0 0 1 8.4 8Z" />
        <path d="M6.5 12.4h2.6M7.8 11.1v2.6" />
        <circle cx="15.3" cy="11.7" r=".95" fill="currentColor" stroke="none" />
        <circle cx="17.2" cy="13.6" r=".95" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <path d="M12 4 2.9 8.4 12 12.8l9.1-4.4L12 4Z" />
      <path d="M6.5 10.6v4.6c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-4.6" />
      <path d="M20.3 9.3v4.6" />
    </svg>
  );
}