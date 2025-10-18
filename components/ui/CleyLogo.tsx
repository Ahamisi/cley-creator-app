import Image from "next/image";

interface CleyLogoProps {
  size?: number;
  className?: string;
}

export function CleyLogo({ size = 32, className = "" }: CleyLogoProps) {
  return (
    <div className={`relative ${className}`} style={{ width: size, height: size }}>
      <Image
        src="/logos/cley-logo.png"
        alt="Cleyverse"
        width={size}
        height={size}
        className="w-full h-full object-contain"
        onError={(e) => {
          // Fallback to icon if main logo fails
          const target = e.target as HTMLImageElement;
          target.src = "/logos/cley-icon.png";
        }}
      />
    </div>
  );
}
