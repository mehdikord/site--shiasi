# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Persian-speaking adults seeking psychological support: people dealing with anxiety, depression, grief, trauma, or relationship challenges, including Iranians inside Iran and abroad who need online sessions. Secondary audience: therapists and psychology students looking for professional courses.

## Product Purpose

The personal practice website of Dr. Yasaman Shiasi, clinical psychologist and psychotherapist. It introduces her, presents clinical and online services, professional courses and articles, and lets visitors book a session or request a free consultation call. Success means a visitor understands within seconds who she is, feels trust and safety, and knows how to take the next step.

## Positioning

A calm, confidential, evidence-based practice: more than 15 years of clinical experience, evidence-based approaches (CBT, schema therapy, ACT, EFT, mindfulness, trauma-informed care), in-person sessions in Tehran and online sessions worldwide. The differentiator is the combination of scientific rigor with a genuinely safe, non-judgmental therapeutic relationship.

## Operating Context

Visitors typically arrive anxious or in distress, often on a phone, frequently unsure whether therapy is for them. The site must reduce friction around the first contact: clear booking, a free phone consultation offer, transparent session modes (in-person / online), and reassurance about confidentiality.

## Capabilities and Constraints

- Public site: home, services, courses (with purchase), articles, about, contact, booking and free-consultation request forms.
- Content is managed through an admin panel and stored in a database (settings, services, courses, articles, testimonials, media); copy such as site title and slogan comes from settings.
- Persian RTL throughout, Jalali dates, Persian digits.
- Images in `public/images/` are stock placeholders until real photos of the doctor and office replace them.

## Brand Commitments

- Name: دکتر یاسمن شیاسی (Dr. Yasaman Shiasi), brand `drshiasi`.
- Voice: warm, calm, non-judgmental, professional; never sensational or hype-driven.
- Identity: sage-green palette with lavender accents on a warm sand background; Vazirmatn for Persian text, Fraunces italic for Latin accents.
- Confidentiality and trust are the core promises in all copy.

## Evidence on Hand

- Real structure and copy live in the database/settings (defaults in `src/lib/settings-schema.ts`): slogan «آرامش، از شناخت آغاز می‌شود», site title «روانشناس بالینی و روان‌درمانگر», instructor bio, contact details, working hours.
- Stats, education, credentials and testimonials are database-backed (`getAbout`, `getTestimonials`).
- Stock photography only; doctor/office photos must be supplied by the owner before launch.

## Product Principles

- Safety first: nothing on the site may pressure, shame, or over-promise; calm tone always.
- Trust through specifics: credentials, approaches, session modes and confidentiality stated plainly.
- One clear next step: booking or a free consultation call is never more than one tap away.
- Beauty serves legibility: design never trades readability for decoration.
