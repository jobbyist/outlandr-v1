import type { Direction } from "./assessment";

export interface RoadmapTaskSeed {
  title: string;
  description: string;
  category: string;
  phase: string;
  priority: "critical" | "high" | "medium" | "low";
  cost_estimate: number;
  duration_estimate: string;
  dependencies: string[];
  ai_guidance: string;
  sort_order: number;
}

const outbound: RoadmapTaskSeed[] = [
  {
    title: "Confirm your visa pathway",
    description:
      "Shortlist the two most viable visa categories for your destination and confirm the eligibility criteria you already meet.",
    category: "Visa & Immigration",
    phase: "Discover",
    priority: "critical",
    cost_estimate: 0,
    duration_estimate: "1–2 weeks",
    dependencies: [],
    ai_guidance:
      "Start with the official immigration site for your destination rather than agency blogs — criteria change often. Write down the points or requirements you already satisfy and the gaps. Where a skills shortage list exists, check the exact occupation code, not the job title.",
    sort_order: 1,
  },
  {
    title: "Collect and certify core documents",
    description:
      "Unabridged birth certificate, marriage certificate, police clearance, passport validity and certified copies.",
    category: "Documents",
    phase: "Prepare",
    priority: "critical",
    cost_estimate: 3500,
    duration_estimate: "4–8 weeks",
    dependencies: ["Confirm your visa pathway"],
    ai_guidance:
      "DHA unabridged certificates and SAPS police clearance are the two most common delays — start both first. Most consulates only accept certifications issued in the last 3 months, so sequence certification close to submission.",
    sort_order: 2,
  },
  {
    title: "Get your qualifications evaluated",
    description:
      "Have your highest qualification assessed by the recognised authority in your destination country.",
    category: "Education & Credentials",
    phase: "Prepare",
    priority: "high",
    cost_estimate: 6500,
    duration_estimate: "4–10 weeks",
    dependencies: ["Collect and certify core documents"],
    ai_guidance:
      "Ask the assessing body which syllabus documents they need up-front; requesting transcripts from a South African institution can add several weeks. If your occupation is regulated, licensing is a separate process from the qualification assessment.",
    sort_order: 3,
  },
  {
    title: "Build a 12-month relocation budget",
    description:
      "Model visa fees, shipping, flights, landing costs and 3 months of destination living expenses.",
    category: "Finances",
    phase: "Prepare",
    priority: "high",
    cost_estimate: 0,
    duration_estimate: "1 week",
    dependencies: [],
    ai_guidance:
      "Budget in destination currency, then convert — this exposes rand exposure clearly. Include a 15% buffer for exchange-rate movement and add landing costs most people forget: deposits, transport, and insurance before your first salary lands.",
    sort_order: 4,
  },
  {
    title: "Understand your tax residency position",
    description:
      "Establish whether you intend to cease South African tax residency and what SARS requires.",
    category: "Tax",
    phase: "Prepare",
    priority: "high",
    cost_estimate: 12500,
    duration_estimate: "4–8 weeks",
    dependencies: ["Build a 12-month relocation budget"],
    ai_guidance:
      "Educational guidance only — ceasing tax residency triggers a deemed capital gains event, so this is a registered tax practitioner's call, not a DIY task. Gather proof of your new permanent home, employment and family ties before you apply.",
    sort_order: 5,
  },
  {
    title: "Plan your cross-border banking and transfers",
    description:
      "Open a destination account where possible and compare transfer providers against your bank.",
    category: "Finances",
    phase: "Prepare",
    priority: "medium",
    cost_estimate: 0,
    duration_estimate: "2–3 weeks",
    dependencies: ["Understand your tax residency position"],
    ai_guidance:
      "Compare the total cost (spread plus fee), not the advertised rate. Keep a South African account open for at least 12 months for residual payments, and confirm your SARS tax compliance status before moving larger amounts.",
    sort_order: 6,
  },
  {
    title: "Secure employment or a sponsor",
    description: "Localise your CV, apply into the destination market and confirm sponsorship terms.",
    category: "Employment",
    phase: "Execute",
    priority: "high",
    cost_estimate: 4800,
    duration_estimate: "6–16 weeks",
    dependencies: ["Get your qualifications evaluated"],
    ai_guidance:
      "Rewrite your CV to destination conventions (length, referees, no ID number or photo in most markets). Ask any prospective employer early whether they are an approved sponsor — many are not, and it silently blocks the visa.",
    sort_order: 7,
  },
  {
    title: "Submit your visa application",
    description: "Lodge the application with complete supporting documents and pay the state fees.",
    category: "Visa & Immigration",
    phase: "Execute",
    priority: "critical",
    cost_estimate: 18000,
    duration_estimate: "6–20 weeks processing",
    dependencies: ["Collect and certify core documents", "Secure employment or a sponsor"],
    ai_guidance:
      "Incomplete applications are the top rejection reason. Build one indexed folder mirroring the official checklist and keep a copy of everything submitted; biometrics and medicals usually expire, so book them once your file is otherwise complete.",
    sort_order: 8,
  },
  {
    title: "Arrange shipping and landing accommodation",
    description:
      "Decide what ships, what sells and where you will live for your first 4–8 weeks abroad.",
    category: "Relocation & Shipping",
    phase: "Execute",
    priority: "medium",
    cost_estimate: 45000,
    duration_estimate: "6–10 weeks transit",
    dependencies: ["Submit your visa application"],
    ai_guidance:
      "Get three quotes and compare door-to-door, not port-to-port. Book short-term furnished accommodation first — most landlords require local payslips or credit history that you will not have on arrival.",
    sort_order: 9,
  },
  {
    title: "Complete your arrival checklist",
    description:
      "Tax number, local bank account, health cover, driver's licence conversion and school registration.",
    category: "Settling In",
    phase: "Arrive",
    priority: "medium",
    cost_estimate: 8000,
    duration_estimate: "2–6 weeks",
    dependencies: ["Arrange shipping and landing accommodation"],
    ai_guidance:
      "Sequence matters on arrival: local tax number first, then bank account, then phone contract and credit history. Check whether your South African licence can be converted before it lapses — many countries only allow it in the first 6–12 months.",
    sort_order: 10,
  },
];

