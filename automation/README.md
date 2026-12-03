# Playwright automation

## Run
```bash
cd automation
npm install
npx playwright install chromium
cp .env.example .env     # point BASE_URL / API_URL at the running app
npm test
```

## Layout
| Path | Purpose |
| --- | --- |
| `tests/smoke/` | Is the app up |
| `tests/e2e/` | Browser tests, backend mocked with `mockApi` |
| `tests/api/` | HTTP tests against the real backend |
| `pages/` | Page objects, one per screen |
| `fixtures/test.ts` | `test` and `expect`, always import from here |
| `utils/` | Environment and API mocking helpers |

## Conventions
- Name ticket specs `<ticket-key>-<topic>.spec.ts`, for example `shop-140-column-sorting.spec.ts`.
- Put the ticket key in the `test.describe` title.
- Prefer `getByRole`, `getByLabel`, `getByPlaceholder` and `getByText` over CSS selectors.
- UI tests must mock every backend call. Unmocked calls are blocked and fail the test.
- API tests run against a real server, so they must not create or change data there.

## Automated test pull requests
For each pull request, BrainBuilder can open a second pull request from
`automation/pr-<number>-<ticket>` into the original branch, containing tests for
that ticket. Review and run them before merging: they are AI-generated.
