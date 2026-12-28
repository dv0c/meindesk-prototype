import { test } from "node:test"
import assert from "node:assert/strict"
import { blockHTML } from "../src/article-editor/html"

test("saved article markup preserves nested layout, styles and media without executing custom HTML", () => {
  const html = blockHTML(`<!-- wp:group {"layout":{"type":"flex","orientation":"vertical"}} -->
<div class="wp-block-group">
<!-- wp:paragraph -->
<p style="color:#0033cc;font-size:21px;position:fixed"><strong>Title</strong> <mark>here</mark></p>
<!-- /wp:paragraph -->
<!-- wp:image -->
<figure class="wp-block-image"><img src="/api/studio/project/images/key" alt="View"><figcaption>Caption</figcaption></figure>
<!-- /wp:image -->
<!-- wp:html -->
<script>alert(1)</script><img src="javascript:bad" onerror="bad"><iframe src="https://example.com"></iframe>
<!-- /wp:html --></div>
<!-- /wp:group -->`)
  assert.match(html, /is-layout-flex is-vertical/)
  assert.match(html, /color:#0033cc;font-size:21px/)
  assert.match(html, /<strong>Title<\/strong> <mark>here<\/mark>/)
  assert.match(html, /\/api\/studio\/project\/images\/key/)
  assert.match(html, /<figcaption>Caption<\/figcaption>/)
  assert.doesNotMatch(html, /wp:|script|position|iframe|onerror/)
})
test("media and ordered lists survive the public projection", () => {
  const html = blockHTML(
    '<ol start="4"><li>Four</li></ol><video controls src="/film.mp4"></video><audio controls src="/song.ogg"></audio>',
  )
  assert.match(html, /<ol start="4">/)
  assert.match(html, /<video controls/)
  assert.match(html, /<audio controls/)
})
test("hidden blocks remain in the editor only and gradients cannot load external resources", () => {
  const html = blockHTML(
    '<!-- wp:paragraph {"metadata":{"blockVisibility":false}} --><p>Hidden</p><!-- /wp:paragraph --><p style="background:linear-gradient(135deg,#fff,#3858e9)">Color</p><p style="background:url(https://example.invalid)">Text</p>',
  )
  assert.match(html, /linear-gradient/)
  assert.doesNotMatch(html, /Hidden|url\(|invalid/)
})

test("grid, nested flex alignment, gaps and links survive public rendering twice", () => {
  const html =
    blockHTML(`<!-- wp:group {"layout":{"type":"grid","columnCount":3},"style":{"spacing":{"blockGap":{"top":"12px","left":"2rem"}}}} -->
<div class="wp-block-group has-background" style="padding-top:var(--wp--preset--spacing--40)">
<!-- wp:group {"layout":{"type":"flex","justifyContent":"right","verticalAlignment":"center","flexWrap":"nowrap"},"style":{"spacing":{"blockGap":"8px"}}} -->
<div class="wp-block-group"><a href="/news" target="_blank" rel="opener nofollow">Read</a></div>
<!-- /wp:group --></div><!-- /wp:group -->`)
  assert.match(html, /is-layout-grid/)
  assert.match(html, /grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/)
  for (const style of [
    "row-gap:12px",
    "column-gap:2rem",
    "padding-top:1rem",
    "gap:8px",
    "justify-content:flex-end",
    "align-items:center",
    "flex-wrap:nowrap",
  ])
    assert.ok(html.includes(style), html)
  assert.match(html, /target="_blank"/)
  assert.match(html, /rel="nofollow noopener"/)
  assert.equal(blockHTML(html), html)
})
test("automatic grid supports minimum width without arbitrary layout declarations", () => {
  const html = blockHTML(
    `<!-- wp:group {"layout":{"type":"grid","minimumColumnWidth":"15rem","autoFit":true},"style":{"spacing":{"blockGap":"4px;position:fixed"}}} --><div class="wp-block-group"><a target="other">A</a></div><!-- /wp:group -->`,
  )
  assert.match(html, /auto-fit,minmax\(min\(100%,15rem\),1fr\)/)
  assert.doesNotMatch(html, /target=|fixed/)
})

test("grid defaults and vertical group alignment match editor axes", () => {
  const html =
    blockHTML(`<!-- wp:group {"layout":{"type":"grid"}} --><div class="wp-block-group"></div><!-- /wp:group -->
<!-- wp:group {"layout":{"type":"flex","orientation":"vertical","justifyContent":"right","verticalAlignment":"space-between"}} --><div class="wp-block-group"></div><!-- /wp:group -->`)
  assert.match(html, /auto-fill,minmax/)
  assert.match(html, /align-items:flex-end/)
  assert.match(html, /justify-content:space-between/)
})
