import type { Metadata } from "next"
import { ReviewForm } from "@/components/sections/review-form"

export const metadata: Metadata = {
  title: "Leave a Review",
  description: "Worked with GashoTech? Tell us how it went.",
  alternates: {
    canonical: "https://gashotech.com/review",
  },
}

export default function ReviewPage() {
  return (
    <div className="pt-20 pb-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <h1 className="text-3xl font-bold mb-4 text-center">Leave a review</h1>
        <p className="text-muted-foreground text-center mb-10">
          Worked with GashoTech? Tell us how it went. We read every review and only publish one with your
          consent, credited the way you choose.
        </p>
        <ReviewForm />
      </div>
    </div>
  )
}
