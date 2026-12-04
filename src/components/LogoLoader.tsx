import Image from "next/image";

const sizes = {
  sm: "h-6 w-6",
  md: "h-10 w-10",
  lg: "h-16 w-16",
};

export function LogoLoader({
  label = "Loading",
  size = "md",
  className = "",
}: {
  label?: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-2 font-body text-body-sm ${className}`}
    >
      <span
        aria-hidden="true"
        className={`relative shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-royal-purple/10 motion-safe:animate-pulse motion-reduce:animate-none ${sizes[size]}`}
      >
        <Image
          src="/assets/purple_logo.jpeg"
          alt=""
          width={160}
          height={160}
          className="absolute left-1/2 top-1/2 h-[160%] w-[160%] max-w-none -translate-x-1/2 -translate-y-1/2 object-cover"
        />
      </span>
      <span>{label}</span>
    </span>
  );
}
