import type { Tool } from "@/lib/catalog";

/**
 * Explanatory sections shown under every tool, generated from the catalog
 * entry so the text always matches what the tool actually does.
 */
export function ToolInfo({ tool }: { tool: Tool }) {
  const steps = howToSteps(tool);
  const limits = limitsText(tool);
  return (
    <section className="mt-12 max-w-2xl">
      <h2 className="font-display text-2xl font-semibold">About this tool</h2>
      <p className="mt-3">{tool.blurb}</p>
      {tool.note ? <p className="mt-2 text-sm text-muted">{tool.note}</p> : null}

      <h3 className="mt-8 font-display text-xl font-semibold">How to use it</h3>
      <ol className="mt-3 list-decimal space-y-2 pl-6">
        {steps.map((step) => (
          <li key={step.slice(0, 40)}>{step}</li>
        ))}
      </ol>

      <h3 className="mt-8 font-display text-xl font-semibold">Size and format</h3>
      <p className="mt-3">{limits}</p>

      <h3 className="mt-8 font-display text-xl font-semibold">Privacy</h3>
      <p className="mt-3">
        This tool runs entirely in your browser. Your file is processed on this device and is not uploaded to a
        server, so documents like PAN cards, passports and marksheets stay with you.
      </p>

      <h3 className="mt-8 font-display text-xl font-semibold">Common questions</h3>
      <div className="mt-3 grid gap-3">
        {faqs(tool).map((faq) => (
          <details key={faq.q} className="rounded-xl border border-line bg-surface px-4 py-3">
            <summary className="cursor-pointer font-semibold">{faq.q}</summary>
            <p className="mt-2 text-sm text-muted">{faq.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function howToSteps(tool: Tool): string[] {
  switch (tool.kind) {
    case "image-preset":
      return [
        tool.spec?.role === "signature"
          ? "Sign in dark ink on clean white paper and photograph it straight, in good light."
          : "Take a clear photo against a plain, light background, face straight to the camera.",
        `Choose the ${tool.spec?.role === "signature" ? "signature" : "photo"} in the tool above.`,
        "Check the preview crop — nothing important should be cut off at the edges.",
        "Download the resized JPEG and upload it on your form.",
      ];
    case "image-custom":
      return [
        "Choose your photo in the tool above.",
        tool.customMode === "studio"
          ? "Pick a preset, or type the exact pixel size and KB limit printed on your form notice."
          : "Set the size or format your form asks for.",
        "Check the preview, then download the result.",
        "Open the downloaded file once to confirm it looks clear before uploading.",
      ];
    case "editor":
      return [
        "Choose your PDF in the editor above.",
        "Reorder, rotate, delete or duplicate pages, and stamp text where needed.",
        "Download the edited PDF as a new file — your original stays unchanged.",
      ];
    case "office":
      return tool.officeOp === "pdf2word"
        ? [
            "Choose your PDF in the tool above.",
            "Download the .docx file it creates.",
            "Open it in Word and check headings and paragraphs before editing.",
          ]
        : [
            "Choose your .docx or plain text file in the tool above.",
            "Download the A4 PDF it creates.",
            "Open the PDF and check paragraphs and pictures before sending it.",
          ];
    case "reader":
      return [
        "Choose your PDF, Word .docx, PowerPoint .pptx or text file in the reader above.",
        "For a PDF, use the page buttons or type a page number, and zoom with + and −.",
        "For a document, change the text size with A− and A+, or copy the full text.",
      ];
    case "pdf":
      return [
        `Choose your ${tool.pdfOp === "img2pdf" ? "photos or scans" : "PDF"} in the tool above.`,
        "Pick the options shown for this tool, such as page order, rotation or page numbers.",
        "Download the result and open it once to check every page.",
      ];
  }
}

function limitsText(tool: Tool): string {
  if (tool.spec) {
    const kb = tool.spec.minKb
      ? `between ${tool.spec.minKb} KB and ${tool.spec.maxKb} KB`
      : `under ${tool.spec.maxKb} KB`;
    return `The output is a JPEG of ${tool.spec.width} × ${tool.spec.height} pixels, ${kb}. This is a common upload size, not a government rule — always confirm the notice for the form you are submitting, and use Document photo studio if it asks for a different size.`;
  }
  switch (tool.kind) {
    case "image-preset":
    case "image-custom":
      return "You choose the output size or format in the tool, so match the numbers printed on your form notice. Very large photos may take a few seconds on older phones.";
    case "editor":
      return "The editor works on one PDF at a time and downloads a new PDF. Text stamped onto pages uses English letters; other scripts inside the original pages stay intact.";
    case "office":
      return tool.officeOp === "pdf2word"
        ? "Text is copied into a .docx in reading order. Columns, tables and exact layout are simplified, and scanned pages can be inserted as pictures."
        : "The output is an A4 PDF. Paragraphs and pictures are placed on the page, but fonts, tables and headers are not copied exactly.";
    case "reader":
      return "PDF pages are shown exactly as they look, with page navigation and zoom. Word .docx, .odt, PowerPoint .pptx, .txt, .md, .csv and .rtf files show text (and Word pictures) in reading order; exact fonts and layout are simplified. Old .doc files should first be saved as .docx.";
    case "pdf":
      return tool.note ?? "The result downloads as a new file; your original is never changed. Very large PDFs may take a few seconds on older phones.";
  }
}

function faqs(tool: Tool): { q: string; a: string }[] {
  const common = [
    {
      q: "Is my file uploaded to a server?",
      a: "No. Everything runs in your browser and the file never leaves this device.",
    },
    {
      q: "Does it work on mobile?",
      a: "Yes. The tool works in a mobile browser — no app install needed.",
    },
  ];
  if (tool.spec) {
    return [
      {
        q: `What size will my ${tool.spec.role} be?`,
        a: `${tool.spec.width} × ${tool.spec.height} pixels, JPEG, ${
          tool.spec.minKb ? `${tool.spec.minKb}–${tool.spec.maxKb} KB` : `under ${tool.spec.maxKb} KB`
        }.`,
      },
      {
        q: "Is this size official?",
        a: "It follows sizes often printed on Indian form notices, but portals change them. Read the notice you are applying under.",
      },
      ...common,
    ];
  }
  return [
    {
      q: "Will my original file change?",
      a: "No. The tool always downloads a new file; your original stays as it was.",
    },
    ...common,
  ];
}
