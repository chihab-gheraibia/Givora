export type PageSection = {
  heading: string;
  body: string[];
  bullets?: string[];
  note?: string;
};

export type SitePage = {
  slug: string;
  eyebrow: string;
  title: string;
  accent?: string;
  lead: string;
  updated?: string;
  sections: PageSection[];
  cta?: { label: string; href: string; note?: string };
  faqs?: { q: string; a: string }[];
};

export const sitePages: SitePage[] = [
  {
    slug: "about",
    eyebrow: "Our story",
    title: "Giving should feel",
    accent: "clear.",
    lead: "Givora is a small, ambitious product team with one belief: generosity works best when the path from intention to impact is visible.",
    sections: [
      { heading: "Why we exist", body: ["Donation platforms often ask for trust first and show proof later. We inverted that. Every gift should carry its own receipt, route and destination.", "Givora started as a side project with international ambitions: one product that any organisation could brand as its own, without rebuilding payments, verification and reporting."] },
      { heading: "What we believe", body: ["Clarity is kindness. Hidden fees and guilt copy are not.", "Borderless does not mean impersonal. Currency, language and local trust signals matter.", "Software should make the good work easier, not louder."], bullets: ["Radical transparency", "Guest giving by default", "No preselected tips", "White-label from day one"] },
      { heading: "How we earn trust", body: ["We verify organisations before they can receive funds, publish the fee math before you confirm, and keep an immutable event trail after the gift lands."] },
      { heading: "Built to be branded", body: ["Givora is an engine. Organisations can launch under their own name, colours and domain while inheriting the same trust infrastructure."] },
      { heading: "Roadmap honesty", body: ["This platform is growing in public. Work 1 shipped the brand, design system and checkout shell. Payments, databases and verification arrive in the following builds."] },
    ],
    cta: { label: "See how it works", href: "/how-it-works", note: "The product, in four steps." },
  },
  {
    slug: "how-it-works",
    eyebrow: "The product",
    title: "Four steps, zero",
    accent: "mystery.",
    lead: "From the first click to the final receipt, Givora keeps every step short, legible and traceable.",
    sections: [
      { heading: "1. Find a cause", body: ["Browse verified organisations, categories and countries. Each campaign shows the legal recipient, purpose of funds and current progress."] },
      { heading: "2. Choose your gift", body: ["One-time or monthly, in your own currency. Impact-tied amounts help you decide without pressure. A custom amount is always available."] },
      { heading: "3. See the full math", body: ["Before you confirm, Givora shows your gift, payment processing, any optional fee contribution and the exact amount the beneficiary receives."], bullets: ["0% platform fee on gifts", "Fee cover off by default", "No forced account creation"] },
      { heading: "4. Follow the impact", body: ["A unique transaction ID links your receipt to a live timeline: payout, delivery proof and the organiser’s update. No black boxes."] },
    ],
    cta: { label: "Make a gift", href: "/donate", note: "Today this is a transparent simulation." },
  },
  {
    slug: "discover",
    eyebrow: "Campaigns",
    title: "Find what",
    accent: "moves you.",
    lead: "Explore causes by theme and region, with the verification status and funding progress always in view.",
    sections: [
      { heading: "Browse with intent", body: ["Filter by education, water, climate, health and community resilience. Country filters are locale-aware and never reduce a place to a stereotype."] },
      { heading: "Verified only", body: ["A campaign cannot go live until the organisation behind it passes checks. Verification status is visible on every page, with the date of the last review."] },
      { heading: "Impact-tied amounts", body: ["Presets are written as outcomes, not guilt. You see what a gift typically funds, then choose your own amount or a monthly rhythm."] },
      { heading: "Saved for later", body: ["Shortlist campaigns without an account in Work 4. Your saved list stays on your device until you choose to sync it."] },
    ],
    cta: { label: "Give to a cause", href: "/donate" },
  },
  {
    slug: "transparency",
    eyebrow: "Radical transparency",
    title: "Proof beats",
    accent: "promises.",
    lead: "Every gift becomes a traceable chain from your payment method to the final receipt. Organisers cannot edit it. Neither can we.",
    sections: [
      { heading: "The public ledger", body: ["Each event is appended with a timestamp, amount, currency and actor. The ledger is queryable by transaction ID, so a donor, journalist or regulator can follow the same trail."] },
      { heading: "Fee math, in the open", body: ["Payment processing, currency conversion and any optional contribution are displayed before confirmation. We do not bury costs in the final step."] },
      { heading: "Payout timing", body: ["Funds are held only long enough to satisfy verification and fraud checks. The target is 48 hours from delivery confirmation, with exceptions written into the event trail."] },
      { heading: "Audit log", body: ["Admin actions — approvals, refunds, payouts, verification changes — are recorded with the actor and reason. Restricted to role-based access."] },
    ],
    cta: { label: "Read the fee breakdown", href: "/fees" },
  },
  {
    slug: "organisations",
    eyebrow: "For organisations",
    title: "One platform.",
    accent: "Your brand.",
    lead: "Launch a giving experience under your own name, language and domain, backed by Givora’s verification and impact infrastructure.",
    sections: [
      { heading: "Verify once", body: ["A single KYB review unlocks campaign creation, payouts and reporting. Documents are handled by our payment partner and never stored in plain text."] },
      { heading: "Launch fast", body: ["Reusable campaign templates, localised copy blocks and brand tokens let a team go live in weeks instead of rebuilding a platform."] },
      { heading: "Operate with signal", body: ["The organiser dashboard prioritises conversion, failed payments, recurring churn and the payout queue — not vanity metrics."] },
      { heading: "White-label by default", body: ["Custom logo, colours, domain, copy and feature flags are tenant-level settings, not a custom services project."] },
    ],
    cta: { label: "Book a demo", href: "mailto:hello@givora.example?subject=Givora%20demo", note: "hello@givora.example" },
  },
  {
    slug: "verify",
    eyebrow: "Onboarding",
    title: "Get verified,",
    accent: "then fundraise.",
    lead: "Verification protects donors and organisations. Here is exactly what we check and what you need to provide.",
    sections: [
      { heading: "What we check", body: ["Legal entity name, registration country, beneficial ownership, bank account control and the purpose of funds. Sanctions and country restrictions are applied before activation."] },
      { heading: "What you provide", body: ["Registration documents, identity documents for authorised signatories, a bank statement and a short description of how funds will be used."], bullets: ["Registration certificate", "Authorised signatory ID", "Proof of bank ownership", "Use-of-funds statement"] },
      { heading: "Timeline", body: ["Most reviews complete within five working days. Complex structures or additional jurisdictions take longer; the review queue shows the current state at every step."] },
      { heading: "Ongoing checks", body: ["Verification is rechecked every 12 months and after material changes. Payouts pause automatically while a review is in progress."] },
    ],
    cta: { label: "Start verification", href: "mailto:verify@givora.example?subject=Verification%20request" },
  },
  {
    slug: "toolkit",
    eyebrow: "Organiser resources",
    title: "Everything your",
    accent: "team needs.",
    lead: "Campaign templates, brand assets and reporting views designed to help small teams run credible campaigns without a design department.",
    sections: [
      { heading: "Campaign templates", body: ["Each template includes a use-of-funds block, update cadence, impact presets and a receipt explainer. Copy can be localised per tenant."] },
      { heading: "Brand assets", body: ["Logo lockups, colour tokens and image ratios are provided in one kit. White-label tenants replace them with their own tokens."] },
      { heading: "Training", body: ["A short onboarding path covers verification, payout timing, donor consent and how to write an honest update."] },
      { heading: "Data", body: ["Exports include gross, fees, net, currency, FX rate and payout status so finance teams can reconcile without spreadsheets stitched by hand."] },
    ],
    cta: { label: "Request the kit", href: "mailto:hello@givora.example?subject=Toolkit%20request" },
  },
  {
    slug: "pricing",
    eyebrow: "Commercial",
    title: "Free for givers.",
    accent: "Fair for teams.",
    lead: "Donors never pay a Givora platform fee. Organisations pay for the infrastructure they use, with a clear upgrade path.",
    sections: [
      { heading: "Donors", body: ["No platform fee on gifts. Payment processing and conversion costs are shown before confirmation and are never added silently."] },
      { heading: "Launch", body: ["For one organisation and one brand: verified campaigns, donor receipts, the impact ledger and basic reporting."] },
      { heading: "Growth", body: ["Multiple campaigns and locales, custom domain, organiser dashboard, recurring gift management and reconciliation exports."] },
      { heading: "Enterprise", body: ["White-label tenants, API access, SSO, custom payout schedules, audit log export and a named support channel."], note: "Final pricing is published before the beta cohort in Work 27." },
    ],
    cta: { label: "Talk about a licence", href: "mailto:sales@givora.example?subject=Licensing%20enquiry" },
  },
  {
    slug: "stories",
    eyebrow: "Field notes",
    title: "Impact, told by the",
    accent: "people doing it.",
    lead: "A place for delivery proof, not fundraising theatre: short notes, receipts and context from the organisations themselves.",
    sections: [
      { heading: "How a story works", body: ["An organiser attaches a note to a payout event: what arrived, what changed and what remains. Photos and receipts are optional but strongly encouraged."] },
      { heading: "No edited history", body: ["Updates are appended to the ledger. An organiser can add a correction, but the original entry stays visible with a correction marker."] },
      { heading: "Your story", body: ["Verified organisations can submit a case study template during onboarding. We publish only with explicit approval from the people featured."] },
    ],
    cta: { label: "Nominate a story", href: "mailto:stories@givora.example?subject=Story%20submission" },
  },
  {
    slug: "contact",
    eyebrow: "Talk to us",
    title: "A human is",
    accent: "on the other side.",
    lead: "Support, partnerships, press or a white-label question — pick the right door and we will answer with a name, not a ticket number.",
    sections: [
      { heading: "Donor support", body: ["Receipts, refunds, monthly gift changes and ledger questions. Include your transaction ID if you have one."], bullets: ["support@givora.example", "Typical reply: 1 working day"] },
      { heading: "Organisations", body: ["Verification, campaigns, payouts and licensing. Tell us your legal entity name and country to speed up the first reply."], bullets: ["hello@givora.example", "Typical reply: 2 working days"] },
      { heading: "Press", body: ["Facts, logos, founder quotes and product screenshots. See the press kit first; anything missing can be requested here."], bullets: ["press@givora.example"] },
      { heading: "Security", body: ["Responsible disclosure and privacy requests. Do not post vulnerabilities publicly before coordinated disclosure."], bullets: ["security@givora.example"] },
    ],
    cta: { label: "Browse the help centre", href: "/help" },
  },
  {
    slug: "help",
    eyebrow: "Help centre",
    title: "Answers before",
    accent: "you ask.",
    lead: "Short answers to the questions we hear most. Anything else, a human is one click away.",
    sections: [
      { heading: "Start here", body: ["Most questions are about fees, receipts, currency and monthly gifts. The answers below are written in plain language, with no legal padding."] },
      { heading: "Still stuck", body: ["Send your transaction ID and a one-line description. We would rather ask a follow-up than make you repeat the story."] },
    ],
    faqs: [
      { q: "Do I need an account to donate?", a: "No. Guest giving is supported. An email is needed only for your receipt." },
      { q: "Does Givora charge a platform fee?", a: "No platform fee on gifts. Payment processing and currency conversion costs are shown before you confirm." },
      { q: "Can I give anonymously?", a: "Yes. Your name can be hidden from the public donor wall while the receipt still goes to your email." },
      { q: "Which currencies are supported?", a: "The interface currently demonstrates USD, EUR, GBP, CAD and AUD. Work 13 adds detection, settlement tracking and 135-currency reporting." },
      { q: "How do I cancel a monthly gift?", a: "A magic-link in your receipt opens a page to pause, change the amount, update the card or cancel. No login maze." },
      { q: "When does the organisation get paid?", a: "Target is 48 hours after delivery confirmation. Verification or fraud checks can hold a payout; the reason is written into the ledger." },
    ],
    cta: { label: "Contact support", href: "/contact" },
  },
  {
    slug: "fees",
    eyebrow: "Fees & math",
    title: "Every cent,",
    accent: "accounted for.",
    lead: "No hidden spread, no preselected tip, no surprise at the last step. This is the complete fee story.",
    sections: [
      { heading: "Platform fee on gifts", body: ["0%. Givora does not take a cut of the gift amount in the donor product. Organiser subscriptions and white-label licences fund the platform."] },
      { heading: "Payment processing", body: ["Cards and wallets carry a processing cost from the payment provider. The checkout shows an illustrative 2.9% plus a fixed local equivalent before confirmation."] },
      { heading: "Currency conversion", body: ["Where conversion is needed, the charged amount, settlement amount, FX rate and timestamp are stored and shown. You always see the final charged currency before submitting."] },
      { heading: "Optional contribution", body: ["You may cover processing fees. It is off by default, can be declined in one click, and never changes the beneficiary amount negatively."] },
      { heading: "Worked example", body: ["A 100 USD gift: processing 3.20 USD, optional contribution 0.00 USD by default. Beneficiary receives 100.00 USD; you are charged 103.20 USD only if you choose to cover the fee."] },
    ],
    cta: { label: "Try the checkout", href: "/donate" },
  },
  {
    slug: "refunds",
    eyebrow: "Refund policy",
    title: "If something",
    accent: "goes wrong.",
    lead: "A clear policy before you give is worth more than a generous-sounding one after.",
    sections: [
      { heading: "Campaign cancelled", body: ["If a campaign is cancelled before payout, gifts are refunded to the original payment method and the ledger records the reversal."] },
      { heading: "Within 30 days", body: ["A donor can request a full refund within 30 days if the campaign has not yet paid out. After payout, the organisation and Givora review the request together."] },
      { heading: "Monthly gifts", body: ["Cancel anytime from the receipt magic-link. Cancellation stops future charges; it does not silently reverse a gift already delivered."] },
      { heading: "Chargebacks", body: ["A chargeback pauses the related payout while evidence is gathered. Repeated chargebacks trigger a review of the payment method."] },
    ],
    cta: { label: "Request a refund", href: "mailto:support@givora.example?subject=Refund%20request" },
  },
  {
    slug: "privacy",
    eyebrow: "Privacy",
    updated: "Draft v0.2 · Work 2",
    title: "Your data",
    accent: "stays yours.",
    lead: "We collect the minimum needed to move a gift, issue a receipt and keep the platform safe. Nothing is sold, ever.",
    sections: [
      { heading: "What we collect", body: ["For donors: email for the receipt, optional display name, payment token from the provider, and the consent record for marketing. For organisations: legal entity data, verification documents and payout details."] },
      { heading: "Why we use it", body: ["To process gifts, prevent fraud, meet legal obligations for payment records, support you when something fails, and — only if you opt in — send impact stories."], bullets: ["Payment processing", "Fraud prevention", "Receipts and support", "Optional impact stories"] },
      { heading: "Who sees it", body: ["Payment and verification data is handled by our payment partner. Internal access is role-restricted and logged. We do not sell or rent personal data."] },
      { heading: "Retention and deletion", body: ["Payment records are kept for the period required by financial rules. Marketing data is removed on unsubscribe. Account and PII deletion requests are actioned through support."] },
      { heading: "Your rights", body: ["You can request access, export, correction or deletion, and object to marketing. Separate consent is stored with a timestamp and source, and one-click unsubscribe is always available."] },
      { heading: "Children", body: ["Givora is not directed at children under 16. We do not knowingly collect their personal data."] },
    ],
    cta: { label: "Privacy request", href: "mailto:privacy@givora.example?subject=Privacy%20request" },
  },
  {
    slug: "terms",
    eyebrow: "Terms of use",
    updated: "Draft v0.2 · Work 2",
    title: "The ground",
    accent: "rules.",
    lead: "Plain-language terms for donors and organisations. The full legal version will be localised before public launch.",
    sections: [
      { heading: "Using Givora", body: ["You must use the platform lawfully, provide accurate information and not attempt to bypass verification, payment or fraud controls."] },
      { heading: "Donations", body: ["A gift is a voluntary transfer to the organisation shown at checkout. Givora is not the beneficiary and cannot direct how a verified organisation uses funds beyond the stated purpose."] },
      { heading: "Organisations", body: ["You confirm that you are authorised to fundraise for the stated purpose, that your documents are accurate, and that you will report delivery honestly."] },
      { heading: "Content and IP", body: ["You keep ownership of the content you submit and grant Givora a licence to display it for the campaign. Givora’s brand and software remain ours."] },
      { heading: "Liability", body: ["We work to keep the platform available and accurate, but we are not liable for indirect losses. Refunds follow the published policy."] },
      { heading: "Governing law", body: ["The final legal version will define jurisdiction per tenant to keep international use predictable. This draft is not legal advice."] },
    ],
    cta: { label: "Read the refund policy", href: "/refunds" },
  },
  {
    slug: "cookies",
    eyebrow: "Cookie policy",
    title: "Small files.",
    accent: "Clear choices.",
    lead: "We keep cookies few, boring and explained. Preference storage is the only non-essential category in the current build.",
    sections: [
      { heading: "Essential", body: ["Session and security cookies keep your request safe and remember your consent state. These cannot be switched off because the platform would not function."] },
      { heading: "Preferences", body: ["Your theme choice and language are stored locally so the site does not forget them. This is first-party storage and can be cleared at any time."] },
      { heading: "Analytics", body: ["Privacy-friendly, aggregated analytics will be added with a consent choice. No cross-site advertising tracking is planned."] },
      { heading: "Manage your choices", body: ["Clear site data in your browser to reset preferences. The preference banner will appear again on the next visit."] },
    ],
    cta: { label: "Read the privacy policy", href: "/privacy" },
  },
  {
    slug: "security",
    eyebrow: "Security",
    title: "Trust is",
    accent: "engineered.",
    lead: "Security is a product constraint at Givora, not a page we write after launch.",
    sections: [
      { heading: "Encryption", body: ["TLS in transit, encrypted storage at rest and secret management with no credentials committed to source control."] },
      { heading: "Payments", body: ["Card data never touches Givora servers. Payment credentials are handled by the provider, with 3DS/SCA and verified webhooks as the source of truth."] },
      { heading: "Access", body: ["Least-privilege roles, audit logs for admin actions, and mandatory verification before payout. Restricted actions require a reason."] },
      { heading: "Testing", body: ["Dependency audits, automated checks and a pre-launch keyboard and screen-reader pass. Work 20 adds CSP, CSRF and a deletion workflow."] },
      { heading: "Incident response", body: ["Incidents are logged, contained, explained publicly when they affect donors, and followed by a written post-mortem."] },
      { heading: "Responsible disclosure", body: ["Report vulnerabilities to security@givora.example. We acknowledge within three working days and coordinate disclosure."] },
    ],
    cta: { label: "Report an issue", href: "mailto:security@givora.example?subject=Security%20report" },
  },
  {
    slug: "careers",
    eyebrow: "Careers",
    title: "Build good",
    accent: "software.",
    lead: "Givora is currently a side project with a serious roadmap. We will publish roles when the product reaches beta, not before.",
    sections: [
      { heading: "How we work", body: ["Small commits, written decisions, honest roadmaps and a bias toward accessible, boring technology that works everywhere."] },
      { heading: "Future roles", body: ["Full-stack TypeScript, payments infrastructure, design systems, accessibility and developer experience."], bullets: ["Product engineering", "Payments & reliability", "Design & accessibility", "Partner success"] },
      { heading: "Applying", body: ["Send a short note about something you built and what you would change about it. No cover letter theatre."] },
    ],
    cta: { label: "Introduce yourself", href: "mailto:careers@givora.example?subject=Hello%20Givora" },
  },
  {
    slug: "press",
    eyebrow: "Press kit",
    title: "Givora in",
    accent: "one page.",
    lead: "Facts, language and assets for anyone writing about the platform. Use them as-is; ask if you need something else.",
    sections: [
      { heading: "The facts", body: ["Givora is a global giving platform with a 0% platform fee on gifts, guest checkout, fee transparency and an impact ledger. It is building a white-label engine for organisations."] },
      { heading: "Naming", body: ["Write Givora with a capital G and no space before the period in the wordmark: givora. Tagline: Give better. Together."] },
      { heading: "Assets", body: ["Logo lockups, colour tokens and product screenshots are available on request. Do not stretch the mark or recolour it outside the published tokens."] },
      { heading: "Contact", body: ["For interviews, product images or a demo account, email press@givora.example with your outlet and deadline."] },
    ],
    cta: { label: "Request assets", href: "mailto:press@givora.example?subject=Press%20kit%20request" },
  },
  {
    slug: "status",
    eyebrow: "Service status",
    title: "What is",
    accent: "running.",
    lead: "A simple view of the services that matter to donors and organisations, with incidents described in plain language.",
    sections: [
      { heading: "Current services", body: ["Web app, checkout simulation, impact ledger pages and partner APIs. Payment processing and payouts are planned for Work 11 and 12."], bullets: ["Web app: operational", "Checkout shell: operational", "Payments: in build", "Payouts: in build"] },
      { heading: "Incident history", body: ["No public incidents yet. Once the beta starts, every incident gets a timeline, cause and follow-up action."] },
      { heading: "Subscribe", body: ["Status updates will be available by email and RSS before the beta cohort in Work 27."] },
    ],
    cta: { label: "Report a problem", href: "/contact" },
  },
];

export const sitePageMap: Record<string, SitePage> = Object.fromEntries(sitePages.map((page) => [page.slug, page]));
