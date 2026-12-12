/**
 * Reserved advertising slot — DISABLED.
 *
 * No ad code runs here yet. When (and only when) an ad account is approved,
 * set ADS_ENABLED to true and render the provider's unit inside the reserved
 * box. Placement rules to keep:
 * - Homepage: between content sections.
 * - Tool pages: below the tool/instructions, never beside download or
 *   processing buttons where a tap could be accidental.
 * - Articles: between sections.
 * - Mobile: the slot is a normal in-flow block, so it can never cover
 *   tool controls.
 */
const ADS_ENABLED = false;

export function AdSlot({ placement }: { placement: "home" | "tool" | "article" }) {
  if (!ADS_ENABLED) return null;
  return (
    <div
      data-ad-placement={placement}
      aria-hidden="true"
      className="mx-auto my-10 flex min-h-24 w-full max-w-3xl items-center justify-center overflow-hidden"
    />
  );
}
