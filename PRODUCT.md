# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

SvelteKit migration requested; the current app is Svelte 5 + Vite.

## Users

The existing prototype exposes Recruiter, Hiring Manager, and Recruitment Manager role modes. The primary real-world user and permissions model are not yet confirmed.

## Product Purpose

Provide a recruitment workspace for reviewing applicants and managing job requisitions and openings.

## Capabilities and Constraints

- The existing requisition and opening workflows, role switcher, and browser-local persistence must remain available.
- The role switcher is a demo, not authentication.
- Applicant records come from the user-provided Google spreadsheet. Its current columns are `FullName`, `Email`, `Phone`, `LinkedIn`, `YearsOfExperience`, `QualificationRate`, `QualificationDescription`, `submittedAt`, and `formMode`; no schema change is required for the review screen.
- The spreadsheet is shared for anyone with its link. Candidate records must not be copied into checked-in source files, and this prototype must not be deployed publicly without real authentication and restricted spreadsheet access.

## Evidence on Hand

- Applicant-review reference image supplied in the conversation.
- Candidate data source is configured outside version control using `GOOGLE_SHEETS_ID` and `GOOGLE_SHEETS_GID`.

## Product Principles

- Keep applicant review and existing recruiting workflows connected.
- Preserve the source spreadsheet as the authority for candidate records.
- Never present demo role switching as real authentication.
- Do not duplicate candidate records in checked-in files or expose them through an unauthenticated deployment.
