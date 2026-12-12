import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/site-frame";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy · Komeshpdf" }] }),
  component: Privacy,
});

function Privacy() {
  return (
    <InfoPage title="Privacy">
      <p>
        Files you open in a tool are processed in your browser. They are not uploaded to Komeshpdf, and they are not
        stored in an account — there are no accounts.
      </p>
      <p>
        The page itself is a normal website request. The host can see that a browser asked for the page, the way any
        host can. It does not receive the contents of your PDF or photo.
      </p>
      <p>The typefaces are part of the app, so opening a tool does not send your files to a font service.</p>
    </InfoPage>
  );
}
