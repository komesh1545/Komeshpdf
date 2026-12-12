import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/site-frame";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact · Komeshpdf" }] }),
  component: Contact,
});

function Contact() {
  return (
    <InfoPage title="Contact">
      <p>
        Komeshpdf does not keep an inbox or an account. If a form rejected a file, compare the pixel size and KB limit
        on that form with the preset, then run it again from Document photo studio with the numbers the notice prints.
      </p>
      <p>For a government application, the helpdesk named on the official notice is the right place to ask.</p>
    </InfoPage>
  );
}
