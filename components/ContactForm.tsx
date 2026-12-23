
"use client";

import { useState, type FormEvent, type RefObject } from "react";
import { contactDetails } from "../app/contact-config";

type ContactFormProps = {
  description?: string;
  onDescriptionChange?: (value: string) => void;
  descriptionRef?: RefObject<HTMLTextAreaElement | null>;
};

export default function ContactForm({
  description = "",
  onDescriptionChange,
  descriptionRef,
}: ContactFormProps) {
  const [localDescription, setLocalDescription] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const recipient = contactDetails.email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
      setStatus("Please configure a valid inquiry email address.");
      return;
    }

    const data = new FormData(form);

    const getValue = (field: string) =>
      String(data.get(field) ?? "").trim();

    const name = getValue("name");
    const email = getValue("email");
    const number = getValue("number");
    const occupation = getValue("occupation");
    const location = getValue("location");
    const message = getValue("description");

    const subject = `New Website Inquiry | SALUS LAW | ${name}`;

    const body = [
      "SALUS LAW",
      "NEW WEBSITE INQUIRY",
      "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
      "",
      "Dear SALUS LAW Team,",
      "",
      "I would like to submit the following inquiry",
      "through your website.",
      "",
      "CONTACT INFORMATION",
      "────────────────────────────",
      `Full Name  : ${name}`,
      `Email      : ${email}`,
      `Phone      : ${number}`,
      `Occupation : ${occupation}`,
      `Location   : ${location}`,
      "",
      "INQUIRY DETAILS",
      "────────────────────────────",
      "",
      message,
      "",
      "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
      "",
      "Thank you for your time and consideration.",
      "",
      "Kind regards,",
      name,
      "",
      "",
      "SALUS LAW",
      "────────────────────────────",
      "Website Inquiry Form",
      `Contact: ${recipient}`,
      "",
      "This message was prepared through the",
      "SALUS LAW website contact form.",
      "━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
    ].join("\n");

    const gmailUrl =
      "https://mail.google.com/mail/?view=cm&fs=1" +
      `&to=${encodeURIComponent(recipient)}` +
      `&su=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;

    const gmailTab = window.open(gmailUrl, "_blank");

    if (gmailTab) {
      gmailTab.opener = null;
      setStatus(
        "Gmail has opened in a new tab. Review your inquiry and click Send in Gmail."
      );
    } else {
      window.location.assign(gmailUrl);
    }
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <p className="form-note">
        Complete the form below to prepare your inquiry
        in Gmail. Review the message and click Send in Gmail.
      </p>

      <div className="form-pair">
        <label>
          Name
          <input
            name="name"
            autoComplete="name"
            required
            pattern=".*\S.*"
          />
        </label>

        <label>
          Email
          <input
            name="email"
            autoComplete="email"
            type="email"
            required
          />
        </label>
      </div>

      <div className="form-pair">
        <label>
          Number
          <input
            name="number"
            autoComplete="tel"
            type="tel"
            required
            onChange={(event) => {
              const value = event.currentTarget.value;
              const digits = value.replace(/\D/g, "").length;

              const valid =
                /^[+]?[-0-9().\s]+$/.test(value) &&
                digits >= 7 &&
                digits <= 15;

              event.currentTarget.setCustomValidity(
                value && !valid
                  ? "Enter a valid phone number with 7 to 15 digits."
                  : ""
              );
            }}
          />
        </label>

        <label>
          Occupation
          <input
            name="occupation"
            autoComplete="organization-title"
            required
            pattern=".*\S.*"
          />
        </label>
      </div>

      <label>
        Location
        <input
          name="location"
          autoComplete="address-level2"
          required
          pattern=".*\S.*"
        />
      </label>

      <label>
        Description
        <textarea
          id="contact-description"
          name="description"
          rows={5}
          required
          ref={descriptionRef}
          value={
            onDescriptionChange
              ? description
              : localDescription
          }
          onChange={(event) => {
            event.currentTarget.setCustomValidity(
              event.currentTarget.value.trim()
                ? ""
                : "Please enter a description."
            );

            (onDescriptionChange ?? setLocalDescription)(
              event.target.value
            );
          }}
        />
      </label>

      <button className="button" type="submit">
        Send Inquiry <span aria-hidden="true">&#8599;</span>
      </button>

      {status && (
        <div role="status" className="form-status">
          <p>{status}</p>
        </div>
      )}
    </form>
  );
}
