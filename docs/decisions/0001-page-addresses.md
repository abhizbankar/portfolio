# 0001: Page addresses are folders

## Context

The service pages and case studies needed addresses of their own, so each can rank for its own searches. The site has no build step, runs on Vercel, and is tested locally on Python's static server.

## Decision

Each page is a folder holding an `index.html`, such as `/services/automation/index.html`, served at `/services/automation/`. Pages in folders use root-relative paths. `case-studies.html` stays as a small page that sends old `?project=` links on, with a script and a meta refresh.

## Consequences

- Clean addresses with no Vercel setting, and the same behaviour locally and live, so the check covers them.
- The redirect runs in the browser, not on the server. It can be tested here, and Google follows it, but it is not a true 301.
- Every page still carries its own nav and contact block. The check fails if they drift apart.
