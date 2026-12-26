import type { Metadata } from "next"

/**
 * `/blogs/studio` is a staff tool behind a sign-in. The page is a client
 * component and cannot export `metadata`, so the noindex directive lives here.
 */
export const metadata: Metadata = {
  title: "Blog Studio",
  robots: { index: false, follow: false },
}

export default function BlogStudioLayout({ children }: { children: React.ReactNode }) {
  return children
}
