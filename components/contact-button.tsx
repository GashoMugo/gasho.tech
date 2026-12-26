"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { MessageSquare } from "lucide-react"

/** Hidden on /contact: it would link to the page it is on and cover the form on phones. */
export function ContactButton() {
  if (usePathname() === "/contact") return null
  return (
    <Link
      href="/contact"
      className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full border border-white/40 bg-[#094d3e] px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#06382d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1abc9c] focus-visible:ring-offset-2"
    >
      <MessageSquare size={18} aria-hidden="true" />
      Contact us
    </Link>
  )
}
