import type { Metadata } from "next"
import Contact from "@/components/sections/contact"

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Call, email or send a message to GashoTech in Nairobi, Kenya.",
  alternates: {
    canonical: "https://gashotech.com/contact",
  },
}

export default function ContactPage() {
  return (
    <div className="pt-14">
      <Contact headingAs="h1" />
    </div>
  )
}
