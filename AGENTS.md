## Visual Builder and dashboard agent maintenance

For dashboard and editor styling or component reuse, see [the UI source map](docs/dashboard-editor-ui.md).

Whenever a Builder or dashboard capability changes, update the in-app agent in the same change.
- Reuse the runtime catalogs in src/builder/agentGuide.ts. Update the action schema, planner, execution, review and prompt together for new tools. Do not advertise a feature until its executor exists.
- Keep dashboard routes and visible controls in src/builder/dashboardActions.ts and the dashboard agent prompt synchronized. Keep project context bounded and exclude secrets.
- For motion changes check timeline.ts, motionCatalog.ts, preset import/export and the responsive preview checks. Preserve the review step for invitations, public posts, generated scripts and destructive changes.
- Extend tests/agent-capabilities.test.ts and run the agent and studio suites. Check prompt size against the smallest supported context window.
