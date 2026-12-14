import type { PlatformId } from "@/lib/types";

interface IconProps {
  className?: string;
}

export function SaveYoursMark({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="9" fill="#0F52FF" />
      <path
        d="M16 8.5V19.5M16 19.5L11.5 15M16 19.5L20.5 15"
        stroke="#FFFFFF"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 23.25H22"
        stroke="#FFFFFF"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TikTokIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M14.5 3.5V14.8C14.5 17.1 12.6 19 10.3 19C8 19 6.1 17.1 6.1 14.8C6.1 12.5 8 10.6 10.3 10.6C10.8 10.6 11.2 10.7 11.6 10.8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.5 3.5C15 6.2 16.9 8.1 19.5 8.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InstagramIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect
        x="3.5"
        y="3.5"
        width="17"
        height="17"
        rx="4.8"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="3.8" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function YouTubeIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect
        x="2.8"
        y="5.2"
        width="18.4"
        height="13.6"
        rx="3.8"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M10.2 9.4L15.1 12L10.2 14.6V9.4Z" fill="currentColor" />
    </svg>
  );
}

export function WhatsAppIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 3.5C7.3 3.5 3.5 7.3 3.5 12C3.5 13.7 4 15.3 4.9 16.6L3.8 20.5L7.8 19.4C9.1 20.1 10.5 20.5 12 20.5C16.7 20.5 20.5 16.7 20.5 12C20.5 7.3 16.7 3.5 12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.4 9.1C9.2 8.7 8.9 8.7 8.6 8.8C8.1 9 7.6 9.5 7.6 10.3C7.6 11.4 8.5 12.9 9.7 14C10.9 15.1 12.4 15.8 13.5 15.8C14.3 15.8 14.8 15.3 15 14.8C15.1 14.5 15.1 14.2 14.7 14L13.5 13.4C13.2 13.3 13 13.4 12.8 13.6L12.3 14.1C11.4 13.7 10.2 12.6 9.8 11.7L10.3 11.1C10.5 10.9 10.6 10.7 10.5 10.4L9.4 9.1Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function PlatformIcon({
  platform,
  className = "h-4 w-4",
}: {
  platform: PlatformId;
  className?: string;
}) {
  switch (platform) {
    case "tiktok":
      return <TikTokIcon className={className} />;
    case "instagram":
      return <InstagramIcon className={className} />;
    case "youtube":
      return <YouTubeIcon className={className} />;
    case "whatsapp":
      return <WhatsAppIcon className={className} />;
  }
}
