import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/site-frame";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About · Komeshpdf" }] }),
  component: About,
});

function About() {
  return (
    <InfoPage title="About Komeshpdf">
      <p>
        Komeshpdf is a set of free tools for the files Indian forms actually ask for: a PAN photo under 50 KB, a
        driving-licence picture, a passport JPEG, exam signatures, and the PDF that has to be merged or shrunk before
        the portal closes.
      </p>
      <p>
        Everything runs in your browser. There is no account, and the file you open is not uploaded. That also means a
        weak phone will feel slow on a long PDF — the work is happening on the device in front of you.
      </p>
      <p>
        Pixel sizes are taken from measurements commonly published on application notices. They change. Komeshpdf is
        not a government website, and it does not check whether a face is centred or a background is the right colour.
      </p>
    </InfoPage>
  );
}
