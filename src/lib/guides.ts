export type Guide = {
  slug: string;
  title: string;
  description: string;
  toolId: string;
  toolLabel: string;
  intro: string[];
  steps: string[];
  tips: string[];
  faqs: { q: string; a: string }[];
};

export const GUIDES: Guide[] = [
  {
    slug: "compress-pdf-without-losing-readability",
    title: "How to compress a PDF without losing readability",
    description:
      "Shrink a large PDF for an online form upload while keeping the pages clear enough to read, using the free Komeshpdf Compress PDF tool.",
    toolId: "compress-pdf",
    toolLabel: "Open Compress PDF",
    intro: [
      "Many Indian application portals reject a PDF simply because the file is too big. A scanned certificate or marksheet can easily be several MB, while the form may accept only a few hundred KB. Compressing the PDF makes it smaller, but pushing compression too far can make small text blurry and unreadable.",
      "Komeshpdf compresses in your browser by redrawing each page as a picture. Your file is not uploaded to a server, so marksheets and ID documents stay on your phone or computer.",
    ],
    steps: [
      "Open the Compress PDF tool and choose your PDF file.",
      "Pick a quality level. Start with a middle setting instead of the strongest compression.",
      "Download the compressed copy and open it. Zoom in on the smallest text and any stamp or signature.",
      "If the text is still sharp and the size is under the portal limit, upload that copy. If it looks blurry, compress again with a gentler setting.",
      "If the new file is larger than the original, keep and upload the original instead.",
    ],
    tips: [
      "One trade-off to know: after compression, text can no longer be selected or copied, because each page becomes a picture. Keep your original PDF safe.",
      "Scanned pages with lots of background noise compress poorly. A clean, straight scan taken in good light gives a smaller and clearer result.",
      "Always check the exact size limit printed on your form notice before compressing more than needed.",
    ],
    faqs: [
      {
        q: "Will compression change the number of pages?",
        a: "No. Every page stays in the same order; only the file size changes.",
      },
      {
        q: "Is my PDF uploaded anywhere?",
        a: "No. The tool runs in your browser and the file never leaves your device.",
      },
      {
        q: "The compressed file is bigger than the original. What now?",
        a: "That can happen with already-small PDFs. Just use the original file.",
      },
    ],
  },
  {
    slug: "resize-pan-card-photo",
    title: "How to resize a PAN card photo",
    description:
      "Prepare a PAN card application photo at about 197 × 276 pixels and under 50 KB, the size many PAN uploads ask for.",
    toolId: "pan-photo",
    toolLabel: "Open PAN card photo",
    intro: [
      "PAN card applications are often rejected for a simple reason: the photograph is the wrong size. Many PAN uploads ask for a photo of about 2.5 × 3.5 cm, which works out to roughly 197 × 276 pixels, with a file size under 50 KB.",
      "Instead of guessing with a gallery editor, use the PAN card photo preset on Komeshpdf. It crops and compresses your photo to that size in your browser, without uploading it anywhere.",
    ],
    steps: [
      "Take a clear photo against a plain, light wall. Face the camera, keep your head and shoulders in frame, and avoid shadows on your face.",
      "Open the PAN card photo tool and choose the photo.",
      "Check the preview. Your face should be centred and not cut off at the top or sides.",
      "Download the resized JPEG. It will be 197 × 276 pixels and under 50 KB.",
      "Upload it on the PAN form, and re-check the size printed on the form in case the portal has changed its rule.",
    ],
    tips: [
      "Do not wear a cap or dark glasses. If you normally wear spectacles, make sure there is no glare hiding your eyes.",
      "The tool does not remove or whiten the background, so a plain wall behind you matters.",
      "If the form asks for a different size, use Document photo studio and type the exact pixels and KB limit from the notice.",
    ],
    faqs: [
      {
        q: "Is 197 × 276 pixels an official rule?",
        a: "It is a common upload size, not a government rule. Always confirm the notice for the form you are submitting.",
      },
      {
        q: "Can I use a selfie?",
        a: "Yes, if it is clear, front-facing and taken against a plain background. A photo taken by someone else usually looks straighter.",
      },
      {
        q: "Does Komeshpdf store my photo?",
        a: "No. Resizing happens in your browser and the photo stays on your device.",
      },
    ],
  },
  {
    slug: "merge-pdf-on-mobile",
    title: "How to merge PDF files on mobile",
    description:
      "Join several PDFs into one file in the right order, directly on your phone, without installing an app.",
    toolId: "merge-pdf",
    toolLabel: "Open Merge PDF",
    intro: [
      "Application forms often want one single PDF, but your documents sit in separate files — a marksheet here, a certificate there, an ID proof somewhere else. Merging joins them into one PDF in the order you choose.",
      "You do not need to install an app or upload your documents to a random website. The Komeshpdf Merge PDF tool works in your mobile browser and keeps every file on your phone.",
    ],
    steps: [
      "Open the Merge PDF tool on your phone.",
      "Add your PDF files one by one, in the order the form expects — for example ID proof first, then certificates.",
      "Check the list and reorder if needed, so page 1 of the final file is the document that should come first.",
      "Tap merge and download the combined PDF.",
      "Open the downloaded file and scroll through it once to confirm no page is missing or upside down.",
    ],
    tips: [
      "Rename files before merging if you have many similar names; it makes the order easier to check.",
      "If the merged file is too big for the portal, run it through Compress PDF afterwards.",
      "A page that is rotated sideways should be fixed first with Rotate PDF, then merged.",
    ],
    faqs: [
      {
        q: "How many PDFs can I merge?",
        a: "As many as your phone can comfortably handle. Very large files may be slow, so merge in smaller batches if needed.",
      },
      {
        q: "Are my documents uploaded to a server?",
        a: "No. Merging happens in your browser; files never leave your device.",
      },
      {
        q: "Can I merge photos too?",
        a: "First turn photos into a PDF with Image to PDF, then merge that PDF with the rest.",
      },
    ],
  },
  {
    slug: "word-to-pdf-guide",
    title: "How to convert Word to PDF",
    description:
      "Turn a .docx or plain text file into a clean A4 PDF that opens the same way on every phone and computer.",
    toolId: "word-to-pdf",
    toolLabel: "Open Word to PDF",
    intro: [
      "A Word file can look different on every device — fonts change, lines move, and tables break. A PDF fixes the layout, which is why colleges, offices and application portals usually ask for PDF.",
      "The Komeshpdf Word to PDF tool turns a .docx or plain text file into an A4 PDF in your browser. Nothing is uploaded, so resumes and assignments stay private.",
    ],
    steps: [
      "Finish your document in Word and save it as .docx.",
      "Open the Word to PDF tool and choose the file.",
      "Download the PDF and open it to check headings, paragraphs and pictures.",
      "If a table or header looks different from the original, simplify that part in Word and convert again.",
      "Send or upload the PDF. Keep the .docx as your editable copy.",
    ],
    tips: [
      "Paragraphs and pictures are placed on the page, but fonts, tables and headers are not copied exactly. Simple formatting converts best.",
      "Use common fonts and avoid text boxes floating over the page; they are the first things to shift.",
      "Need the reverse? PDF to Word copies the text of a PDF back into a .docx you can edit.",
    ],
    faqs: [
      {
        q: "Which files can I convert?",
        a: "A .docx Word file or a plain text file. Older .doc files should first be saved as .docx in Word.",
      },
      {
        q: "Will my document be uploaded?",
        a: "No. Conversion runs in your browser and the file stays on your device.",
      },
      {
        q: "Why does my table look different?",
        a: "Complex tables are simplified during conversion. A plain table with clear borders converts more reliably.",
      },
    ],
  },
  {
    slug: "exam-application-photo",
    title: "How to prepare an exam application photograph",
    description:
      "A simple checklist for SSC, TNPSC, NEET, JEE and other exam photos: background, dress, size and KB limit.",
    toolId: "document-studio",
    toolLabel: "Open Document photo studio",
    intro: [
      "Every exam season, thousands of applications get stuck at the photo upload step. The photo is too big, the background is busy, or the face is too small in the frame. Most of these problems are easy to avoid with a two-minute checklist.",
      "Komeshpdf has presets for SSC, UPSC, IBPS, railway, TNPSC, NEET, JEE, GATE, CLAT, CAT and NDA photos, plus a studio where you can type any size your notice prints.",
    ],
    steps: [
      "Read your exam notice first. Note the photo size in pixels or centimetres and the KB range, for example 20–50 KB.",
      "Stand against a plain light wall in daylight. Keep your face straight, eyes open, and head and shoulders visible.",
      "Open your exam's preset on Komeshpdf, or Document photo studio if your exam is not listed.",
      "Choose the photo, check the preview crop, and download the resized JPEG.",
      "Upload it on the exam portal well before the last day, so a rejection still leaves time to fix it.",
    ],
    tips: [
      "Use a recent photo. Some exams ask that it be taken within the last few months and that your name and date appear on it — follow your notice exactly.",
      "Avoid a white shirt against a white wall; your shoulders can disappear into the background.",
      "Keep the downloaded file name simple, with no spaces or special characters, if the portal is strict.",
    ],
    faqs: [
      {
        q: "My exam is not in the list. What should I do?",
        a: "Use Document photo studio and type the pixel size and KB limit printed on your notice.",
      },
      {
        q: "Can the tool change my background to white?",
        a: "No. It crops, fits and compresses only. Photograph yourself against a plain wall.",
      },
      {
        q: "Are the preset sizes official?",
        a: "They follow sizes often printed on Indian form notices, but portals change them. Your notice is the final word.",
      },
    ],
  },
  {
    slug: "tnpsc-photo-size",
    title: "TNPSC photo size: how to resize your photo",
    description:
      "Resize a photo for TNPSC applications to 413 × 531 pixels and under 50 KB, the size used on many TNPSC forms.",
    toolId: "tnpsc-photo",
    toolLabel: "Open TNPSC photo",
    intro: [
      "TNPSC applications ask for a passport-style photograph, commonly 3.5 × 4.5 cm. On screen that is about 413 × 531 pixels, and many TNPSC uploads keep the file under 50 KB. A normal phone photo is far bigger than that, so it must be resized before upload.",
      "The Komeshpdf TNPSC photo preset does the crop and compression for you, in your browser, so your photo is never uploaded to a server.",
    ],
    steps: [
      "Take a clear photo against a plain light background, face straight to the camera.",
      "Open the TNPSC photo tool and choose your photo.",
      "Check the preview: face centred, head not cut, shoulders visible.",
      "Download the JPEG — 413 × 531 pixels, under 50 KB.",
      "Upload it on the TNPSC portal, after confirming the size in your current notification.",
    ],
    tips: [
      "TNPSC notifications sometimes ask for the candidate's name and the date of the photo to be printed on it. If yours does, prepare that version first, then resize.",
      "Do not stretch an old small photo bigger; it will look blurry. Take a fresh photo instead.",
      "If the portal rejects the file, read its message carefully — often it is the KB limit, not the pixels.",
    ],
    faqs: [
      {
        q: "What size is the TNPSC photo preset?",
        a: "413 × 531 pixels, JPEG, under 50 KB — a size used on many TNPSC forms.",
      },
      {
        q: "Is this an official TNPSC rule?",
        a: "It is a common upload size, not a government rule. Confirm the notification for the post you are applying to.",
      },
      {
        q: "Can I also resize my signature?",
        a: "Yes. Komeshpdf has signature presets, and Document photo studio accepts any custom size.",
      },
    ],
  },
  {
    slug: "passport-photo-size-india",
    title: "Indian passport photo size and how to resize",
    description:
      "Indian passport uploads commonly use a 630 × 810 pixel JPEG under 250 KB. Here is how to prepare one at home.",
    toolId: "passport-photo",
    toolLabel: "Open Indian passport photo",
    intro: [
      "For an Indian passport application, the photograph is one of the most checked parts of the form. Online uploads commonly use a 630 × 810 pixel JPEG, usually under 250 KB, with your face large and clear in the frame.",
      "You can prepare that photo at home. The Komeshpdf Indian passport photo preset crops and compresses to 630 × 810 in your browser — your photo never leaves your device.",
    ],
    steps: [
      "Stand against a plain white or light background in even daylight. No shadows behind your head.",
      "Face the camera directly, keep a neutral expression, and make sure both ears and the full head are visible.",
      "Open the Indian passport photo tool and choose the photo.",
      "Check the preview crop and download the 630 × 810 JPEG.",
      "Upload it on the passport portal, and follow any instruction shown there if it asks for something different.",
    ],
    tips: [
      "Remove caps and dark glasses. Spectacles are usually fine if there is no glare over your eyes.",
      "Do not use a heavily filtered or beauty-mode photo; it should look like you on the day of your appointment.",
      "If you are applying at a Passport Seva Kendra, they may take the photo there — check your appointment instructions.",
    ],
    faqs: [
      {
        q: "What size does the preset produce?",
        a: "630 × 810 pixels, JPEG, under 250 KB.",
      },
      {
        q: "Can the tool whiten my background?",
        a: "No. It crops and compresses only, so start with a plain light wall behind you.",
      },
      {
        q: "Is my photo stored anywhere?",
        a: "No. Everything runs in your browser on your own device.",
      },
    ],
  },
  {
    slug: "pdf-to-jpg-guide",
    title: "How to convert PDF to JPG",
    description:
      "Save each page of a PDF as a JPG image for forms that accept images instead of PDF files.",
    toolId: "pdf-to-jpg",
    toolLabel: "Open PDF to JPG",
    intro: [
      "Some portals accept only JPG images, even when your document is a PDF — a scanned certificate, a hall ticket, or a signed page. Converting PDF to JPG turns every page into its own image that those forms will accept.",
      "The Komeshpdf PDF to JPG tool does this in your browser. One page downloads directly as a JPG; several pages come together in a ZIP file.",
    ],
    steps: [
      "Open the PDF to JPG tool and choose your PDF.",
      "Wait for the pages to be converted on your device.",
      "Download the JPG, or the ZIP if the PDF has several pages, and unzip it if needed.",
      "Open each image and check the text is sharp enough to read.",
      "If an image is too big for the form, shrink it with Compress image to the KB limit required.",
    ],
    tips: [
      "Only need one page? Use Extract PDF pages first, then convert just that page.",
      "JPG images of text can look soft if the original PDF was a low-quality scan. Start from the clearest copy you have.",
      "Keep the original PDF; the JPG is for upload, the PDF is your master copy.",
    ],
    faqs: [
      {
        q: "What do I get for a multi-page PDF?",
        a: "A ZIP file containing one JPG per page, in order.",
      },
      {
        q: "Is the PDF uploaded to a server?",
        a: "No. Conversion happens in your browser and files stay on your device.",
      },
      {
        q: "The JPG is too large in KB. What can I do?",
        a: "Run it through Compress image and choose the size limit your form asks for.",
      },
    ],
  },
  {
    slug: "ssc-signature-resize",
    title: "How to resize your signature for SSC",
    description:
      "Prepare an SSC exam signature at about 472 × 157 pixels and under 20 KB, signed in dark ink on white paper.",
    toolId: "ssc-signature",
    toolLabel: "Open SSC exam signature",
    intro: [
      "SSC applications ask for a scanned signature, commonly about 4 × 2 cm and under 20 KB. That is a very small file, so a normal phone photo of your signature will almost always be too big and the wrong shape.",
      "The Komeshpdf SSC exam signature preset crops your signature to about 472 × 157 pixels and compresses it under 20 KB, entirely in your browser.",
    ],
    steps: [
      "Sign with a dark pen on clean white paper, in the same style you will use on exam day.",
      "Take a straight, well-lit photo of the signature, filling most of the frame.",
      "Open the SSC exam signature tool and choose the photo.",
      "Check the preview: the whole signature should be inside the strip, not touching the edges.",
      "Download the JPEG and upload it, after confirming the size in your SSC notice.",
    ],
    tips: [
      "Sign a few times on the paper and photograph the clearest one.",
      "Avoid lined notebook paper; the lines show up in the scan and can confuse the portal.",
      "Do not sign in capital letters if your notice says not to — read that instruction carefully.",
    ],
    faqs: [
      {
        q: "What size does the preset produce?",
        a: "About 472 × 157 pixels, JPEG, under 20 KB.",
      },
      {
        q: "Is that the official SSC size?",
        a: "It is a commonly used size, not a guarantee. Your SSC notice is the final word.",
      },
      {
        q: "Is my signature uploaded anywhere?",
        a: "No. It is processed in your browser and stays on your device.",
      },
    ],
  },
  {
    slug: "reduce-photo-kb",
    title: "How to reduce a photo's KB size",
    description:
      "Bring a JPG photo under 20 KB, 50 KB or any limit your form asks for, without making it look blurry.",
    toolId: "compress-image",
    toolLabel: "Open Compress image",
    intro: [
      "“File size too large” is the most common upload error on Indian form portals. Your photo may be 3 MB while the form accepts only 50 KB. Reducing the KB size means compressing the image — lowering quality a little and, only if needed, shrinking the pixels.",
      "The Komeshpdf Compress image tool lets you choose the target size. It works in your browser, so ID photos and signatures are never uploaded.",
    ],
    steps: [
      "Note the exact KB limit on your form, for example under 50 KB or between 20 and 50 KB.",
      "Open Compress image and choose your photo.",
      "Set the target size slightly below the limit, such as 45 KB for a 50 KB limit.",
      "Download the result and open it. Check your face and any text are still clear.",
      "If the form also fixes pixel dimensions, use the matching preset or Document photo studio instead, so both rules are met together.",
    ],
    tips: [
      "Compressing the same file again and again loses quality each time. Always start from the original photo.",
      "Some forms also have a minimum KB size. If your file becomes too small, compress less or use a preset with a minimum.",
      "A busy background makes files bigger. A plain wall behind you compresses much better.",
    ],
    faqs: [
      {
        q: "Will my photo become blurry?",
        a: "Pixels shrink only if quality reduction is not enough. For typical form limits, the result stays clear.",
      },
      {
        q: "Which formats work?",
        a: "JPG and WebP photos. Use Convert image first if your file is a PNG.",
      },
      {
        q: "Is the photo uploaded to a server?",
        a: "No. Compression runs in your browser and the photo stays on your device.",
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}
