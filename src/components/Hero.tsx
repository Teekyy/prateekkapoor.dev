import NameHeading from './NameHeading'
import Bio from './Bio'
import CurrentlyLine from './CurrentlyLine'
import LinksList from './LinksList'
// import Face from './Face'
import HandCanvas from './HandCanvas'

export default function Hero() {
  return (
    <header className="relative">
      {/* A band above the text on phones, the right side of the screen on larger ones */}
      <div className="h-[42dvh] md:absolute md:top-0 md:right-0 md:z-10 md:h-[84dvh] md:w-[62vw]">
        {/* <Face style="glass" /> */}
        <HandCanvas />
      </div>

      <div className="relative z-20 px-10 pt-8 md:flex md:h-[84dvh] md:items-center md:pointer-events-none md:p-16 md:pb-[max(4rem,env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto w-full max-w-[520px] 2xl:max-w-[640px] 3xl:max-w-[760px]">
          <NameHeading name="prateek kapoor" title="software engineer" tag="applied AI" />

          <Bio />
          <CurrentlyLine />
          <LinksList />
        </div>
      </div>
    </header>
  )
}
