# ATS recruiting workspace

Requires Node 20+.

```powershell
npm install
npm run dev
```

The applicant workspace reads a Google Sheet on the server and maps its columns into candidate profiles. Copy `.env.example` to `.env` and set `GOOGLE_SHEETS_ID` and `GOOGLE_SHEETS_GID` for your sheet. `.env` is ignored by Git and must not be committed. The source sheet contains candidate contact information.

The role switcher is a demo, not authentication. Applicant details are sent to the browser for display, and review ratings/archive state are saved in that browser only. Requisitions and openings also use browser-local storage. Do not deploy this prototype publicly until the spreadsheet is access-restricted and real authentication/authorization is in place.

Run the Svelte/SvelteKit diagnostics with `npm run check` and create a production build with `npm run build`.
