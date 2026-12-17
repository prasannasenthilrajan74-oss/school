import { useEffect, useState } from "react";
import { ExternalLink, X } from "lucide-react";
import { GALLERY_MEDIA, type MediaAsset } from "../../data/media";
import { SCHOOL_INFO } from "../../data/schoolInfo";
import { PlaceholderMedia } from "../../components/ui/PlaceholderMedia";

type GalleryFilter = "all" | "school" | "facilities" | "events";

export function GalleryPage() {
  const [filter, setFilter] = useState<GalleryFilter>("all");
  const [activeAsset, setActiveAsset] = useState<MediaAsset | null>(null);

  const items =
    filter === "all"
      ? GALLERY_MEDIA
      : GALLERY_MEDIA.filter((item) => item.category === filter);

  useEffect(() => {
    if (!activeAsset) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveAsset(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeAsset]);

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Campus Gallery</h1>
          <p className="section-lead">
            Photographs from classrooms, VR &amp; science laboratories, synthetic turf
            athletics, chess tournaments, and annual celebrations.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              marginBottom: "28px",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {(
                [
                  ["all", "All Photographs"],
                  ["school", "Classrooms & Campus"],
                  ["facilities", "Labs & Sports Turf"],
                  ["events", "Annual Day & Events"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={
                    filter === key ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm"
                  }
                  onClick={() => setFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            <a
              className="btn btn-outline btn-sm"
              href={SCHOOL_INFO.contact.youtubeUrl}
              target="_blank"
              rel="noreferrer"
            >
              Official School YouTube
              <ExternalLink size={14} />
            </a>
          </div>

          <div className="grid-3">
            {items.map((item) => (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => setActiveAsset(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveAsset(item);
                  }
                }}
                style={{ cursor: "pointer" }}
                aria-label={`Inspect ${item.caption}`}
              >
                <PlaceholderMedia
                  asset={item}
                  ratio={item.orientation === "portrait" ? "3x4" : "4x3"}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {activeAsset && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeAsset.caption}
          onClick={() => setActiveAsset(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(9, 23, 48, 0.9)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: "3px",
              maxWidth: "860px",
              width: "100%",
              overflow: "hidden",
              border: "1px solid var(--color-border-strong)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 18px",
                borderBottom: "1px solid var(--color-border)",
              }}
            >
              <strong style={{ color: "var(--color-navy)" }}>{activeAsset.caption}</strong>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setActiveAsset(null)}
                aria-label="Close gallery preview"
              >
                <X size={16} />
              </button>
            </div>
            <img
              src={activeAsset.src}
              alt={activeAsset.alt}
              style={{
                width: "100%",
                maxHeight: "74vh",
                objectFit: "contain",
                background: "#0f1722",
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
