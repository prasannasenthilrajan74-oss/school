import { useState } from "react";
import { Calendar, ExternalLink } from "lucide-react";
import { SCHOOL_INFO, type EventItem } from "../../data/schoolInfo";
import { SCHOOL_MEDIA } from "../../data/media";
import { PlaceholderMedia } from "../../components/ui/PlaceholderMedia";

const EVENT_CATEGORIES: Array<"All" | EventItem["category"]> = [
  "All",
  "Cultural",
  "Sports",
  "National & Festive",
];

export function EventsPage() {
  const [filter, setFilter] = useState<"All" | EventItem["category"]>("All");

  const visibleEvents =
    filter === "All"
      ? SCHOOL_INFO.events
      : SCHOOL_INFO.events.filter((e) => e.category === filter);

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Events &amp; Co-Curricular Life</h1>
          <p className="section-lead">
            Annual Day showcases, athletic meets, inter-school tournaments, and seasonal
            cultural observances across the academic year.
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
              {EVENT_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={
                    filter === category ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm"
                  }
                  onClick={() => setFilter(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <a
              className="btn btn-outline btn-sm"
              href={SCHOOL_INFO.contact.youtubeUrl}
              target="_blank"
              rel="noreferrer"
            >
              Event Highlights on YouTube
              <ExternalLink size={14} />
            </a>
          </div>

          <div className="grid-2">
            {visibleEvents.map((evt) => {
              const media = evt.imageKey ? SCHOOL_MEDIA[evt.imageKey] : null;
              return (
                <article
                  key={evt.id}
                  className="card card-interactive"
                  style={{ display: "flex", flexDirection: "column", gap: "16px" }}
                >
                  {media && (
                    <PlaceholderMedia
                      asset={media}
                      ratio={media.orientation === "portrait" ? "3x4" : "16x10"}
                    />
                  )}
                  <div>
                    <span className="meta-label">{evt.category}</span>
                    <h3>{evt.title}</h3>
                    <p style={{ marginBottom: "10px" }}>{evt.summary}</p>
                    <p
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "13px",
                        color: "var(--color-ink-subtle)",
                      }}
                    >
                      <Calendar size={14} />
                      {evt.scheduleStatus}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
