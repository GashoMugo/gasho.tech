/**
 * Homepage testimonials. Every quote comes from a real client.
 *
 * Attribution rule: `author` is the client's role and `title` is sector + city,
 * unless the client has agreed to be named. With consent, use first name +
 * surname initial (e.g. "Wanjiru K."), and add the company only if they agree
 * to that too. Never invent names, companies, numbers or details; new entries
 * come from reviews submitted through /review.
 */
export interface Testimonial {
  id: string
  quote: string
  /** Role, or the consented name ("Wanjiru K."). */
  author: string
  /** Sector + city, or the consented company. */
  title: string
}

export const testimonials: Testimonial[] = [
  {
    id: "1",
    quote: "Updating stock used to take us hours at the end of every day. GashoTech automated it, so it now updates itself as we sell.",
    author: "Operations lead",
    title: "retail business, Nairobi",
  },
  {
    id: "2",
    quote: "Their audit found gaps in our systems we hadn't spotted. They explained each one in plain terms and helped us close them.",
    author: "IT lead",
    title: "financial services firm, Kenya",
  },
  {
    id: "3",
    quote: "GashoTech built an AI assistant for our customer service team. Customers get answers faster now.",
    author: "Founder",
    title: "health-tech company",
  },
]
