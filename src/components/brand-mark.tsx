// Apex Trailer Group logo, shown from the real logo file in public/apex-logo.png.
export default function BrandMark({ className = '' }: { className?: string }) {
  return <img src="/apex-logo.png" alt="Apex Trailer Group" className={`h-auto w-44 ${className}`} />;
}
