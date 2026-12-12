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
      <h2 className="font-display pt-4 text-2xl font-semibold">Cookies and advertising</h2>
      <p>
        Komeshpdf may show advertising through Google AdSense. Google and its partners may use cookies to serve ads
        based on your visits to this and other websites. You can opt out of personalised advertising in Google Ads
        Settings, and you can block or delete cookies in your browser settings at any time.
      </p>
      <p>
        Advertising cookies never receive the contents of your files. Your PDFs and photos are still processed only
        in your browser and are not uploaded.
      </p>
    </InfoPage>
  );
}
