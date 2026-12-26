import type { Metadata } from "next"
import Link from "next/link"
import { CircleCheck } from "lucide-react"

// Landing page for the footer subscribe form: formsubmit.io redirects here after a
// successful submission (components/sections/hero.tsx `_redirect`).
export const metadata: Metadata = {
  title: "Thank You",
  description: "Thanks for getting in touch with GashoTech.",
  alternates: {
    canonical: "https://gashotech.com/thank-you",
  },
  robots: {
    index: false,
    follow: true,
  },
}

export default function ThankYouPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] pt-16 px-4 text-center">
      <CircleCheck className="h-16 w-16 text-[#1abc9c] mb-6" aria-hidden="true" />
      <h1 className="text-4xl font-heading font-bold text-foreground mb-4">Thank you</h1>
      <p className="text-lg text-muted-foreground max-w-md mb-8">
        We&apos;ve received your email. The GashoTech team will be in touch soon.
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-md bg-[#1abc9c] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#16a085] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1abc9c] focus-visible:ring-offset-2"
        >
          Back to Homepage
        </Link>
        <Link
          href="/blogs"
          className="inline-flex items-center justify-center rounded-md border border-[#1abc9c] px-6 py-3 text-sm font-medium text-[#1abc9c] transition-colors hover:bg-[#1abc9c] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1abc9c] focus-visible:ring-offset-2"
        >
          Read Our Blog
        </Link>
      </div>
    </div>
  )
}
