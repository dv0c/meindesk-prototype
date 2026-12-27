# Prototype by MeinDesk

Open **Dashboard → Add website** or open the Page Builder from an existing website. Name your website and check its suggested address. Choose Studio, Blog, Business, Portfolio, Landing, Directory, Store, or Blank. Preview the design, select a palette and typeface, then choose **Create website**. The first start archives the existing layouts, settings, snippets, articles and collections and creates a new draft. The original tables stay in place. Old canvas layouts have no runtime and are not converted.

The [Next.js integration guide](./prototype-nextjs.md) includes setup, full pages, sections, draft access and custom React components. To try the editors before creating a project, visit `/prototype/try/builder` or `/prototype/try/articles/milos`. These share a browser-local copy of the Studio starter. Resetting the example clears both editors. A signed-in project has a separate workspace.

## Finding your way around a website

Choose **Websites** and open the project. Its name appears in the sidebar. Switch projects there or press ⌘K or Ctrl+K to search for a tool or website. The project overview lists routes and drafts. **Review changes** opens the publishing checklist.

| Task | Where to go |
| --- | --- |
| Edit a layout | **Page Builder → Layers** |
| Write or edit an article | **CMS Studio → Articles → Write** |
| Change fields and relationships | **CMS Studio → collection name → Collection fields** |
| Change a shared template | **Theme Builder → Design** |
| Reuse a form | Create it in **Form Builder**, then insert it from **Assets → Reusable blocks** in the builder |
| Change site colors and fonts | **Design System** |
| Manage access, domains, API connections and webhooks | **Website settings** |
| Manage the catalog, orders and delivery rates | **Store Manager** |

The editor opens in its own workspace. Use the return control in its header to go back to your previous list. CMS filters and the selected collection are part of the list URL.

In CMS Studio, click a title to edit details. Click a column heading to sort. The **⋯** menu lets you duplicate a record as a draft. Owners can also delete a record here. If another document depends on it, remove that reference first. **Undo** restores the latest deletion in the current list. For published records, **Review removal** opens the publish checklist. The live version remains available until its removal is published.

## Authoring

- Open **Pages** to create a route or an editable template. A blank home page lives at `/`. The page inspector controls paths, order, one submenu level, SEO and social images. Set redirects in **Design System → Advanced settings**, one pair of paths per line, such as `/old /about`.
- Use **+** in Layers to insert a block. Assets also supports dragging. Drop inside a container to nest, or near its edge to reorder. Select an element, drag its blue name to position it freely, or use the bottom corner to resize. Use the hand tool or middle button to pan. The width field accepts intermediate viewport widths.
- Desktop applies from 1200 px. Smaller widths inherit desktop styles with tablet overrides from 810 to 1199 px and phone overrides below 810 px. Reset an override with the circular arrow. Use ordinary CSS values for dimensions, typography, grid tracks, fills, transforms and effects. Plain numeric lengths default to pixels.
- Arrow keys move a layer or nudge a freely positioned element. Shift and an arrow resize. Use Ctrl or Command with C, V, D, Z, Shift Z and S to copy, paste, duplicate, undo, redo and save.
- **Canvas → Write** edits the same document. The Article Editor also opens from the project overview. Enter creates a paragraph, Shift Enter adds a line break and / on an empty paragraph opens the inserter. Alt and an arrow move a block. Select text to use the inline bold, italic, strikethrough, code and link controls. Write uses Lexical and stores inline Markdown so the same fields remain editable in Design. Designed sections keep their structure. Use **⋮ → Design** to rearrange their contents. Choose **Με πεδία** at the bottom of the editor to switch to form fields. Hover a paragraph to reveal its toolbar. The three dots open block actions including Copy styles and Paste styles. Layout and binding properties stay with the destination block. Imported HTML stays sanitized. Explicit conversion to plain blocks discards rich formatting in the new draft.
- Use **CMS Studio** for pages, articles, collections and records. Manage products in **Store Manager → Catalog**. Add fields to a collection, choose a record template, and set a Collection block's source. Build the card inside that block and bind its text, images and links to the current record. The detail routes are `/article/{slug}`, `/c/{collection}/{item}` and `/product/{slug}`. **Import** adds missing entries from the original CMS, including RSS articles. Existing builder edits take precedence. External CMS sites can retain the original v1 API under **Design System → Advanced settings → Public API**.
- A template has exactly one Body block. Change the shared template to update its uses. Editing an inherited layer on an article overrides that layer. Reset overrides to resume inheritance, or detach to keep a local layout.
- Shift-click sibling layers and choose **Layer actions → Create widget**. Name exposed text and image settings on the source layers. Choose one root per variant for alternate designs. Insert the linked widget from **+**, override specific values, bind to records, or detach a copy. Use the Interactions panel and the Tabs, Accordion, Slider and Popup blocks for behavior. Test in Preview.
- **Preview** simulates navigation and inhibits checkout and message submission. HTML export is a static snapshot. It needs the original asset URLs and does not include app services or interactive behavior.

## Publishing and recovery

Owners initialize the site, import CMS entries, publish, roll back, download the private archive and manage the store and inbox. Site members can edit and save drafts. Each save advances a generation and stores only changed documents. Stale generations are rejected. Download the local draft before refreshing after a conflict. Unsaved work is in browser memory until a save succeeds.

**Publish** lets the owner select individual resources or the entire site, including drafts. Review that selection and its automatic dependencies before publishing. Previously published dependencies retain their live versions unless selected. The release pointer changes inside a database transaction. A publication failure keeps the last release. Published documents are public, including CMS field values. Keep private details outside published documents.

Use **History** to name a checkpoint or restore a snapshot into a draft. **Roll back live** switches the public site to a prior release while retaining the current draft. Orders, stock, downloads and submissions have independent storage.

