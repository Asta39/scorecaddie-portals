/**
 * Name of the sign-up form's hidden bot trap. One no autofill engine recognises
 * (unlike "company"), so real visitors' browsers leave it empty.
 * Kept apart from lib/signup.ts so the client form doesn't pull in zod.
 */
export const HONEYPOT = 'hp_field'
