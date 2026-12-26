import type { Metadata } from "next"
import Link from "next/link"
import { CircleCheck } from "lucide-react"

// formsubmit.io sends reviewers here after a successful /review submission
// (components/sections/review-form.tsx `_redirect`).
export const metadata: Metadata = {
  title: "Thanks for your review",
  description: "Thanks for reviewing GashoTech.",
  alternates: {
    canonical: "https://gashotech.com/review/thanks",
  },
  robots: {
    index: false,
    follow: true,
  },
}

export default function ReviewThanksPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] pt-16 px-4 text-center">
      <CircleCheck className="h-16 w-16 text-[#1abc9c] mb-6" aria-hidden="true" />
      <h1 className="text-4xl font-heading font-bold text-foreground mb-4">Thanks for your review</h1>
      <p className="text-lg text-muted-foreground max-w-md mb-8">
        We&apos;ve received it. If we put it on the site, we&apos;ll credit you the way you asked.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center rounded-md bg-[#1abc9c] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#16a085] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1abc9c] focus-visible:ring-offset-2"
      >
        Back to Homepage
      </Link>
    </div>
  )
}
