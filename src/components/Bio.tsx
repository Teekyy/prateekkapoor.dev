const BIO_TEXT = 
"working in AI to tackle problems that used to be too messy to touch. i like working on things that require depth and feel fulfilling. ultimately, i want to contribute back to the world more than i take."

export default function Bio() {
  return (
    <p className="font-body text-base 2xl:text-lg 3xl:text-xl leading-relaxed text-body max-w-[480px] 2xl:max-w-[580px] 3xl:max-w-[680px] mb-7">
      {BIO_TEXT}
    </p>
  )
}
