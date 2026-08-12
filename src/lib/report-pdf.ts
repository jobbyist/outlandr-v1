import { jsPDF } from "jspdf";
import { formatZar } from "./plans";

export interface ReportTask {
  title: string;
  category: string;
  phase: string;
  status: string;
  priority: string;
  cost_estimate: number;
  duration_estimate: string | null;
  dependencies: string[];
  ai_guidance: string | null;
}

export interface ReportInput {
  fullName: string | null;
  email: string | null;
  plan: string;
  direction: "outbound" | "inbound" | null;
  scores: {
    overall: number;
    visa: number;
    financial: number;
    tax: number | null;
    employment: number;
    documents: number;
  };
  answers: Record<string, string>;
  tasks: ReportTask[];
}

const MARGIN = 48;
const LINE = 15;

function statusLabel(status: string) {
  return (
    { not_started: "Not started", in_progress: "In progress", blocked: "Blocked", done: "Complete" }[
      status
    ] ?? status
  );
}

export function buildReportPdf(input: ReportInput): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  let y = MARGIN;

  function ensure(space = LINE) {
    if (y + space > height - MARGIN) {
      doc.addPage();
      y = MARGIN;
    }
  }

  function heading(text: string) {
    ensure(38);
    y += 10;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(20, 30, 55);
    doc.text(text, MARGIN, y);
    y += 8;
    doc.setDrawColor(210, 218, 232);
    doc.line(MARGIN, y, width - MARGIN, y);
    y += 14;
  }

  function body(text: string, opts?: { bold?: boolean; size?: number; grey?: boolean }) {
    doc.setFont("helvetica", opts?.bold ? "bold" : "normal");
    doc.setFontSize(opts?.size ?? 10);
    doc.setTextColor(opts?.grey ? 110 : 40, opts?.grey ? 118 : 48, opts?.grey ? 132 : 62);
    const lines = doc.splitTextToSize(text, width - MARGIN * 2) as string[];
    for (const line of lines) {
      ensure();
      doc.text(line, MARGIN, y);
      y += LINE;
    }
  }

  function keyValue(label: string, value: string) {
    ensure();
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(110, 118, 132);
    doc.text(label, MARGIN, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 40, 60);
    doc.text(value, MARGIN + 200, y);
    y += LINE;
  }

  // Cover
  doc.setFillColor(14, 22, 44);
  doc.rect(0, 0, width, 150, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(255, 255, 255);
  doc.text("Outlandr Relocation Report", MARGIN, 72);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(196, 208, 230);
  doc.text("AI-assisted, human-reviewed assessment summary", MARGIN, 96);
  doc.text(
    `Prepared for ${input.fullName ?? input.email ?? "you"} · ${new Date().toLocaleDateString("en-ZA")}`,
    MARGIN,
    118,
  );
  y = 186;

  heading("1. Overview");
  keyValue("Plan", input.plan.charAt(0).toUpperCase() + input.plan.slice(1));
  keyValue(
    "Relocation direction",
    input.direction === "inbound"
      ? "Moving to South Africa"
      : input.direction === "outbound"
        ? "Leaving South Africa"
        : "Not specified",
  );
  keyValue("Overall readiness", `${input.scores.overall}/100`);
  y += 6;
  body(
    "This report summarises your readiness scores, your relocation roadmap, an indicative financial overview, tax awareness notes, recommendations and immediate next steps. It is guidance, not legal, tax or financial advice.",
    { grey: true },
  );

  heading("2. Readiness scores");
  const scoreRows: [string, string][] = [
    ["Overall readiness", `${input.scores.overall}/100`],
    ["Visa eligibility", `${input.scores.visa}%`],
    ["Financial readiness", `${input.scores.financial}%`],
    ["Employment readiness", `${input.scores.employment}%`],
    ["Document readiness", `${input.scores.documents}%`],
    ...(input.scores.tax !== null
      ? ([["Tax preparedness", `${input.scores.tax}%`]] as [string, string][])
      : []),
  ];
  for (const [label, value] of scoreRows) keyValue(label, value);

  heading("3. Your assessment answers");
  const entries = Object.entries(input.answers);
  if (entries.length === 0) body("No assessment answers recorded yet.", { grey: true });
  for (const [key, value] of entries) {
    keyValue(key.charAt(0).toUpperCase() + key.slice(1), value);
  }

  heading("4. Relocation roadmap");
  if (input.tasks.length === 0) body("Your roadmap has not been generated yet.", { grey: true });
  input.tasks.forEach((task, index) => {
    ensure(60);
    body(`${index + 1}. ${task.title}`, { bold: true, size: 11 });
    body(
      `${task.phase} · ${task.category} · ${task.priority} priority · ${statusLabel(task.status)}`,
      { grey: true },
    );
    body(
      `Cost estimate: ${task.cost_estimate > 0 ? formatZar(task.cost_estimate) : "No direct cost"} · Duration: ${task.duration_estimate ?? "Varies"}`,
      { grey: true },
    );
    if (task.dependencies.length > 0) {
      body(`Depends on: ${task.dependencies.join("; ")}`, { grey: true });
    }
    if (task.ai_guidance) body(`Guidance: ${task.ai_guidance}`);
    y += 6;
  });

  heading("5. Financial overview");
  const totalCost = input.tasks.reduce((sum, t) => sum + (t.cost_estimate ?? 0), 0);
  const outstanding = input.tasks
    .filter((t) => t.status !== "done")
    .reduce((sum, t) => sum + (t.cost_estimate ?? 0), 0);
  keyValue("Indicative total roadmap cost", formatZar(totalCost));
  keyValue("Still outstanding", formatZar(outstanding));
  keyValue("Already covered", formatZar(totalCost - outstanding));
  y += 6;
  body(
    "These are indicative planning figures based on typical South African market pricing at the time of your assessment. Add a 15% buffer for exchange-rate movement and provider variation, and confirm quotes directly with providers before committing.",
    { grey: true },
  );

  heading("6. Tax awareness");
  body(
    input.direction === "inbound"
      ? "Becoming South African tax resident brings worldwide income into scope once you meet the ordinarily resident or physical presence test. Register for a SARS tax number early, keep records of funds introduced into the country, and check whether a double-taxation agreement applies to your home country."
      : "Leaving South Africa does not automatically end your South African tax residency. Ceasing residency is a formal SARS process and triggers a deemed disposal of certain worldwide assets for capital gains purposes. Retirement funds, property and share portfolios each behave differently.",
  );
  body(
    "Outlandr provides tax awareness and education only. Engage a registered tax practitioner before submitting anything to SARS or acting on the notes above.",
    { grey: true },
  );

  heading("7. Recommendations");
  const recommendations = [
    input.scores.visa < 70
      ? "Strengthen your visa position first: confirm the exact category, occupation code and evidence gaps before spending on any other workstream."
      : "Your visa position is strong — lock in the application timeline and keep certifications current so nothing expires before submission.",
    input.scores.financial < 70
      ? "Build a dedicated relocation fund covering visa fees, shipping, flights and three months of destination living costs before committing to dates."
      : "Your funding position looks healthy — focus on transfer cost efficiency and holding funds in the right currency at the right time.",
    input.scores.documents < 70
      ? "Start the slowest documents now (police clearance, unabridged certificates, qualification evaluation) — they routinely take 6–10 weeks."
      : "Keep your document pack indexed against the official checklist and re-certify close to submission.",
    input.direction === "outbound"
      ? "Book a tax practitioner consultation on residency before you emigrate financially — the sequencing affects your capital gains outcome."
      : "Confirm which SARS registrations and medical scheme waiting periods apply to your visa category before arrival.",
  ];
  recommendations.forEach((rec, i) => body(`${i + 1}. ${rec}`));

  heading("8. Next steps");
  const next = input.tasks
    .filter((t) => t.status !== "done")
    .sort((a, b) => {
      const rank = { critical: 0, high: 1, medium: 2, low: 3 } as Record<string, number>;
      return (rank[a.priority] ?? 4) - (rank[b.priority] ?? 4);
    })
    .slice(0, 5);
  if (next.length === 0) body("Every roadmap task is complete — well done.", { grey: true });
  next.forEach((task, i) => {
    body(
      `${i + 1}. ${task.title} — ${task.priority} priority, ${task.duration_estimate ?? "variable"} to complete.`,
    );
  });

  y += 10;
  body(
    "Outlandr is an information and planning platform. Nothing in this report constitutes legal, immigration, tax or financial advice. Always confirm requirements with the relevant authority or a licensed professional.",
    { grey: true, size: 9 },
  );

  return doc;
}

export function downloadReportPdf(input: ReportInput) {
  const doc = buildReportPdf(input);
  doc.save(`outlandr-relocation-report-${new Date().toISOString().slice(0, 10)}.pdf`);
}
