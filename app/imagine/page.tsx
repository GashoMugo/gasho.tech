import type { Metadata } from "next"
import Image from "next/image"
import { designs } from "@/data/imagine"
import { SurpriseMe } from "@/components/imagine/surprise-me"

const description = "The same GashoTech home page in four other designs. Open one and look around."

export const metadata: Metadata = {
  title: "Imagine",
  description,
  alternates: {
    canonical: "https://gashotech.com/imagine",
  },
  openGraph: {
    title: "Imagine | GashoTech",
    description,
    url: "https://gashotech.com/imagine",
    siteName: "GashoTech",
    locale: "en_KE",
    type: "website",
    images: [{ url: "https://gashotech.com/images/gashotech_logo.webp", width: 1200, height: 630 }],
  },
}

export default function ImaginePage() {
  return (
    <div className="pt-20 pb-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Imagine</h1>
          <p className="text-lg text-foreground/70 dark:text-[#cccccc] max-w-2xl mx-auto mb-8">
            Same company, four other outfits. Open one, look around, and come back when you like.
          </p>
          <SurpriseMe hrefs={designs.map((design) => design.href)} />
        </div>

        {/* Each picture hangs from a rail like an outfit, and swings when you reach for it. */}
        <ul className="grid gap-x-10 gap-y-12 md:grid-cols-2">
          {designs.map((design, index) => (
            <li key={design.slug} className="border-t-2 border-[#1abc9c]/60">
              {/* A plain link: the designs are static pages outside the app router. */}
              <a
                href={design.href}
                className="group block origin-top rounded-xl outline-offset-4 transition-transform duration-500 ease-out motion-safe:hover:rotate-1 motion-safe:focus-visible:rotate-1"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 120 44"
                  className="mx-auto -mt-px block h-11 w-30 fill-none stroke-[#1abc9c]"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M60 24v-7c8-2 8-14 0-14-4 0-7 3-7 6" />
                  <path d="M60 24 14 43h92Z" />
                </svg>
                <span className="block overflow-hidden rounded-xl border border-border bg-card shadow-md transition-shadow group-hover:shadow-xl">
                  <Image
                    src={design.shot}
                    alt=""
                    width={800}
                    height={500}
                    priority={index < 2}
                    sizes="(min-width: 1152px) 540px, (min-width: 768px) 46vw, 92vw"
                    className="h-auto w-full"
                  />
                </span>
                <span className="block pt-4 text-center">
                  <span className="block font-heading text-xl font-bold group-hover:text-[#1abc9c] transition-colors">
                    {design.name}
                  </span>
                  <span className="block text-foreground/70 dark:text-[#cccccc]">{design.line}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
