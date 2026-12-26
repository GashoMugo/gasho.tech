// Plain HTML form posting to formsubmit.io, so it works without JavaScript.
export function SubscribeForm() {
  return (
    <form
      action="https://formsubmit.io/send/contact@gashotech.com"
      method="POST"
      className="mx-auto mb-6 w-full max-w-xl px-4 text-left"
    >
      <input type="hidden" name="_redirect" value="https://gashotech.com/thank-you" />
      <input type="hidden" name="_subject" value="gashotech website leads" />

      <label htmlFor="subscribe-email" className="mb-1.5 block text-center text-sm font-medium text-foreground">
        Your email address, for our updates
      </label>
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-stretch">
        <input
          id="subscribe-email"
          type="email"
          name="emailadr"
          required
          autoComplete="email"
          className="w-full flex-1 rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 focus:border-[#1abc9c] focus:outline-none focus:ring-1 focus:ring-[#1abc9c] transition-all duration-300"
        />
        <button
          type="submit"
          className="rounded-lg bg-[#094d3e] px-8 py-2.5 text-sm font-semibold tracking-wide text-white shadow-md transition-all duration-300 hover:bg-[#06382d] hover:shadow-lg dark:bg-[#555555] dark:hover:bg-[#666666]"
        >
          Subscribe
        </button>
      </div>
    </form>
  )
}
