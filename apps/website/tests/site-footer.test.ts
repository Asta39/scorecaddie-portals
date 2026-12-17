import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { SiteFooter } from '../components/site-footer'

test('the footer, on every page, says the pictures show made-up people', () => {
  const html = renderToStaticMarkup(createElement(SiteFooter))
  assert.match(html, /Pictures show the app with made-up players, coaches and scores\./)
})
