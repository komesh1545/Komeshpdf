import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/site-frame";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms · Komeshpdf" }] }),
  component: Terms,
});

function Terms() {
  return (
    <InfoPage title="Terms">
      <p>
        The tools are provided as they are, without a guarantee that a portal will accept the file. Photo sizes are
        guides. Confirm them with the authority that published the form.
      </p>
      <p>
        Komeshpdf is not a government website and is not affiliated with UIDAI, Protean, Sarathi, SSC, UPSC, NTA or any
        examination body.
      </p>
      <p>
        PDF compression redraws pages as pictures, so text may stop being selectable. Word conversion keeps paragraphs
        and pictures, not the original layout. Use only files you have the right to use.
      </p>
    </InfoPage>
  );
}
