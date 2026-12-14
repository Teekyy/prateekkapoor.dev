import NameHeading from './NameHeading'
import Bio from './Bio'
import CurrentlyLine from './CurrentlyLine'
import LinksList from './LinksList'
// import GraphCanvas from './GraphCanvas'
import HandCanvas from './HandCanvas'

export default function Hero() {
  return (
    <header className="relative">
      <div className="absolute top-0 right-0 z-10 h-dvh w-[54vw]">
        <HandCanvas />
      </div>

      <div className="relative z-20 flex h-dvh items-center pointer-events-none p-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] md:p-16">
        <div className="pointer-events-auto w-full max-w-[520px] 2xl:max-w-[640px]">
          <NameHeading name="prateek kapoor" title="software engineer" tag="applied AI" />

          <Bio />
          <CurrentlyLine />
          <LinksList />
        </div>
      </div>
    </header>
  )
}
