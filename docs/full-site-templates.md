# Full-site templates

Open **Pages → Template Store** in the builder or **Add website → Template** in the dashboard. The builder opens a separate project in a new tab. Filter by category or search by name. Open a cover for a full-screen preview with a page selector, responsive views and animation replay. Escape returns to the gallery without changing the selection. **Use template** applies the design to the setup flow. Previewing a form or checkout never submits a real request. The forms collect enquiries in the site's Forms studio. Prices, availability, routes and contact copy are examples to replace before publishing.

The catalog in `src/builder/fullSites.ts` creates fresh editable blocks for every installation. Each entry supplies its own home layout, linked pages, theme and thumbnail. Shared block helpers live in `siteBlocks.ts`. Navigation and footers are shared across pages within each site. New sites store the design in `site.data.edition`. The presentation rules in `editions.css` target that value and specific block compositions. Older drafts keep their original layout. Local font files and their licenses live in `public/assets/editions`.

Gallery covers are WebP captures of the actual homepages at desktop width, with reduced motion enabled. Keep the matching file in `public/images/templates/previews` up to date when changing a hero. The full-screen view renders the current blocks directly. Templates seed new workspaces and do not overwrite existing drafts.

## Full sites

| Template | Pages | Contents |
| --- | --- | --- |
| Stride | 12 | Home, shop, lookbook, size guide, help, cart and six product pages |
| Pulse | 6 | Home, platform, teams, integrations, pricing and demo |
| Offset | 8 | Home, work, services, studio, contact and three case studies |
| Luna | 6 | Home, menu, wine, story, private dining and reservation requests |
| Cove | 4 | Hotel overview, rooms, island guide and stay enquiries |
| Frame | 4 | Interactive contact sheet, portfolio, studio and commissions |
| Ridge | 4 | Illustrated route selector, routes, field guide and trip enquiries |

The two route illustrations in Ridge are decorative. Replace them with verified maps before using them for navigation.

Stride uses the store's native product and cart blocks. Set stock levels per size and configure payment providers before accepting orders. The preview basket stays in memory. Pulse illustrates a fictional SaaS product using editable blocks. Luna collects requests for manual confirmation. The new entrance and hover choices are available under Motion. They respect the visitor's reduced motion preference.

## Photo sources

The WebP assets in `public/images/templates` come from Unsplash. The links below identify the source photos for future replacements.

- [pool.webp](https://images.unsplash.com/photo-1571896349842-33c89424de2d)
- [suite.webp](https://images.unsplash.com/photo-1611892440504-42a792e24d32)
- [room.webp](https://images.unsplash.com/photo-1618773928121-c32242e63f39)
- [sea.webp](https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff)
- [peak.webp](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b)
- [lake.webp](https://images.unsplash.com/photo-1470770841072-f978cf4d019e)
- [trail.webp](https://images.unsplash.com/photo-1551632811-561732d1e306)
- [camp.webp](https://images.unsplash.com/photo-1478131143081-80f7f84ca84d)
- [red.webp](https://images.unsplash.com/photo-1529139574466-a303027c1d8b)
- [face.webp](https://images.unsplash.com/photo-1539109136881-3be0616acf4b)
- [style.webp](https://images.unsplash.com/photo-1483985988355-763728e1935b)
- [sun.webp](https://images.unsplash.com/photo-1524504388940-b1c1722653e1)
- [scarlet.webp](https://images.unsplash.com/photo-1542291026-7eec264c27ff)
- [sneaker.webp](https://images.unsplash.com/photo-1549298916-b41d501d3772)
- [runner.webp](https://images.unsplash.com/photo-1543508282-6319a3e2621f)
- [white.webp](https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb)
- [blue.webp](https://images.unsplash.com/photo-1608231387042-66d1773070a5)
- [nike.webp](https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa)
- [shoe.webp](https://images.unsplash.com/photo-1460353581641-37baddab0fa2)
- [pasta.webp](https://images.unsplash.com/photo-1473093295043-cdd812d0e601)
- [tomato.webp](https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9)
- [dinner.webp](https://images.unsplash.com/photo-1517248135467-4c7edcad34c4)
- [wine.webp](https://images.unsplash.com/photo-1510812431401-41d2bd2722f3)
- [pizza.webp](https://images.unsplash.com/photo-1513104890138-7c749659a591)
- [table.webp](https://images.unsplash.com/photo-1414235077428-338989a2e8c0)
- [dough.webp](https://images.unsplash.com/photo-1551183053-bf91a1d81141)
- [headphones.webp](https://images.unsplash.com/photo-1505740420928-5e560c06d30e)
- [cream.webp](https://images.unsplash.com/photo-1556228720-195a672e8a03)
- [music.webp](https://images.unsplash.com/photo-1501386761578-eac5c94b800a)
- [team.webp](https://images.unsplash.com/photo-1522071820081-009f0129c71c)
- [neon.webp](https://images.unsplash.com/photo-1550745165-9bc0b252726f)