const inbound: RoadmapTaskSeed[] = [
  {
    title: "Confirm your South African visa category",
    description:
      "Match your purpose of stay to the correct DHA visa category and its exact requirements.",
    category: "Visa & Immigration",
    phase: "Discover",
    priority: "critical",
    cost_estimate: 0,
    duration_estimate: "1–2 weeks",
    dependencies: [],
    ai_guidance:
      "Work with the DHA requirement list for your specific category — critical skills, general work, business, study, retired person and spousal visas have materially different documents and lead times. Applications must generally be lodged from your country of residence.",
    sort_order: 1,
  },
  {
    title: "Gather and legalise your documents",
    description:
      "Police clearance, birth and marriage certificates, apostille or legalisation and translations.",
    category: "Documents",
    phase: "Prepare",
    priority: "critical",
    cost_estimate: 4200,
    duration_estimate: "4–10 weeks",
    dependencies: ["Confirm your South African visa category"],
    ai_guidance:
      "South Africa requires police clearance from every country you lived in for 12+ months since age 18. Documents not in English need sworn translation, and apostille or embassy legalisation is usually mandatory — start it first.",
    sort_order: 2,
  },
  {
    title: "Get SAQA evaluation of your qualifications",
    description:
      "Submit your highest qualification to SAQA for a certificate of evaluation.",
    category: "Education & Credentials",
    phase: "Prepare",
    priority: "high",
    cost_estimate: 1500,
    duration_estimate: "4–6 weeks",
    dependencies: ["Gather and legalise your documents"],
    ai_guidance:
      "SAQA evaluation is mandatory for critical skills and most work visas. If your profession is regulated (health, engineering, law), the professional body registration is a separate requirement — run both in parallel.",
    sort_order: 3,
  },
  {
    title: "Secure employment or confirm your business case",
    description:
      "Obtain a signed offer with the required undertakings, or prepare your business plan and investment proof.",
    category: "Employment",
    phase: "Execute",
    priority: "high",
    cost_estimate: 0,
    duration_estimate: "4–12 weeks",
    dependencies: ["Get SAQA evaluation of your qualifications"],
    ai_guidance:
      "General work visas require the employer to prove they could not fill the role locally, plus a Department of Employment and Labour certificate. Critical skills visas do not — check whether your occupation is on the current critical skills list first.",
    sort_order: 4,
  },
  {
    title: "Arrange medical and radiological reports",
    description: "Complete the DHA medical and chest radiological report forms.",
    category: "Documents",
    phase: "Execute",
    priority: "medium",
    cost_estimate: 2500,
    duration_estimate: "1–2 weeks",
    dependencies: ["Gather and legalise your documents"],
    ai_guidance:
      "Both reports have a short validity window, so book them once the rest of the file is ready. Use the official DHA forms — a general practitioner's letter is not accepted.",
    sort_order: 5,
  },
  {
    title: "Submit your visa application",
    description: "Lodge at VFS Global in your country of residence with the full document set.",
    category: "Visa & Immigration",
    phase: "Execute",
    priority: "critical",
    cost_estimate: 6500,
    duration_estimate: "8–20 weeks processing",
    dependencies: [
      "Arrange medical and radiological reports",
      "Secure employment or confirm your business case",
    ],
    ai_guidance:
      "Book the VFS appointment as soon as your documents are certified — appointment availability, not processing time, is often the bottleneck. Take an indexed copy of every page you submit.",
    sort_order: 6,
  },
  {
    title: "Plan your landing budget and transfers",
    description:
      "Budget deposits, first-month costs and set up a way to move funds into South Africa.",
    category: "Finances",
    phase: "Prepare",
    priority: "medium",
    cost_estimate: 0,
    duration_estimate: "1–2 weeks",
    dependencies: [],
    ai_guidance:
      "Non-residents can open a non-resident bank account with a valid visa and proof of address. Keep records of all funds introduced into South Africa — it makes future repatriation of capital far simpler.",
    sort_order: 7,
  },
  {
    title: "Arrange housing and healthcare",
    description: "Book landing accommodation and select a medical scheme or international cover.",
    category: "Housing & Health",
    phase: "Arrive",
    priority: "medium",
    cost_estimate: 16000,
    duration_estimate: "2–4 weeks",
    dependencies: ["Plan your landing budget and transfers"],
    ai_guidance:
      "Most South African landlords require a local bank account, proof of income and a deposit of 1–2 months. Private medical cover is effectively necessary; check waiting periods for pre-existing conditions before you sign.",
    sort_order: 8,
  },
  {
    title: "Complete your arrival registrations",
    description:
      "SARS tax number, bank account, driver's licence conversion, school placement and utilities.",
    category: "Settling In",
    phase: "Arrive",
    priority: "medium",
    cost_estimate: 5000,
    duration_estimate: "2–6 weeks",
    dependencies: ["Arrange housing and healthcare"],
    ai_guidance:
      "Register for a SARS tax number early — payroll, banking and credit all depend on it. Foreign licences are valid while accompanied by a certified translation, but conversion to a South African licence is required for longer stays.",
    sort_order: 9,
  },
];

export function roadmapTemplate(direction: Direction | null): RoadmapTaskSeed[] {
  return direction === "inbound" ? inbound : outbound;
}
