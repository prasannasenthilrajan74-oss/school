import { useState } from "react";
import { Link } from "react-router-dom";
import { SCHOOL_INFO, type FacilityItem } from "../../data/schoolInfo";
import { SCHOOL_MEDIA } from "../../data/media";
import { PlaceholderMedia } from "../../components/ui/PlaceholderMedia";

const FACILITY_CATEGORIES: Array<"All" | FacilityItem["category"]> = [
  "All",
  "STEM & Digital",
  "Academic Support",
  "Sports & Arts",
  "Safety & Wellness",
];

export function FacilitiesPage() {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | FacilityItem["category"]
  >("All");

  const visibleFacilities =
    selectedCategory === "All"
      ? SCHOOL_INFO.facilities
      : SCHOOL_INFO.facilities.filter((item) => item.category === selectedCategory);

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Campus Facilities</h1>
          <p className="section-lead">
            VR classrooms, robotics and science laboratories, a centrally air-conditioned
            library, outdoor football turf, creative studios, and GPS-tracked transport.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "28px" }}>
            {FACILITY_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={
                  selectedCategory === category
                    ? "btn btn-primary btn-sm"
                    : "btn btn-outline btn-sm"
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="grid-2">
            {visibleFacilities.map((facility) => {
              const media = facility.imageKey ? SCHOOL_MEDIA[facility.imageKey] : null;
              return (
                <article
                  key={facility.id}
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
                    <span className="meta-label">{facility.category}</span>
                    <h3>{facility.title}</h3>
                    <p style={{ marginBottom: "8px" }}>{facility.summary}</p>
                    <p style={{ fontSize: "13.5px", color: "var(--color-ink-subtle)" }}>
                      {facility.verifiedDetails}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="alert alert-info" style={{ marginTop: "28px" }}>
            <div>
              <strong>Bus Route Queries:</strong> Transport stop listings are provided by
              the school transport desk via{" "}
              <Link
                to="/contact#enquiry-form"
                style={{ textDecoration: "underline", fontWeight: 600 }}
              >
                online enquiry
              </Link>
              .
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
