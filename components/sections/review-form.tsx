import {
  REVIEW_CONSENT_TEXT,
  REVIEW_CREDIT_OPTIONS,
  REVIEW_DEFAULT_CREDIT,
  REVIEW_MAX_LENGTH,
  REVIEW_SERVICES,
} from "@/data/review-form"

// Server component on purpose: a plain HTML form posting to formsubmit.io (same
// pattern as sections/contact.tsx), so it works and validates without JavaScript.
const fieldClass =
  "w-full rounded border border-border bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-[#1abc9c] focus:ring-1 focus:ring-[#1abc9c] outline-none transition-colors"
const labelClass = "mb-1.5 block text-sm font-medium text-foreground"

export function ReviewForm() {
  return (
    <form action="https://formsubmit.io/send/contact@gashotech.com" method="POST" className="space-y-5">
      <input type="hidden" name="_redirect" value="https://gashotech.com/review/thanks" />
      <input type="hidden" name="_captcha" value="false" />
      <input type="hidden" name="_subject" value="New website review" />

      {/* Honeypot: hidden from people and assistive tech; bots that fill every field get dropped. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="review-honey">Leave this field empty</label>
        <input id="review-honey" type="text" name="_honey" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label htmlFor="review-name" className={labelClass}>
          Your name
        </label>
        <input id="review-name" type="text" name="name" required autoComplete="name" className={fieldClass} />
      </div>

      <div>
        <label htmlFor="review-company" className={labelClass}>
          Company <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <input id="review-company" type="text" name="company" autoComplete="organization" className={fieldClass} />
      </div>

      <div>
        <label htmlFor="review-role" className={labelClass}>
          Your role
        </label>
        <input
          id="review-role"
          type="text"
          name="role"
          required
          autoComplete="organization-title"
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="review-service" className={labelClass}>
          Which service did we do for you?
        </label>
        <select id="review-service" name="service" required defaultValue="" className={fieldClass}>
          <option value="" disabled>
            Choose a service
          </option>
          {REVIEW_SERVICES.map((service) => (
            <option key={service} value={service}>
              {service}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="review-text" className={labelClass}>
          Your review
        </label>
        <textarea
          id="review-text"
          name="review"
          required
          rows={6}
          maxLength={REVIEW_MAX_LENGTH}
          aria-describedby="review-text-hint"
          className={`${fieldClass} resize-none`}
        />
        <p id="review-text-hint" className="mt-1.5 text-xs text-muted-foreground">
          Up to {REVIEW_MAX_LENGTH} characters.
        </p>
      </div>

      <fieldset>
        <legend className={labelClass}>How should we credit you?</legend>
        <div className="space-y-2">
          {REVIEW_CREDIT_OPTIONS.map((option, index) => (
            <div key={option} className="flex items-center gap-2.5">
              <input
                id={`review-credit-${index}`}
                type="radio"
                name="credit"
                value={option}
                required
                defaultChecked={option === REVIEW_DEFAULT_CREDIT}
                className="h-4 w-4 accent-[#1abc9c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1abc9c] focus-visible:ring-offset-2"
              />
              <label htmlFor={`review-credit-${index}`} className="text-sm text-foreground">
                {option}
              </label>
            </div>
          ))}
        </div>
      </fieldset>

      <div className="flex items-start gap-2.5">
        <input
          id="review-consent"
          type="checkbox"
          name="consent"
          value="yes"
          required
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#1abc9c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1abc9c] focus-visible:ring-offset-2"
        />
        <label htmlFor="review-consent" className="text-sm text-foreground">
          {REVIEW_CONSENT_TEXT}
        </label>
      </div>

      <div>
        <button
          type="submit"
          className="bg-[#1abc9c] hover:bg-[#16a085] text-white rounded-lg px-6 py-2.5 uppercase font-semibold transition-all duration-300 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1abc9c] focus-visible:ring-offset-2"
        >
          Send review
        </button>
      </div>
    </form>
  )
}
