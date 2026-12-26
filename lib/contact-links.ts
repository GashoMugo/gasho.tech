/** Link builders for the phone, email and WhatsApp buttons. */

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, "")}`
}

export function mailtoHref(email: string): string {
  return `mailto:${email}`
}

/** Null while no number is set, so callers leave the button out. */
export function whatsappHref(number: string): string | null {
  const digits = number.replace(/\D/g, "")
  return digits ? `https://wa.me/${digits}` : null
}
