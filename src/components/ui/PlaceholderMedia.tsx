import type { MediaAsset } from "../../data/media";

interface PlaceholderMediaProps {
  asset: MediaAsset;
  ratio?: "16x10" | "16x9" | "4x3" | "3x4";
  showCaption?: boolean;
  priority?: boolean;
}

export function PlaceholderMedia({
  asset,
  ratio = "4x3",
  showCaption = true,
  priority = false,
}: PlaceholderMediaProps) {
  const frameClass =
    ratio === "4x3"
      ? "media-frame media-frame-4x3"
      : ratio === "16x9"
        ? "media-frame media-frame-16x9"
        : ratio === "3x4"
          ? "media-frame media-frame-3x4"
          : "media-frame";

  return (
    <figure className="media-figure">
      <div className={frameClass}>
        <img
          src={asset.src}
          alt={asset.alt}
          loading={priority ? "eager" : "lazy"}
          style={{
            objectPosition: asset.focalPosition === "top" ? "center 15%" : "center center",
          }}
        />
      </div>
      {showCaption && (
        <figcaption className="media-caption">{asset.caption}</figcaption>
      )}
    </figure>
  );
}
