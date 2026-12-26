// Scripted answers for the website chat widget. Plain text only: the widget renders it as text.

export interface ChatLink {
  label: string
  href: string
}

export interface ChatReply {
  title?: string
  text: string
  bullets?: string[]
  links?: ChatLink[]
}

const CONTACT_LINK: ChatLink = { label: "Contact us", href: "/contact" }
const SERVICES_LINK: ChatLink = { label: "See all services", href: "/services" }

export const WELCOME_REPLY: ChatReply = {
  title: "Welcome to GashoTech!",
  text: "I'm the GashoTech assistant. I can help you learn about:",
  bullets: [
    "Our AI and automation solutions",
    "Cybersecurity services",
    "ICT offerings",
    "Company information",
    "Getting in touch with us",
  ],
}

export const CHAT_SUGGESTIONS = [
  "What services do you offer?",
  "Tell me about AI solutions",
  "How can I contact you?",
  "How much does it cost?",
]

const SERVICES = [
  "AI Solutions: custom AI systems for automation and decision-making",
  "AI Automation: streamline tasks and boost productivity",
  "Cybersecurity: AI-driven threat detection",
  "ICT Services: infrastructure, cloud and IT consulting",
  "AI Agent Setup: working AI agents for your business",
]

/** Checked in order; the first match answers, so specific topics come before broad words like "email". */
const RULES: { words: RegExp; reply: ChatReply }[] = [
  {
    words: /\b(prices?|costs?|pricing|quotes?|quotation|how much|charges?|budget|(can|do|could) (i|we) pay|payment (methods?|options?))\b/,
    reply: {
      title: "Pricing",
      text: "Our pricing depends on what you need. Tell us about your project for a free consultation and a personal quote.",
      links: [{ label: "Get a quote", href: "/contact" }],
    },
  },
  {
    words: /\b(tenders?|rfqs?|bids?)\b/,
    reply: {
      title: "Tender Radar",
      text: "Tender Radar reads Kenya's national tender portal and ranks the ICT tenders a small team could win.",
      links: [{ label: "Open Tender Radar", href: "/tenders" }],
    },
  },
  {
    words: /\b(security|cyber|cybersecurity|protection|hack(ed|ers?|ing)?|phishing)\b/,
    reply: {
      title: "Cybersecurity",
      text: "We help with AI-driven threat detection, risk assessment, data protection, security audits and incident response.",
      links: [{ label: "Cybersecurity services", href: "/services/cybersecurity" }, CONTACT_LINK],
    },
  },
  {
    words: /\b(automation|automate|workflows?|m-?pesa)\b/,
    reply: {
      title: "AI Automation",
      text: "We automate repetitive tasks, data processing, customer service and other business processes, so your team makes fewer errors and saves time.",
      links: [{ label: "Automation services", href: "/services/automation" }, CONTACT_LINK],
    },
  },
  {
    words: /\b(ai|artificial intelligence|machine learning|chatbots?|agents?)\b/,
    reply: {
      title: "AI Solutions",
      text: "Our AI work includes language processing, machine learning, predictive analytics and process automation, built around your business.",
      links: [SERVICES_LINK, CONTACT_LINK],
    },
  },
  {
    words: /\b(services?|offer|offerings?|what do you do|list all)\b/,
    reply: { title: "Our services", text: "We offer:", bullets: SERVICES, links: [SERVICES_LINK, CONTACT_LINK] },
  },
  {
    words: /\b(contact|phone|call|email|e-mail|reach|whatsapp|talk to|speak to|human)\b/,
    reply: {
      title: "Contact GashoTech",
      text: "Send us a message on the contact page or email contact@gashotech.com. We're in Nairobi, Kenya, and we reply within 24 hours.",
      links: [CONTACT_LINK, { label: "Email us", href: "mailto:contact@gashotech.com" }],
    },
  },
  {
    words: /\b(about (us|you|gashotech)|(the|your) company|who are you|where are you|gashotech)\b/,
    reply: {
      title: "About GashoTech",
      text: "GashoTech is an AI startup in Nairobi, Kenya. We specialize in AI solutions, automation systems, cybersecurity and ICT services.",
      links: [{ label: "About us", href: "/#about" }],
    },
  },
  {
    words: /\b(thanks?|thank you|asante)\b/,
    reply: { text: "You're welcome! Is there anything else you'd like to know?" },
  },
  {
    words: /^\W*(hello|hi|hey|habari|good (morning|afternoon|evening))( there)?\W*$/,
    reply: { text: "Hello! How can I help you learn about GashoTech today?" },
  },
]

export function getChatReply(input: string): ChatReply {
  const question = input.toLowerCase()
  const rule = RULES.find(({ words }) => words.test(question))
  if (rule) return rule.reply
  return {
    text: "I don't have an answer for that, but our team does. You can also ask me about our services, the company or pricing.",
    links: [CONTACT_LINK, SERVICES_LINK],
  }
}
