/** The sign-up anchor: the closing panel on the home page, the hero form on the role pages. */
export const NOTIFY_ID = 'get-notified'

/** Where the header's "Get notified" goes: this page's sign-up, or the home page's closing panel when the page has none. */
export function notifyHref(signupOnPage: boolean): string {
  return signupOnPage ? `#${NOTIFY_ID}` : `/#${NOTIFY_ID}`
}
