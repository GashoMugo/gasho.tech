"use client"

import dynamic from "next/dynamic";
import Link from "next/link";
import { SocialIcons } from "@/components/social-icons";
import { FadeIn } from "@/components/effects/fade-in";
import { WHATSAPP_NUMBER, contactInfo } from "@/data/social-links";
import { telHref, whatsappHref } from "@/lib/contact-links";

const CosmicCanvas = dynamic(
  () => import("@/components/effects/cosmic-canvas").then((mod) => mod.CosmicCanvas),
  { ssr: false }
);

const actionClass =
  "w-full max-w-xs rounded-lg px-8 py-3 text-sm font-semibold tracking-wide shadow-md transition-all duration-300 hover:shadow-lg sm:w-auto";

const whatsapp = whatsappHref(WHATSAPP_NUMBER);

export default function Hero() {
  return (
    <section
      id="cosmic-jumbotron"
      className="relative overflow-hidden text-white bg-[#1abc9c] dark:bg-[#2d2d2d] transition-colors duration-300"
      style={{ minHeight: "400px" }}
    >
      {/* Background canvas at z-index 1 */}
      <div className="absolute inset-0" style={{ zIndex: 1 }}>
        <CosmicCanvas />
      </div>

      {/* Foreground content at z-index 2 */}
      <div className="relative flex flex-col items-center justify-center px-4 py-20 md:py-28 text-center" style={{ zIndex: 2, minHeight: "400px" }}>
        <FadeIn>
          {/* Social icons — original size (h-6 = 24px, matches original Font Awesome 24px) */}
          <div className="mb-10">
            <SocialIcons iconClassName="text-gray-800 dark:text-gray-300 hover:text-white dark:hover:text-[#1abc9c] [&_svg]:h-6 [&_svg]:w-6" />
          </div>

          {/* Headline — reduced ~30% from previous zoom, back near original scale */}
          {/* Uses progressive scaling: text-2xl → sm:text-3xl → md:text-4xl → lg:text-[2.5rem] */}
          <h1 className="mb-4 text-2xl sm:text-3xl md:text-4xl lg:text-[2.5rem] font-semibold uppercase tracking-wide leading-snug text-white max-w-4xl mx-auto font-['Montserrat',sans-serif]">
            AI Automation, AI Agents &amp; Cybersecurity Company in Nairobi, Kenya
          </h1>

          {/* Subtitle — proportional */}
          <p className="mb-8 text-base md:text-lg font-semibold uppercase tracking-widest text-white/90">
            AI, automation and security systems, built in Nairobi.
          </p>

          {/* Quick ways to enquire */}
          <div className="mx-auto flex w-full max-w-xl flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/contact" className={`${actionClass} bg-[#094d3e] text-white hover:bg-[#06382d] dark:bg-[#555555] dark:hover:bg-[#666666]`}>
              Get a quote
            </Link>
            <a href={telHref(contactInfo.phones[0])} className={`${actionClass} bg-white text-[#094d3e] hover:bg-gray-100`}>
              Call {contactInfo.phones[0]}
            </a>
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={`${actionClass} bg-white text-[#094d3e] hover:bg-gray-100`}>
                WhatsApp us
              </a>
            )}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
