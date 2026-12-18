import type { Metadata } from "next";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact/" } };

export default function Contact() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">Contact us</h1>
        <p className="mt-2 text-[15px] text-muted">
          Questions, sponsorships, publishing, reports or privacy requests. We reply within two business days.
        </p>
      </div>
      <ContactForm />
    </div>
  );
}
