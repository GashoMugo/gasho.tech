"use client"

import { FadeIn } from "@/components/effects/fade-in"
import { MapPin, Phone, Mail } from "lucide-react"
import { WHATSAPP_NUMBER, contactInfo } from "@/data/social-links"
import { mailtoHref, telHref, whatsappHref } from "@/lib/contact-links"
import { Fragment, useEffect, useState } from "react"
import {
  DEFAULT_CONTACT_REDIRECT,
  contactRedirectUrl,
  isContactSentReturn,
  stripContactSentParam,
} from "@/lib/contact-form"

const linkClass = "inline-block py-2 underline underline-offset-4 hover:text-[#1abc9c]"
const labelClass = "mb-1.5 block text-sm font-medium text-foreground"
const whatsapp = whatsappHref(WHATSAPP_NUMBER)

export default function Contact({ headingAs: Heading = "h2" }: { headingAs?: "h1" | "h2" }) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  // Where formsubmit.io sends the browser back to. The server render (and a browser without
  // JavaScript) uses the gashotech.com default; once mounted it points at the page the form
  // is actually on, so www and preview hosts return to themselves. This must be React state:
  // writing the input's DOM value in onSubmit is undone by the re-render that setStatus
  // triggers before the browser reads the form fields.
  const [redirectUrl, setRedirectUrl] = useState(DEFAULT_CONTACT_REDIRECT)

  useEffect(() => {
    // Back from formsubmit.io's 303 after an accepted submission (see lib/contact-form.ts):
    // show the confirmation, then drop the flag so a reload does not show it again.
    if (isContactSentReturn(window.location.search)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot read of the URL on mount; the server render cannot know it
      setStatus("success")
      window.history.replaceState(window.history.state, "", stripContactSentParam(window.location.href))
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- same one-shot read of the URL on mount
    setRedirectUrl(contactRedirectUrl(window.location.href))

    // Back button after submitting restores this page from the bfcache with "Sending..."
    // still on the button; reset it so the form is usable again.
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setStatus((current) => (current === "loading" ? "idle" : current))
    }
    window.addEventListener("pageshow", onPageShow)
    return () => window.removeEventListener("pageshow", onPageShow)
  }, [])

  // Native POST (no preventDefault): formsubmit.io does not allow reading its response
  // cross-origin, so the confirmation is shown when its redirect brings the user back here.
  const handleSubmit = () => {
    setStatus("loading")
  }

  return (
    <section id="contact" className="bg-grey section-padding scroll-mt-14">
      <FadeIn>
        <div className="container mx-auto px-4">
          <Heading className="text-3xl font-bold text-center mb-12">CONTACT</Heading>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Left column — 5/12 */}
            <div className="md:col-span-5">
              <p className="text-foreground mb-3">
                New enquiry? We&apos;ll reply within 24 hours.
              </p>
              <p className="text-foreground mb-6">
                Already a customer? You get 24/7 support, on call day and night, with AI agents that pick up and follow up on customer issues.
              </p>

              <div className="space-y-4 text-foreground">
                <div className="flex items-center">
                  <MapPin className="text-[#1abc9c] mr-2 shrink-0" size={20} />
                  <span>{contactInfo.location}</span>
                </div>
                <div className="flex items-center">
                  <Phone className="text-[#1abc9c] mr-2 shrink-0" size={20} />
                  <span>
                    {contactInfo.phones.map((phone, index) => (
                      <Fragment key={phone}>
                        {index > 0 && " / "}
                        <a href={telHref(phone)} className={linkClass}>{phone}</a>
                      </Fragment>
                    ))}
                  </span>
                </div>
                <div className="flex items-center">
                  <Mail className="text-[#1abc9c] mr-2 shrink-0" size={20} />
                  <a href={mailtoHref(contactInfo.email)} className={linkClass}>{contactInfo.email}</a>
                </div>
                {whatsapp && (
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block rounded-lg bg-[#094d3e] px-6 py-2.5 font-semibold text-white hover:bg-[#06382d]"
                  >
                    WhatsApp us
                  </a>
                )}
              </div>
            </div>

            {/* Right column — 7/12 */}
            <div className="md:col-span-7">
              <form
                action="https://formsubmit.io/send/contact@gashotech.com"
                method="POST"
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <input type="hidden" name="_redirect" value={redirectUrl} />
                <input type="hidden" name="_captcha" value="false" />
                <input type="hidden" name="_subject" value="from gashotech website info" />

                <div>
                  <label htmlFor="contact-name" className={labelClass}>
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    required
                    className="w-full rounded border border-border bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-[#1abc9c] focus:ring-1 focus:ring-[#1abc9c] outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className={labelClass}>
                    Your email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    className="w-full rounded border border-border bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-[#1abc9c] focus:ring-1 focus:ring-[#1abc9c] outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-comments" className={labelClass}>
                    Your message
                  </label>
                  <textarea
                    id="contact-comments"
                    name="comments"
                    required
                    rows={5}
                    className="w-full rounded border border-border bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-[#1abc9c] focus:ring-1 focus:ring-[#1abc9c] outline-none resize-none transition-colors"
                  />
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="bg-[#1abc9c] hover:bg-[#16a085] text-white rounded-lg px-6 py-2.5 uppercase font-semibold transition-all duration-300 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:hover:scale-100"
                  >
                    {status === "loading" ? "Sending..." : "Send"}
                  </button>
                </div>

                {status === "success" && (
                  <p role="status" className="text-[#1abc9c]">Message sent successfully!</p>
                )}
                {status === "error" && (
                  <p role="alert" className="text-destructive">Something went wrong. Please try again.</p>
                )}
              </form>
            </div>
          </div>
        </div>
      </FadeIn>
    </section>
  )
}
