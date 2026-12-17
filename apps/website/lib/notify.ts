/** The sign-up form's anchor id on the home and role pages. */
export const NOTIFY_ID = 'get-notified'

/** Where the header's "Get notified" goes: this page's form, or the home page's when the page has none. */
export function notifyHref(signupOnPage: boolean): string {
  return signupOnPage ? `#${NOTIFY_ID}` : `/#${NOTIFY_ID}`
}
