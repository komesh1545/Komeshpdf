export type IconName =
  | "user"
  | "id"
  | "car"
  | "landmark"
  | "graduation"
  | "train"
  | "stamp"
  | "image"
  | "pen"
  | "scan"
  | "edit"
  | "minimize"
  | "files"
  | "scissors"
  | "rotate"
  | "hash"
  | "trash"
  | "copy"
  | "arrows"
  | "scaling"
  | "fileOut"
  | "fileIn"
  | "imageDown"
  | "book";

export type DocSpec = {
  width: number;
  height: number;
  maxKb: number;
  minKb?: number;
  fit: "cover" | "contain";
  format: "jpeg";
  role: "photo" | "signature";
};

export type PdfOp =
  | "merge"
  | "split"
  | "compress"
  | "rotate"
  | "pdf2jpg"
  | "img2pdf"
  | "watermark"
  | "numbers"
  | "delete"
  | "extract";

export type Tool = {
  id: string;
  name: string;
  blurb: string;
  note?: string;
  aliases?: string;
  category: "Documents" | "PDF" | "Images";
  kind: "image-preset" | "image-custom" | "pdf" | "editor" | "office" | "reader";
  icon: IconName;
  spec?: DocSpec;
  customMode?: "compress" | "convert" | "resize" | "studio";
  pdfOp?: PdfOp;
  officeOp?: "pdf2word" | "word2pdf";
};

const GUIDE =
  "Common upload size, not a government rule. Confirm the notice for the form you are submitting.";

function photo(
  id: string,
  name: string,
  blurb: string,
  icon: IconName,
  w: number,
  h: number,
  maxKb: number,
  minKb: number | undefined,
  aliases: string,
): Tool {
  return {
    id,
    name,
    blurb,
    note: GUIDE,
    aliases,
    category: "Documents",
    kind: "image-preset",
    icon,
    spec: { width: w, height: h, maxKb, minKb, fit: "cover", format: "jpeg", role: "photo" },
  };
}

function sign(
  id: string,
  name: string,
  blurb: string,
  w: number,
  h: number,
  maxKb: number,
  aliases: string,
): Tool {
  return {
    id,
    name,
    blurb,
    note: "Sign in dark ink on white paper. " + GUIDE,
    aliases,
    category: "Documents",
    kind: "image-preset",
    icon: "pen",
    spec: { width: w, height: h, maxKb, fit: "contain", format: "jpeg", role: "signature" },
  };
}

