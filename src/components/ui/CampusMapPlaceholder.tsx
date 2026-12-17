import { ExternalLink, MapPin } from "lucide-react";
import { SCHOOL_INFO } from "../../data/schoolInfo";

const GOOGLE_MAPS_SEARCH_URL =
  "https://www.google.com/maps/search/?api=1&query=Thiruvalluvar+Vidhyashram+No+4%2F4A+Corporation+Road+OMR+Perungudi+Chennai+600096";

export function CampusMapPlaceholder() {
  return (
    <div
      className="card"
      style={{ padding: 0, overflow: "hidden" }}
      aria-label="Campus location map placeholder"
    >
      <div
        style={{
          padding: "16px 22px",
          borderBottom: "1px solid var(--color-border)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          background: "var(--color-surface)",
        }}
      >
        <div>
          <span className="meta-label" style={{ marginBottom: "2px" }}>
            MAP PLACEHOLDER · SCHEMATIC PREVIEW
          </span>
          <h3 style={{ margin: 0, fontSize: "20px" }}>
            Campus Location — Perungudi &amp; OMR Corridor
          </h3>
        </div>
        <a
          className="btn btn-outline btn-sm"
          href={GOOGLE_MAPS_SEARCH_URL}
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink size={14} />
          Open in Google Maps
        </a>
      </div>

      {/* Schematic architectural vector map placeholder (no external tile API required) */}
      <div
        style={{
          position: "relative",
          background: "#f4f1ea",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <svg
          viewBox="0 0 960 360"
          role="img"
          aria-label="Schematic campus map placeholder showing OMR, Corporation Road, and World Trade Centre landmark near Thiruvalluvar Vidhyashram"
          style={{ width: "100%", height: "auto", display: "block" }}
        >
          {/* Subtle architectural grid */}
          <defs>
            <pattern id="mapGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="#e3ded2"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="960" height="360" fill="#f4f1ea" />
          <rect width="960" height="360" fill="url(#mapGrid)" />

          {/* Urban blocks */}
          <rect x="60" y="34" width="220" height="96" rx="3" fill="#ebe6da" />
          <rect x="330" y="34" width="240" height="96" rx="3" fill="#ebe6da" />
          <rect x="640" y="42" width="250" height="108" rx="3" fill="#e6e1d4" />
          <rect x="90" y="210" width="200" height="114" rx="3" fill="#ebe6da" />
          <rect x="640" y="212" width="240" height="112" rx="3" fill="#ebe6da" />

          {/* OMR (Old Mahabalipuram Road) arterial highway */}
          <path
            d="M 0 176 L 960 156"
            stroke="#ffffff"
            strokeWidth="26"
            fill="none"
          />
          <path
            d="M 0 176 L 960 156"
            stroke="#cfc8b8"
            strokeWidth="2"
            strokeDasharray="10 8"
            fill="none"
          />

          {/* Corporation Road */}
          <path
            d="M 465 0 L 445 360"
            stroke="#ffffff"
            strokeWidth="16"
            fill="none"
          />
          <path
            d="M 465 0 L 445 360"
            stroke="#d8d1c2"
            strokeWidth="1.5"
            fill="none"
          />

          {/* Road Labels */}
          <text
            x="110"
            y="170"
            fill="#4b5563"
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
            letterSpacing="1.2"
          >
            OLD MAHABALIPURAM ROAD (OMR)
          </text>
          <text
            x="472"
            y="300"
            fill="#4b5563"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            CORPORATION ROAD
          </text>

          {/* World Trade Centre Landmark */}
          <rect
            x="662"
            y="72"
            width="180"
            height="50"
            rx="3"
            fill="#ffffff"
            stroke="#cfc8b8"
          />
          <circle cx="684" cy="97" r="6" fill="#9a6e27" />
          <text
            x="700"
            y="94"
            fill="#0f2347"
            fontSize="11.5"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="600"
          >
            World Trade Centre
          </text>
          <text
            x="700"
            y="110"
            fill="#6b7280"
            fontSize="10"
            fontFamily="IBM Plex Mono, monospace"
          >
            Nearby OMR Landmark
          </text>

          {/* School Campus Pin */}
          <circle cx="452" cy="238" r="28" fill="#0f2347" opacity="0.1" />
          <circle cx="452" cy="238" r="14" fill="#0f2347" opacity="0.18" />
          <path
            d="M452 198 C438 198 428 208 428 221 C428 238 452 256 452 256 C452 256 476 238 476 221 C476 208 466 198 452 198 Z"
            fill="#0f2347"
            stroke="#cfa355"
            strokeWidth="2.5"
          />
          <circle cx="452" cy="220" r="6.5" fill="#ffffff" />

          {/* School Callout Plate */}
          <rect
            x="492"
            y="196"
            width="284"
            height="68"
            rx="3"
            fill="#ffffff"
            stroke="#0f2347"
            strokeWidth="1.2"
          />
          <text
            x="508"
            y="218"
            fill="#0f2347"
            fontSize="13.5"
            fontFamily="Newsreader, Georgia, serif"
            fontWeight="600"
          >
            Thiruvalluvar Vidhyashram (CBSE)
          </text>
          <text
            x="508"
            y="236"
            fill="#4b5563"
            fontSize="11"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            No. 4/4A, Corporation Road, Perungudi
          </text>
          <text
            x="508"
            y="252"
            fill="#9a6e27"
            fontSize="10.5"
            fontFamily="IBM Plex Mono, monospace"
          >
            Chennai – 600096 · Schematic Pin
          </text>
        </svg>
      </div>

      <div
        style={{
          padding: "12px 22px",
          background: "var(--color-surface-muted)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "10px",
          fontSize: "13px",
          color: "var(--color-ink-muted)",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}>
          <MapPin size={15} color="var(--color-accent)" />
          {SCHOOL_INFO.address.full}
        </span>
        <span className="mono-tabular" style={{ fontSize: "11.5px", color: "var(--color-ink-subtle)" }}>
          Placeholder schematic — replace with verified Google Maps embed if desired
        </span>
      </div>
    </div>
  );
}
