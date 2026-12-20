export type CampaignUpdate = {
  date: string;
  title: string;
  body: string;
  proof?: string;
};

export type DonorEntry = {
  name: string;
  amount: string;
  country: string;
  date: string;
  message?: string;
  anonymous?: boolean;
};

export type Campaign = {
  slug: string;
  tag: string;
  title: string;
  org: string;
  location: string;
  country: string;
  verified: string;
  raised: string;
  goal: string;
  raisedValue: number;
  goalValue: number;
  progress: number;
  donors: number;
  days: number;
  gradient: string;
  emoji: string;
  summary: string;
  story: string[];
  purpose: string;
  impactPresets: { amount: number; label: string }[];
  useOfFunds: { label: string; percent: number; detail: string }[];
  facts: { label: string; value: string }[];
  updates: CampaignUpdate[];
  donorWall: DonorEntry[];
  related: string[];
};

export const campaigns: Campaign[] = [
  {
    slug: "school-kits-every-village",
    tag: "Education",
    title: "A library in every village",
    org: "OpenEd Collective",
    location: "Kenya",
    country: "Kenya",
    verified: "2026-11-28",
    raised: "$84,250",
    goal: "$120,000",
    raisedValue: 84250,
    goalValue: 120000,
    progress: 70,
    donors: 1842,
    days: 12,
    gradient: "from-violet/70 via-indigo-500/40 to-mint/60",
    emoji: "📚",
    summary: "Mobile libraries and school kits for rural classrooms, built with local teachers and kept in the community after the campaign ends.",
    story: [
      "OpenEd Collective works with village schools that have fewer than 50 books per classroom. The team buys locally printed readers, framing materials and storage crates, then trains a teacher and two student librarians to run the collection.",
      "This campaign funds 240 classroom libraries. Every kit is tracked from purchase to handover, with a signed delivery note attached to the payout event.",
    ],
    purpose: "Books, storage and local training for 240 rural classrooms.",
    impactPresets: [
      { amount: 25, label: "Five level-appropriate readers" },
      { amount: 50, label: "One classroom reading crate" },
      { amount: 100, label: "Half a classroom library" },
      { amount: 250, label: "A full classroom library setup" },
    ],
    useOfFunds: [
      { label: "Books and printed readers", percent: 52, detail: "Locally printed, level-appropriate readers in English and Kiswahili." },
      { label: "Storage and classroom crates", percent: 18, detail: "Reusable crates that double as reading corners." },
      { label: "Teacher and student training", percent: 22, detail: "Two-day sessions with follow-up visits after six weeks." },
      { label: "Delivery and verification", percent: 8, detail: "Transport, signed handover notes and photo proof." },
    ],
    facts: [
      { label: "Legal recipient", value: "OpenEd Collective Trust" },
      { label: "Verification", value: "Verified 28 Nov 2026 · recheck due May 2027" },
      { label: "Country of operation", value: "Kenya" },
      { label: "Payout schedule", value: "48 hours after signed delivery confirmation" },
      { label: "Tax receipt", value: "Issued by OpenEd Collective Trust, where eligible" },
    ],
    updates: [
      { date: "2026-12-14", title: "First 60 kits handed over", body: "Three counties received the first classroom libraries. Teacher feedback has been consistent: the storage crates are as valuable as the books because they make reading corners possible.", proof: "Signed handover note · 14 Dec" },
      { date: "2026-11-30", title: "Printing partner confirmed", body: "A Nairobi-based printer will supply all readers, keeping spend local and shortening delivery time.", proof: "Supplier invoice · 30 Nov" },
      { date: "2026-11-12", title: "Verification complete", body: "OpenEd Collective Trust passed entity, ownership and bank checks. Payouts are enabled.", proof: "Verification event · 12 Nov" },
    ],
    donorWall: [
      { name: "Amara K.", amount: "$100", country: "Germany", date: "2026-12-18", message: "For the teachers who keep showing up." },
      { name: "Anonymous giver", amount: "$50", country: "Undisclosed", date: "2026-12-17", anonymous: true },
      { name: "Léo M.", amount: "$25", country: "France", date: "2026-12-16", message: "Small but happy to help." },
      { name: "Sofia R.", amount: "$250", country: "Spain", date: "2026-12-15", message: "Libraries change everything." },
      { name: "Anonymous giver", amount: "$75", country: "Undisclosed", date: "2026-12-12", anonymous: true },
    ],
    related: ["clean-water-close-home", "community-kitchens-porto", "mobile-clinics-colombia"],
  },
  {
    slug: "clean-water-close-home",
    tag: "Water",
    title: "Clean water, close to home",
    org: "Waterline",
    location: "Peru",
    country: "Peru",
    verified: "2026-12-06",
    raised: "$42,900",
    goal: "$60,000",
    raisedValue: 42900,
    goalValue: 60000,
    progress: 72,
    donors: 968,
    days: 21,
    gradient: "from-cyan-500/70 via-blue-500/40 to-mint/50",
    emoji: "💧",
    summary: "Household filtration and two community wells in the Amazon basin, maintained by locally trained water committees.",
    story: [
      "Waterline installs gravity-fed filters and trains a local committee to manage each point. The campaign covers equipment, pipework and the first year of maintenance visits.",
      "Every household connection is logged against a payout event, so a donor can see which installation their gift supported.",
    ],
    purpose: "Two community wells and 180 household filtration units.",
    impactPresets: [
      { amount: 25, label: "A contribution to water quality testing" },
      { amount: 50, label: "One household filtration unit" },
      { amount: 100, label: "Two household filtration units" },
      { amount: 250, label: "A water committee training round" },
    ],
    useOfFunds: [
      { label: "Wells and pipework", percent: 46, detail: "Drilling, casing and distribution lines for two community points." },
      { label: "Household filters", percent: 34, detail: "Ceramic filtration units for 180 households." },
      { label: "Water committee training", percent: 14, detail: "Maintenance, record-keeping and testing routines." },
      { label: "Testing and proof", percent: 6, detail: "Independent water quality tests and handover photos." },
    ],
    facts: [
      { label: "Legal recipient", value: "Waterline Peru SAC" },
      { label: "Verification", value: "Verified 6 Dec 2026 · recheck due Jun 2027" },
      { label: "Country of operation", value: "Peru" },
      { label: "Payout schedule", value: "48 hours after installation sign-off" },
      { label: "Tax receipt", value: "Issued by Waterline Peru SAC, where eligible" },
    ],
    updates: [
      { date: "2026-12-16", title: "First well reaches water", body: "The Alto Verde point hit its target depth this week. Pipework begins Monday; the committee has already opened its maintenance log.", proof: "Field photo · 16 Dec" },
      { date: "2026-12-02", title: "Filters delivered to regional store", body: "180 ceramic units arrived in Iquitos and passed batch inspection before distribution.", proof: "Delivery receipt · 2 Dec" },
      { date: "2026-11-22", title: "Verification complete", body: "Entity, ownership and bank checks passed. Payouts are enabled.", proof: "Verification event · 22 Nov" },
    ],
    donorWall: [
      { name: "Noah B.", amount: "$50", country: "Canada", date: "2026-12-19", message: "Clean water is a starting point." },
      { name: "Anonymous giver", amount: "$100", country: "Undisclosed", date: "2026-12-18", anonymous: true },
      { name: "Marta L.", amount: "$25", country: "Spain", date: "2026-12-17" },
      { name: "Kenji T.", amount: "$300", country: "Japan", date: "2026-12-14", message: "From one river to another." },
      { name: "Iris D.", amount: "$60", country: "Netherlands", date: "2026-12-10" },
    ],
    related: ["school-kits-every-village", "mobile-clinics-colombia", "urban-trees-worldwide"],
  },
  {
    slug: "urban-trees-worldwide",
    tag: "Climate",
    title: "One million urban trees",
    org: "Terra Commons",
    location: "Global",
    country: "Multiple countries",
    verified: "2026-10-19",
    raised: "$126,400",
    goal: "$150,000",
    raisedValue: 126400,
    goalValue: 150000,
    progress: 84,
    donors: 3210,
    days: 8,
    gradient: "from-emerald-500/70 via-lime-500/30 to-gold/50",
    emoji: "🌳",
    summary: "Street trees in heat-vulnerable neighbourhoods, planted with local nurseries and tracked for three years after planting.",
    story: [
      "Terra Commons coordinates city nurseries and volunteer planting days. This campaign funds saplings, guards, watering support and the first three years of survival checks.",
      "A tree is only counted as delivered after its second survival check, not on planting day. That rule is written into the ledger.",
    ],
    purpose: "12,000 street trees with three-year survival tracking.",
    impactPresets: [
      { amount: 25, label: "Two street trees with guards" },
      { amount: 50, label: "Five street trees with watering support" },
      { amount: 100, label: "Ten trees with three-year tracking" },
      { amount: 250, label: "A month of local steward checks" },
    ],
    useOfFunds: [
      { label: "Saplings from local nurseries", percent: 44, detail: "Native and climate-tolerant species sourced within each region." },
      { label: "Guards and watering support", percent: 24, detail: "Tree guards, stakes and the first dry-season watering rounds." },
      { label: "Survival checks", percent: 22, detail: "Paid local stewards verify survival at 6, 18 and 36 months." },
      { label: "Coordination and proof", percent: 10, detail: "Permits, mapping and geo-tagged field records." },
    ],
    facts: [
      { label: "Legal recipient", value: "Terra Commons Foundation" },
      { label: "Verification", value: "Verified 19 Oct 2026 · recheck due Apr 2027" },
      { label: "Country of operation", value: "Multiple countries, listed per planting site" },
      { label: "Payout schedule", value: "Staged: 60% at planting, 40% after first survival check" },
      { label: "Tax receipt", value: "Issued by Terra Commons Foundation, where eligible" },
    ],
    updates: [
      { date: "2026-12-12", title: "4,100 trees planted this month", body: "Planting days in three cities added 4,100 trees. Geo-tagged records are attached to the corresponding payout events.", proof: "Field map · 12 Dec" },
      { date: "2026-11-25", title: "Nursery contracts signed", body: "Six local nurseries confirmed supply for the next planting cycle.", proof: "Contract summary · 25 Nov" },
      { date: "2026-10-24", title: "Verification complete", body: "Terra Commons Foundation passed entity, ownership and bank checks.", proof: "Verification event · 24 Oct" },
    ],
    donorWall: [
      { name: "Elena P.", amount: "$100", country: "Italy", date: "2026-12-19", message: "Shade for the next summer." },
      { name: "Anonymous giver", amount: "$25", country: "Undisclosed", date: "2026-12-18", anonymous: true },
      { name: "Omar H.", amount: "$50", country: "UAE", date: "2026-12-16" },
      { name: "Julie A.", amount: "$200", country: "UK", date: "2026-12-13", message: "Remembering a tree-lined street." },
    ],
    related: ["clean-water-close-home", "community-kitchens-porto", "school-kits-every-village"],
  },
  {
    slug: "clinic-supplies-that-last",
    tag: "Health",
    title: "Clinic supplies that last",
    org: "HealthBridge",
    location: "Nepal",
    country: "Nepal",
    verified: "2026-12-01",
    raised: "$31,600",
    goal: "$55,000",
    raisedValue: 31600,
    goalValue: 55000,
    progress: 57,
    donors: 742,
    days: 26,
    gradient: "from-rose-500/60 via-violet/40 to-cyan-400/40",
    emoji: "🩺",
    summary: "Reusable diagnostic kits and cold-chain spares for hill clinics that are often cut off for days after heavy rain.",
    story: [
      "HealthBridge supplies rugged, reusable tools rather than single-use shortcuts: blood pressure sets, thermometers, examination lights and cold-chain spares that can be repaired locally.",
      "Each clinic receives a spares kit and a short maintenance session. Follow-up updates record what is still in use six months later.",
    ],
    purpose: "18 hill clinics equipped with reusable diagnostic and cold-chain kits.",
    impactPresets: [
      { amount: 25, label: "A contribution to a reusable exam kit" },
      { amount: 50, label: "A blood-pressure and thermometer set" },
      { amount: 100, label: "Cold-chain spares for one clinic" },
      { amount: 250, label: "A full maintenance training session" },
    ],
    useOfFunds: [
      { label: "Diagnostic kits", percent: 48, detail: "Blood pressure, temperature and examination sets built for field use." },
      { label: "Cold-chain spares", percent: 26, detail: "Replacement parts and temperature loggers for vaccine fridges." },
      { label: "Maintenance training", percent: 18, detail: "Two-day sessions for clinic staff and local technicians." },
      { label: "Transport and proof", percent: 8, detail: "Mountain delivery and signed stock records." },
    ],
    facts: [
      { label: "Legal recipient", value: "HealthBridge Nepal Pvt Ltd" },
      { label: "Verification", value: "Verified 1 Dec 2026 · recheck due Jun 2027" },
      { label: "Country of operation", value: "Nepal" },
      { label: "Payout schedule", value: "48 hours after clinic stock sign-off" },
      { label: "Tax receipt", value: "Issued by HealthBridge Nepal Pvt Ltd, where eligible" },
    ],
    updates: [
      { date: "2026-12-15", title: "Six clinics equipped", body: "The first mountain route is complete. Staff asked for an additional thermometer per clinic; the use-of-funds note has been updated.", proof: "Stock sign-off · 15 Dec" },
      { date: "2026-12-04", title: "Spare parts sourced locally", body: "A Kathmandu supplier can stock the cold-chain spares, reducing future repair time.", proof: "Supplier note · 4 Dec" },
      { date: "2026-12-02", title: "Verification complete", body: "HealthBridge Nepal Pvt Ltd passed all checks. Payouts are enabled.", proof: "Verification event · 2 Dec" },
    ],
    donorWall: [
      { name: "Priya S.", amount: "$75", country: "India", date: "2026-12-18", message: "For the clinics on the long road." },
      { name: "Anonymous giver", amount: "$50", country: "Undisclosed", date: "2026-12-17", anonymous: true },
      { name: "Tom V.", amount: "$100", country: "Belgium", date: "2026-12-15" },
      { name: "Amina F.", amount: "$40", country: "Morocco", date: "2026-12-11" },
    ],
    related: ["clean-water-close-home", "school-kits-every-village", "mobile-clinics-colombia"],
  },
  {
    slug: "community-kitchens-porto",
    tag: "Community",
    title: "Community kitchens, open to all",
    org: "KindLoop",
    location: "Portugal",
    country: "Portugal",
    verified: "2026-11-10",
    raised: "$18,750",
    goal: "$35,000",
    raisedValue: 18750,
    goalValue: 35000,
    progress: 54,
    donors: 612,
    days: 31,
    gradient: "from-orange-500/60 via-coral/40 to-gold/50",
    emoji: "🍲",
    summary: "Shared neighbourhood kitchens with a simple rule: anyone can eat, anyone can help cook, and nobody is asked why they are there.",
    story: [
      "KindLoop converts underused community rooms into shared kitchens. This campaign funds induction hobs, storage, serving equipment and a small fund for ingredients during the first six months.",
      "Each kitchen publishes a weekly meal count and a volunteer rota rather than a story about 'beneficiaries'. Dignity is part of the design.",
    ],
    purpose: "Four neighbourhood kitchens with six months of ingredient support.",
    impactPresets: [
      { amount: 25, label: "A week of staples for one kitchen" },
      { amount: 50, label: "Serving equipment for a shared kitchen" },
      { amount: 100, label: "An induction hob contribution" },
      { amount: 250, label: "Step-free access works for one site" },
    ],
    useOfFunds: [
      { label: "Kitchen equipment", percent: 50, detail: "Hobs, ovens, safe storage and serving equipment." },
      { label: "Ingredients fund", percent: 30, detail: "Six months of staples purchased from local markets." },
      { label: "Accessibility works", percent: 12, detail: "Step-free access adjustments and clear signage." },
      { label: "Records and proof", percent: 8, detail: "Weekly meal counts and equipment registers." },
    ],
    facts: [
      { label: "Legal recipient", value: "KindLoop Associação" },
      { label: "Verification", value: "Verified 10 Nov 2026 · recheck due May 2027" },
      { label: "Country of operation", value: "Portugal" },
      { label: "Payout schedule", value: "48 hours after equipment handover" },
      { label: "Tax receipt", value: "Issued by KindLoop Associação, where eligible" },
    ],
    updates: [
      { date: "2026-12-10", title: "First kitchen serving 80 meals a day", body: "The Porto centre kitchen is open. The volunteer rota has 34 names, and the meal count is published weekly.", proof: "Weekly count · 10 Dec" },
      { date: "2026-11-28", title: "Accessibility review done", body: "Two sites need step-free adjustments before equipment is installed.", proof: "Access note · 28 Nov" },
      { date: "2026-11-14", title: "Verification complete", body: "KindLoop Associação passed entity, ownership and bank checks.", proof: "Verification event · 14 Nov" },
    ],
    donorWall: [
      { name: "Rui M.", amount: "$50", country: "Portugal", date: "2026-12-19", message: "My street needs this." },
      { name: "Anonymous giver", amount: "$100", country: "Undisclosed", date: "2026-12-16", anonymous: true },
      { name: "Chloé B.", amount: "$25", country: "France", date: "2026-12-14" },
      { name: "Sam O.", amount: "$60", country: "Ireland", date: "2026-12-09" },
    ],
    related: ["school-kits-every-village", "urban-trees-worldwide", "clinic-supplies-that-last"],
  },
  {
    slug: "mobile-clinics-colombia",
    tag: "Health",
    title: "Mobile clinics for remote valleys",
    org: "NOVA RELIEF",
    location: "Colombia",
    country: "Colombia",
    verified: "2026-12-11",
    raised: "$57,300",
    goal: "$90,000",
    raisedValue: 57300,
    goalValue: 90000,
    progress: 64,
    donors: 1289,
    days: 18,
    gradient: "from-sky-500/60 via-violet/40 to-emerald-400/40",
    emoji: "🚐",
    summary: "Two repaired mobile clinics that reach valleys without a fixed facility, with a route published a month in advance.",
    story: [
      "NOVA RELIEF runs mobile clinics along published routes so communities can plan around them. This campaign funds vehicle repair, portable examination equipment and fuel for six months.",
      "Routes and visit counts are appended to the ledger. No campaign photo is published without consent from the people in it.",
    ],
    purpose: "Two mobile clinics and six months of fuel and equipment.",
    impactPresets: [
      { amount: 25, label: "Fuel for one valley clinic stop" },
      { amount: 50, label: "A portable examination kit contribution" },
      { amount: 100, label: "Supplies for one remote clinic visit" },
      { amount: 250, label: "A day of vehicle repair and inspection" },
    ],
    useOfFunds: [
      { label: "Vehicle repair", percent: 38, detail: "Engine, brakes, suspension and safety checks for two vans." },
      { label: "Portable equipment", percent: 30, detail: "Examination kits, scales and a portable ultrasound unit." },
      { label: "Fuel and route costs", percent: 22, detail: "Six months of published routes to remote valleys." },
      { label: "Consent and records", percent: 10, detail: "Photo consent, visit counts and public route logs." },
    ],
    facts: [
      { label: "Legal recipient", value: "NOVA RELIEF Colombia SAS" },
      { label: "Verification", value: "Verified 11 Dec 2026 · recheck due Jun 2027" },
      { label: "Country of operation", value: "Colombia" },
      { label: "Payout schedule", value: "Staged: vehicle repair first, then route costs monthly" },
      { label: "Tax receipt", value: "Issued by NOVA RELIEF Colombia SAS, where eligible" },
    ],
    updates: [
      { date: "2026-12-17", title: "Route published for January", body: "Twelve valley stops are now public. Communities can request changes up to seven days before each visit.", proof: "Route log · 17 Dec" },
      { date: "2026-12-06", title: "First van back on the road", body: "Repairs passed inspection and the van completed a 180 km test route.", proof: "Inspection note · 6 Dec" },
      { date: "2026-12-02", title: "Verification complete", body: "NOVA RELIEF Colombia SAS passed entity, ownership and bank checks.", proof: "Verification event · 2 Dec" },
    ],
    donorWall: [
      { name: "Andrés C.", amount: "$100", country: "Colombia", date: "2026-12-19", message: "I know these roads." },
      { name: "Anonymous giver", amount: "$75", country: "Undisclosed", date: "2026-12-18", anonymous: true },
      { name: "Nina W.", amount: "$50", country: "Sweden", date: "2026-12-15" },
      { name: "Paul E.", amount: "$150", country: "USA", date: "2026-12-12" },
    ],
    related: ["clinic-supplies-that-last", "clean-water-close-home", "community-kitchens-porto"],
  },
];

export const campaignMap: Record<string, Campaign> = Object.fromEntries(campaigns.map((campaign) => [campaign.slug, campaign]));
