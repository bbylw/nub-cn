/* The wordmark — stylized with a trailing period as a logo. It's text-lg against
   the text-sm nav links, and the nav row shares a baseline, so the larger glyphs
   put the wordmark's optical center ~0.75px above the nav's — nudge it down to
   optically center it with the links. */
export function Wordmark() {
  return (
    <span className="relative top-[0.75px] font-display text-lg font-medium tracking-tight text-fd-foreground">
      nub<span className="text-ember">.</span>
    </span>
  )
}
