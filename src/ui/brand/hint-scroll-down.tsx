/** Vertical "Scroll" hint with an animated bar, used in the home page header. */
export function HintScrollDown() {
  return (
    <div className="absolute bottom-0 left-0 origin-top-left -rotate-90 translate-y-full">
      <div className="flex flex-row items-center gap-3" aria-hidden inert>
        <div className="relative -ml-12.5 h-[2.4px] w-25 overflow-hidden bg-[#CECECE]">
          <div className="absolute -left-25 h-full w-25 bg-black animate-[scroll-scan_3s_infinite_linear]" />
        </div>
        <div className="wp-hint">Scroll</div>
      </div>
    </div>
  )
}
