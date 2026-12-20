import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PublicLayout } from "../../src/components/layout/PublicLayout";
import { SCHOOL_INFO } from "../../src/data/schoolInfo";
import { FaqChatbotWidget } from "../../src/features/chatbot/components/FaqChatbotWidget";
import { EnquiryForm } from "../../src/features/enquiries/components/EnquiryForm";
import { HomePage } from "../../src/pages/public/HomePage";
import { ContactPage } from "../../src/pages/public/ContactPage";
import { GalleryPage } from "../../src/pages/public/GalleryPage";
import { MandatoryDisclosurePage } from "../../src/pages/public/MandatoryDisclosurePage";

describe("Public UI Integration", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
  });

  it("renders HomePage with verified school details and real campus media", () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/Preparing confident, principled learners from Nursery to Class XII/i)
    ).toBeInTheDocument();
    expect(screen.getAllByText(/1931787/i).length).toBeGreaterThan(0);
    expect(screen.getByText(new RegExp(SCHOOL_INFO.leadership[2].name))).toBeInTheDocument();
    expect(screen.getByAltText(/Krish Chess Tournament/i)).toBeInTheDocument();
  });

  it("validates EnquiryForm and surfaces backend 503 honestly without faking success", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      headers: { get: () => "application/json" },
      json: async () => ({
        ok: false,
        message: "Enquiry submission service is not yet configured with Firebase credentials.",
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter>
        <EnquiryForm source="CONTACT_PAGE" />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: /Submit Admission Enquiry/i }));

    expect(
      screen.getByText(/Please enter the parent or guardian's full name/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Please enter a valid 10-digit Indian mobile number/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Mandatory privacy consent is required/i)
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Parent \/ Guardian Name/i), {
      target: { value: "Karthik Subramanian" },
    });
    fireEvent.change(screen.getByLabelText(/Mobile Number/i), {
      target: { value: "9626137777" },
    });
    fireEvent.change(screen.getByLabelText(/Class Seeking Admission/i), {
      target: { value: "Class VI" },
    });
    fireEvent.change(screen.getByLabelText(/Enquiry Message/i), {
      target: { value: "Looking for Class VI admission details for 2026-2027." },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: /Submit Admission Enquiry/i }));

    await waitFor(() => {
      expect(screen.getByText(/Submission could not be completed/i)).toBeInTheDocument();
    });

    vi.unstubAllGlobals();
  });

  it("renders MandatoryDisclosurePage and opens FaqChatbotWidget safely", () => {
    render(
      <MemoryRouter>
        <PublicLayout>
          <MandatoryDisclosurePage />
        </PublicLayout>
      </MemoryRouter>
    );

    expect(screen.getAllByText(/Mrs\. Vanitha N\./i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/57418/).length).toBeGreaterThan(0);

    fireEvent.click(
      screen.getByRole("button", { name: /Open School FAQ Assistant/i })
    );

    const dialog = screen.getByRole("region", {
      name: /Thiruvalluvar Vidhyashram Approved FAQ Assistant/i,
    });
    const input = within(dialog).getByLabelText(/Ask a school FAQ question/i);
    fireEvent.change(input, { target: { value: "Where is the school located?" } });
    fireEvent.click(within(dialog).getByRole("button", { name: /Send question/i }));
    expect(within(dialog).getByText(/Corporation Road, OMR, Thoraipakkam/i)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "What is the lunch menu tomorrow?" } });
    fireEvent.click(within(dialog).getByRole("button", { name: /Send question/i }));
    expect(
      within(dialog).getByText(/do not have confirmed information for that question/i)
    ).toBeInTheDocument();
  });

  it("renders FaqChatbotWidget standalone and ContactPage map placeholder", () => {
    render(
      <MemoryRouter>
        <ContactPage />
        <FaqChatbotWidget />
      </MemoryRouter>
    );
    expect(
      screen.getByRole("button", { name: /Open School FAQ Assistant/i })
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Campus location map placeholder/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Open in Google Maps/i })
    ).toBeInTheDocument();
  });

  it("applies mobile-responsive containers and removes rigid inline hero heights", () => {
    const { container: homeContainer } = render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );
    const heroImg = homeContainer.querySelector(".hero-photo-mat img") as HTMLImageElement | null;
    expect(heroImg).not.toBeNull();
    expect(heroImg?.style.minHeight).toBe("");

    const { container: disclosureContainer } = render(
      <MemoryRouter>
        <MandatoryDisclosurePage />
      </MemoryRouter>
    );
    expect(disclosureContainer.querySelectorAll(".data-table-kv").length).toBe(2);

    const { container: galleryContainer } = render(
      <MemoryRouter>
        <GalleryPage />
      </MemoryRouter>
    );
    expect(galleryContainer.querySelector(".filter-toolbar")).not.toBeNull();
    expect(galleryContainer.querySelector(".filter-chip-row")).not.toBeNull();
    const firstGalleryItem = within(galleryContainer).getAllByRole("button")[4];
    fireEvent.click(firstGalleryItem);
    expect(screen.getByRole("dialog")).toHaveClass("lightbox-backdrop");
  });
});