export const TOOLS: Tool[] = [
  {
    id: "document-studio",
    name: "Document photo studio",
    blurb:
      "Pick a PAN, driving licence, passport or exam preset — or type your own pixel size and KB limit.",
    note: "The photo is centre-cropped or fitted. The background is not removed or recoloured.",
    aliases: "compressor resize pan aadhaar passport all documents",
    category: "Documents",
    kind: "image-custom",
    icon: "scan",
    customMode: "studio",
  },
  photo("passport-photo", "Indian passport photo", "630 × 810 JPEG, usually under 250 KB.", "user", 630, 810, 250, 10, "passport seva psk"),
  photo("pan-photo", "PAN card photo", "About 2.5 × 3.5 cm, often under 50 KB.", "id", 197, 276, 50, 8, "pancard pan nsdl protean uti"),
  photo("driving-licence-photo", "Driving licence photo", "420 × 525, a size many Sarathi uploads accept.", "car", 420, 525, 50, 10, "dl driving license sarathi parivahan rto"),
  photo("aadhaar-photo", "Aadhaar-style photo", "35 × 45 mm at 300 dpi. Centres usually take this themselves.", "id", 413, 531, 100, undefined, "aadhar uidai"),
  photo("voter-id-photo", "Voter ID photo", "Portrait used on many Form 6 uploads.", "landmark", 413, 531, 50, undefined, "epic voter nvsp election card"),
  photo("ssc-photo", "SSC exam photo", "Often 3.5 × 4.5 cm and 20–50 KB.", "graduation", 413, 531, 50, 20, "ssc cgl chsl"),
  photo("upsc-photo", "UPSC photo", "Many UPSC forms ask for 350 × 350, about 20–200 KB.", "graduation", 350, 350, 200, 20, "upsc cse ias"),
  photo("ibps-photo", "IBPS exam photo", "Often 200 × 230 pixels and 20–50 KB.", "landmark", 200, 230, 50, 20, "ibps bank po clerk"),
  photo("railway-photo", "Railway exam photo", "RRB-style 3.5 × 4.5 cm portrait.", "train", 413, 531, 50, 20, "rrb rrc ntpc railway"),
  photo("tnpsc-photo", "TNPSC photo", "A 3.5 × 4.5 cm JPEG used on many TNPSC forms.", "graduation", 413, 531, 50, undefined, "tnpsc group"),
  photo("neet-photo", "NEET photo", "Typical NTA portrait, often 10–200 KB.", "graduation", 413, 531, 200, 10, "neet ug pg nta medical"),
  photo("jee-photo", "JEE photo", "Typical NTA engineering-exam portrait.", "graduation", 413, 531, 200, 10, "jee mains advanced nta"),
  photo("gate-photo", "GATE photo", "Often 3.5 × 4.5 cm. Read this year’s brochure.", "graduation", 413, 531, 200, 5, "gate iit"),
  photo("clat-photo", "CLAT photo", "Several law-entrance forms use a small JPEG.", "graduation", 200, 230, 50, 20, "clat law"),
  photo("cat-photo", "CAT photo", "A common IIM CAT portrait size.", "graduation", 413, 531, 100, undefined, "cat iim"),
  photo("nda-photo", "NDA photo", "Passport-style portrait used on many NDA forms.", "user", 413, 531, 200, undefined, "nda defence upsc"),
  photo("oci-photo", "OCI photo", "Square photo used for many OCI uploads.", "stamp", 600, 600, 200, undefined, "oci overseas citizen"),
  photo("visa-photo", "Indian visa photo", "2 × 2 inch square used by many Indian visa forms.", "stamp", 600, 600, 200, undefined, "visa"),
  photo("college-photo", "College application photo", "A common 35 × 45 mm application portrait.", "graduation", 413, 531, 100, undefined, "college university admission"),
  photo("stamp-photo", "Stamp size photo", "About 20 × 25 mm at 300 dpi.", "image", 236, 295, 50, undefined, "stamp size"),
  sign("pan-signature", "PAN card signature", "About 4.5 × 2 cm, often under 20 KB.", 354, 157, 20, "pan signature nsdl"),
  sign("driving-licence-signature", "Driving licence signature", "Wide signature strip for Sarathi-style forms.", 350, 150, 20, "dl signature sarathi"),
  sign("ssc-signature", "SSC exam signature", "Often about 4 × 2 cm and under 20 KB.", 472, 157, 20, "ssc signature"),
  sign("ibps-signature", "IBPS signature", "Often 140 × 60 pixels and 10–20 KB.", 140, 60, 20, "ibps signature"),
  sign("railway-signature", "Railway exam signature", "A small strip. Keep the whole signature inside.", 140, 60, 20, "rrb signature"),
  sign("upsc-signature", "UPSC signature", "A wide scan, often under 30 KB.", 350, 150, 30, "upsc signature"),

  {
    id: "pdf-reader",
    name: "PDF & document reader",
    blurb: "Read a PDF, Word, PowerPoint or text file right here — page by page, with zoom.",
    note: "Word and PowerPoint files show their text and pictures in reading order. Old .doc files need Save as .docx first.",
    aliases: "read open viewer docx word pptx odt txt document reader",
    category: "PDF",
    kind: "reader",
    icon: "book",
  },
  {
    id: "pdf-editor",
    name: "PDF editor",
    blurb: "Reorder, rotate, delete, duplicate and stamp pages, then download a new PDF.",
    note: "Text burned onto the PDF uses English letters. Other scripts stay intact inside the original pages.",
    aliases: "edit reorder annotate watermark",
    category: "PDF",
    kind: "editor",
    icon: "edit",
  },
  {
    id: "compress-pdf",
    name: "Compress PDF",
    blurb: "Shrink a PDF by redrawing each page as a picture.",
    note: "Text can no longer be selected. If the new file is larger, keep the original.",
    aliases: "reduce size shrink",
    category: "PDF",
    kind: "pdf",
    icon: "minimize",
    pdfOp: "compress",
  },
  {
    id: "merge-pdf",
    name: "Merge PDF",
    blurb: "Join several PDFs into one, in the order you choose.",
    category: "PDF",
    kind: "pdf",
    icon: "files",
    pdfOp: "merge",
  },
  {
    id: "split-pdf",
    name: "Split PDF",
    blurb: "Save every page as its own PDF, packed in a ZIP.",
    category: "PDF",
    kind: "pdf",
    icon: "scissors",
    pdfOp: "split",
  },
  {
    id: "pdf-to-word",
    name: "PDF to Word",
    blurb: "Copy the text of a PDF into a .docx file. Scanned pages can be inserted as pictures.",
    note: "Columns, tables and exact layout are simplified to reading order.",
    aliases: "docx word converter",
    category: "PDF",
    kind: "office",
    icon: "fileOut",
    officeOp: "pdf2word",
  },
  {
    id: "word-to-pdf",
    name: "Word to PDF",
    blurb: "Turn a .docx or plain text file into an A4 PDF.",
    note: "Paragraphs and pictures are placed on the page. Fonts, tables and headers are not copied exactly.",
    aliases: "docx to pdf",
    category: "PDF",
    kind: "office",
    icon: "fileIn",
    officeOp: "word2pdf",
  },
  {
    id: "pdf-to-jpg",
    name: "PDF to JPG",
    blurb: "Save each page as a JPG. One page downloads directly; several come as a ZIP.",
    category: "PDF",
    kind: "pdf",
    icon: "imageDown",
    pdfOp: "pdf2jpg",
  },
  {
    id: "jpg-to-pdf",
    name: "Image to PDF",
    blurb: "Place photos or scans on A4 pages, or keep their own pixel size.",
    aliases: "jpg png to pdf",
    category: "PDF",
    kind: "pdf",
    icon: "image",
    pdfOp: "img2pdf",
  },
  {
    id: "rotate-pdf",
    name: "Rotate PDF",
    blurb: "Turn every page right, left, or upside down.",
    category: "PDF",
    kind: "pdf",
    icon: "rotate",
    pdfOp: "rotate",
  },
  {
    id: "watermark-pdf",
    name: "Watermark PDF",
    blurb: "Stamp English text across every page.",
    category: "PDF",
    kind: "pdf",
    icon: "stamp",
    pdfOp: "watermark",
  },
  {
    id: "page-numbers",
    name: "Add page numbers",
    blurb: "Write a page count at the bottom of every page.",
    category: "PDF",
    kind: "pdf",
    icon: "hash",
    pdfOp: "numbers",
  },
  {
    id: "delete-pages",
    name: "Delete PDF pages",
    blurb: "Drop the pages you type, such as 2, 4-6.",
    category: "PDF",
    kind: "pdf",
    icon: "trash",
    pdfOp: "delete",
  },
  {
    id: "extract-pages",
    name: "Extract PDF pages",
    blurb: "Keep only the pages you type, such as 1-3, 5.",
    category: "PDF",
    kind: "pdf",
    icon: "copy",
    pdfOp: "extract",
  },

  {
    id: "compress-image",
    name: "Compress image",
    blurb: "Bring a JPG or WebP under a size you choose. Pixels shrink only if quality is not enough.",
    aliases: "kb jpeg photo smaller",
    category: "Images",
    kind: "image-custom",
    icon: "minimize",
    customMode: "compress",
  },
  {
    id: "convert-image",
    name: "Convert image",
    blurb: "Save a photo as JPG, PNG or WebP without changing the crop.",
    aliases: "jpg png webp",
    category: "Images",
    kind: "image-custom",
    icon: "arrows",
    customMode: "convert",
  },
  {
    id: "resize-image",
    name: "Resize image",
    blurb: "Set an exact width and height. Crop to fill, or fit the whole picture.",
    category: "Images",
    kind: "image-custom",
    icon: "scaling",
    customMode: "resize",
  },
];

export function getTool(id: string): Tool | undefined {
  return TOOLS.find((tool) => tool.id === id);
}

export function matchTools(tools: Tool[], query: string): Tool[] {
  const parts = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return tools;
  return tools.filter((tool) => {
    const spec = tool.spec
      ? `${tool.spec.width}x${tool.spec.height} ${tool.spec.width} ${tool.spec.height} ${tool.spec.maxKb} kb`
      : "";
    const hay = `${tool.name} ${tool.blurb} ${tool.note ?? ""} ${tool.aliases ?? ""} ${tool.category} ${spec}`.toLowerCase();
    return parts.every((part) => hay.includes(part));
  });
}

export const PHOTO_TOOLS = TOOLS.filter((tool) => tool.spec?.role === "photo");
export const SIGNATURE_TOOLS = TOOLS.filter((tool) => tool.spec?.role === "signature");

export function relatedTools(tool: Tool, count = 3): Tool[] {
  return TOOLS.filter((item) => item.category === tool.category && item.id !== tool.id).slice(0, count);
}