## Running and testing

The runtime needs a MongoDB replica set for transactions. Generate the client after installing dependencies. Check the schema diff and back up the target database before synchronizing its indexes. The following example uses a disposable, already initialized, local replica set.

```sh
export DATABASE_URL='mongodb://127.0.0.1:37126/meincheck?replicaSet=rs0&directConnection=true'
export NEXTAUTH_URL='http://localhost:3687'
export NEXTAUTH_SECRET="$(openssl rand -hex 32)"
npx prisma generate
npx prisma db push
npm run typecheck:studio
npm run test:studio
npm run test:studio:db
npm run dev -- --port 3687
```

Run `npm run test:studio:browser` with the same environment in a second terminal. The test creates temporary accounts and tenant hosts. Leave external cache, cloud, notification and payment credentials unset during these tests. Run `npm run build` and `npm run typecheck` separately. The existing Next.js configuration skips type validation during builds.

Run `npm run test:studio:external` to export the example into a temporary directory, install its dependencies, build it, then fetch the published page, sections, article and an image through a second Next.js server. It uses port 3081 by default.

### What the checks cover

- The unit suite exercises starter paths, inherited overrides, dependency selection, invalid layouts, cart totals and simulated checkout responses from all three payment providers.
- The database suite uses two owners and a local replica set. It exercises stale saves, failed releases, stock contention, expired holds and duplicate payment handling.
- The browser suite signs in, edits a Greek headline, formats and splits text, publishes and checks the public article and API from outside the dashboard. It verifies draft isolation, mobile navigation, a private form submission, mixed carts and paid download access. In the directory it opens two record-specific popups, publishes only the linked widget, checks a local override and rolls back.
- The automated checks use test data and simulated payment confirmations. Before switching domains, separately rehearse the tenant's actual content import, headless clients, payment sandbox purchases, notification delivery and recovery on staging.

## Merchant setup

In **Store Manager → Catalog**, create a physical or digital product. Add stock for physical variants or attach a private file for a download. **Storefront** opens the product grid, shared template and cart for editing. Creating the first product also sets up missing shop and cart blocks in the draft.

Open **Page Builder → Assets** to insert a product grid, individual product card, add-to-cart button or cart and checkout. Select the product in **Content** for a standalone purchase button. **Preview** keeps an isolated basket and does not create orders. Publish the selected products and storefront pages when ready.

Use **Store Manager** for products, available stock by variant, orders, tracking, customer history, form messages, delivery attempts and payment review. An uploaded file may be up to 4 MB. A private file is served only against a paid or shipped order containing it. Recording a completed refund revokes access. Previous purchases are remembered in the purchasing browser.

Open **Store Manager → Settings → Shipping rates**. Select a destination and enter an amount in the store currency. For example, enter `5.00` or `5,00` for €5 in a euro store. A country rate takes priority over the EU default. Set an explicit rate for each supported non-EU destination. Publish the settings to apply the new rates. VAT is added to the subtotal including shipping. The default is zero until configured. Country overrides take precedence. Have the merchant's adviser validate actual tax, invoicing, refunds, consumer terms and applicable Greek and European obligations before opening checkout.

Set the server-only environment variable `MEINDESK_MERCHANTS` to a JSON object keyed by site ID. Store credentials in a deployment secret manager. The origin is the exact storefront origin without a trailing slash. The optional HTTPS notification endpoint receives private order and inquiry events with an idempotency key. Restrict its access and deduplicate by event ID.

```json
{
  "SITE_OBJECT_ID": {
    "origin": "https://shop.example.invalid",
    "providers": {
      "Stripe": { "mode": "test", "enabled": false, "secret": "" },
      "PayPal": { "mode": "test", "enabled": false, "client": "", "secret": "" },
      "Viva": { "mode": "test", "enabled": false, "client": "", "secret": "", "source": "", "verificationKey": "" }
    }
  }
}
```

1. Connect the merchant's test accounts individually using [Stripe Checkout](https://docs.stripe.com/api/checkout/sessions/create), [PayPal Orders](https://developer.paypal.com/api/orders/v2) and [Viva.com Smart Checkout](https://developer.viva.com/smart-checkout/smart-checkout-integration/). Set the Viva return and failure URLs to the storefront cart. Use EUR with Viva. Set enabled only on the methods being tested. The owner can pause eligible providers.
2. Configure provider events at `/api/studio/{siteId}/events/{provider}`. The provider path is case sensitive. Use Stripe session events, PayPal order or capture events and Viva transaction events. Set the Viva webhook verification key separately from OAuth credentials. Incoming events are lookup hints. Only an authenticated provider response matching the stored payment attempt, amount and currency can trigger fulfillment.
3. Configure `CRON_SECRET` and schedule authenticated GET requests to `/api/cron/studio` every ten minutes. The endpoint reconciles recent payments, expires holds and attempts notification delivery. Vercel scheduling is declared in `vercel.json`. Other hosts need their own scheduler. Viva verification needs the returned transaction ID or its webhook.
4. Exercise cancellation, retry, a delayed provider event, a duplicate event, an amount mismatch, a private download and a refund per merchant. Refunds are performed in the provider dashboard and then recorded in MeinDesk. A second verified charge goes to review. After merchant approval, use separate live credentials, HTTPS, live mode and the explicit `approved` flag. No provider is enabled by default.

## Cutover

Stage against a copy, retrieve **Design System → Advanced settings → Download original site**, compare all important routes, media, author information and headless API responses, and publish the chosen replacements. A tenant without an active release displays an unpublished notice. Keep the prior deployment serving existing tenants until their replacement releases have passed review. A rollback to a new-builder release cannot restore a retired canvas. Revert the deployment if the original renderer is needed. No site or payment credentials are provisioned by this change.

