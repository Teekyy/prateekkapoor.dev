import NameHeading from './NameHeading'
import Bio from './Bio'
import CurrentlyLine from './CurrentlyLine'
import LinksList from './LinksList'
import Face from './Face'

export default function Hero() {
  return (
    <header className="relative">
      {/* Cap the panel at the portrait’s 4:3 ratio so wide screens keep the lips in frame. */}
      <div className="h-[42dvh] md:absolute md:top-0 md:right-0 md:z-10 md:h-[var(--hero-height,84dvh)] md:aspect-[4/3] md:max-w-[62vw] md:max-[1100px]:max-w-[85vw]">
        <Face style="glass" />
      </div>

      {/* Soften only the part of the portrait under the bio on tablets. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 hidden bg-bg/90 backdrop-blur-[6px] [mask-image:linear-gradient(90deg,black_38%,#000e_54%,transparent_75%)] md:max-[1100px]:block" />

      <div className="relative z-20 px-10 pt-8 md:flex md:min-h-[var(--hero-height,84dvh)] md:items-center md:pointer-events-none md:px-16 md:py-16 md:pb-[max(4rem,env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto w-full max-w-[520px] md:max-[1100px]:max-w-[49vw] 2xl:max-w-[640px] 3xl:max-w-[760px]">
          <NameHeading name="prateek kapoor" title="software engineer" tag="applied AI" />

          <Bio />
          <CurrentlyLine />
          <LinksList />
        </div>
      </div>
    </header>
  )
}
