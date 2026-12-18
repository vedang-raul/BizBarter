import { cn } from "@/lib/utils";

export function OfferImageGallery({
  images,
  className,
}: {
  images?: string[] | null;
  className?: string;
}) {
  if (!images?.length) return null;

  return (
    <div className={cn("grid grid-cols-2 gap-2", className)}>
      {images.map((image, index) => (
        <img
          key={`${index}-${image.slice(0, 32)}`}
          src={image}
          alt={`Offer image ${index + 1}`}
          className="h-40 w-full rounded-md object-cover"
        />
      ))}
    </div>
  );
}
