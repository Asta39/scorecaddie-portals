/**
 * Name of the sign-up form's hidden bot trap. One no autofill engine recognises
 * (unlike "company"), so real visitors' browsers leave it empty.
 * (The form now validates in the browser too, so it loads lib/signup.ts and zod either way.)
 */
export const HONEYPOT = 'hp_field'
