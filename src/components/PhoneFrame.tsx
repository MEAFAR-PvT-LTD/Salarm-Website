import Image from "next/image";

interface PhoneFrameProps {
  src: string;
  alt: string;
  preload?: boolean;
  className?: string;
}

export function PhoneFrame({
  src,
  alt,
  preload = false,
  className = "",
}: PhoneFrameProps) {
  return (
    <div
      className={`relative mx-auto w-full max-w-[260px] rounded-[2.25rem] border-[6px] border-[#2e1038] bg-[#120017] p-1.5 shadow-2xl shadow-[#22002b]/35 ring-1 ring-white/15 ${className}`}
    >
      {/* Subtle speaker / camera notch */}
      <div
        aria-hidden="true"
        className="mx-auto mb-1.5 h-1.5 w-14 rounded-full bg-white/15"
      />
      <div className="relative aspect-[9/19.5] w-full overflow-hidden rounded-[1.75rem] bg-black">
        <Image
          src={src}
          alt={alt}
          fill
          preload={preload}
          unoptimized={src.toLowerCase().endsWith(".gif")}
          sizes="(max-width: 768px) 260px, 280px"
          className="object-cover object-top"
        />
      </div>
    </div>
  );
}
