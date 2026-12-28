# Agent review

Scope covers the builder agent, live dashboard, model picker, saved connection and provider requests. Tests used local fixtures and simulated provider responses. They did not exercise production data or live billing.

## Changes made

| Finding | Resolution |
| --- | --- |
| The connection overlay could cover provider choices. | The menu portal now sits above the overlay. A phone-size test selects a lower item and checks the chosen model. |
| Hover and keyboard focus expanded compact navigation over the embedded CMS. | The embedded dashboard keeps its rail width until the user toggles it. Regular dashboard navigation retains hover expansion. |
| A form value or link destination could change after the agent read the page. | The client compares the original control, field value, URL and link destination before acting. Field comparisons stay in the browser. |
| The agent could report completion for an old page after navigation. | The client rejects responses when the document or address changes during planning, including completion responses. |
| Headings containing inputs or private field labels could enter the model context. | The dashboard filters these headings before truncation and excludes private controls. Free text in other labels may still contain personal information. |

## Boundaries and remaining risks

- Dashboard actions use the signed-in session. The browser address bar accepts local dashboard and studio routes only. History is local to the preview and reopens URLs. Unsaved form state can be lost when navigating.
- The provider can receive visible labels, status messages, project content and chat. Review the content before connecting a provider. The connection cookie contains an encrypted credential bound to the account for 90 days. Disconnect removes the browser copy. Revoke a compromised credential with its provider.
- The provider interprets visible results. A clicked control alone cannot establish that a payment, deployment or domain change completed. For higher assurance, add operation-specific readback from the corresponding authenticated APIs.
- A draft save and a live settings update are separate requests. An earlier success can persist if a later request fails. Verify the current settings before retrying. Consider separate per-operation receipts and retry controls.
- Test against a staging account before rollout, including different membership roles, slow saves and credential expiry.

## Reproduce

Run `npm run typecheck`, `node_modules/.bin/tsx --test tests/agent.test.ts` and `node --test --test-concurrency=1 tests/agent-canvas.browser.cjs tests/agent-connection.test.cjs tests/agent-provider.test.cjs tests/dashboard-agent.browser.cjs`.
