# Dashboard and visual editor UI

Source map for future edits. Paths below are relative to `src/builder`. Values describe base rules. Check the last matching selector, active mode and media queries before copying a value.

## Find the screen

| Surface | Entry points | Styles |
| --- | --- | --- |
| /dashboard and /dashboard/[siteId] | DashboardServer resolves data and panel, Dashboard renders overview, WorkspaceFrame owns navigation, account, search and mobile drawer | workspace.css, preferences.css, dashboard.css, overview.css |
| Project tools | DashboardPanel, ProjectPanel, ProjectAnalytics, ProjectStudio | project-panel.css, analytics-controls.css, project-studio.css |
| Website settings | components/Settings/SettingsLayout, SettingsSidebar, builder/websiteSettings.ts and ProjectPanel for page settings | components/Settings/website-settings.css, project-panel.css |
| Account and marketplace | app/dashboard/account and marketplace routes under src, WorkspaceFrame, AccountSettings, Marketplace | account/account.css, account/tutorials.css, preferences.css, marketplace.css |
| Documentation editor and write access | Studio Layers, guideBlocks, guideLayout, nativeGuide, guidePresets, GuideTemplates, GuidePart, CanvasSheet, controls, app/prototype/docs/Reader, components/Settings/WriteKeys, siteKeys, contentWrite | native-guide.css, guide-skins.css, app/prototype/docs/guide.css |
| Sites API and published documentation | ProjectStudio, components/Settings/ApiPlayground, components/Settings/playgroundRequest, writeGuide, siteApiGuide, app/prototype/docs/Reader, contentV2, contentGateway | app/prototype/docs/guide.css |
| Publish review and draft revert | DashboardPublish, DraftReview, draftDiff, draftCredits, repository | dashboard-publish.css |
| Dashboard preview and shared links | DashboardPreview, SharePreview, PreviewLinks | preview-ui.css |
| /prototype/[siteId]/[studio]/… | studios.ts defines names and studioPath, Studio.tsx selects the shell, useWorkspace and useDocumentActions manage data and actions | studio.css, studio-next.css, studio-motion.css, studio-dialog.css, writer-sidebar.css |
| Editor preview | SitePreview handles size and zoom. DashboardPreview has a separate toolbar and page picker | Inspect the pv- and pr- selectors respectively |

Some nested /dashboard routes have their own layouts or redirect to Studio. Trace the route before editing shared styles.

## Dashboard

- Start with WorkspaceFrame and its .ws-head, .ws-nav and .ws-main. Keep navigation mounted across section changes. Fit the sidebar before paint. Check compact mode, short windows and the mobile drawer.
- The .ws base uses Geist Sans at 14px, a dark outer frame and semantic variables --paper, --ink, --subtle and --line. The base navigation uses 34px minimum height and 10px corners. Check preferences.css for dark mode and overrides. --blue aliases --purple in the base theme.
- Reuse WorkspaceSelect for keyed options, ActionMenu for actions and useConfirmation for review. Check portal styles separately. The .ws-options popup carries its own data-mode. Use Preferences, useText, Ui and el.json for language support.
- For long page names show the path separately. Keep menus within the viewport and scroll the list. Check duplicate titles, Greek text, keyboard focus, Escape and selection inside a dialog.

## Studio

- Studio composes .ms with .fr for design, .wp for writing or .ms-hub for the hub. Scope editor changes to the intended branch. The .fr base uses #111, --field #242424, --line #252525, --muted #a5a5a5 and --blue #0099ff. Inspect component rules for orange actions and active states.
- The design workspace starts with two --rail columns around a flexible canvas. Base type scales from 11px to 13px. Check .ms-left, .ms-right, sticky tabs and the canvas at narrow widths.
- For properties begin with Field, Inspector and Settings in controls.tsx. Follow StylePanel, InspectorSize, SiteLayerControls, FontPicker and ShadcnInspector for specialized inputs. BuilderSelect accepts option children and resolves the enclosing dialog for its menu. Use StudioDialog and StudioNotice for editor feedback.
- For insertion and selection trace InsertLibrary, BlockLibrary, CanvasMenu, CanvasSelection, useCanvasCamera and LiveCanvas. For animation trace MotionPanel, AnimationStudio, TimelineSurface, timeline.ts and motionCatalog.ts.
- For rendered content follow Sheet in view.tsx, site.css, responsiveSite.tsx, Registry and siteLayers.ts. Check preview and published output when editing these. The shadcn catalog describes components authors can put on a site. See [shadcn usage](shadcn-usability.md) and [editor audit](visual-editor-audit.md).

For changes to visible actions, routes or capabilities follow the agent synchronization and test instructions in the repository AGENTS.md.
