# Contributing to Open Dashboard Kit

Start with Node.js 22 or later, `npm ci`, and `npm run dev`. Read the [architecture](docs/architecture.md) and run the [validation commands](docs/validation.md) relevant to what changed.

## A good first contribution

The [clean-install troubleshooting walkthrough](https://github.com/arshad292/open-dashboard-kit/issues/3) is an open starter task with reproducible acceptance criteria.

- Add a regression assertion for the 360 px mobile layout of a template that is not covered yet. Record the actual overflow or focus behavior you checked.
- Extend one skill's reference with a small input fixture and expected output. Run `npm run skills:sync` and `npm test` before opening the pull request.
- Try the npm archive or a shadcn item in a clean React project. If you hit a setup issue, contribute a reproduction and a focused troubleshooting update.
- Add a test for an invoice or shipment at its exact deadline. State the as-of time and the expected metric in the test name.

Check existing issues and pull requests first so work can be shared without duplication. For a larger architectural change, start with the use case, expected behavior, and trade-offs.

## Contribute an integration

Use fictional data and include loading, empty, success, and retry behavior. The [integration guide](docs/integrations.md) defines accepted formats and explains how to leave private credentials on the server. Use the [public API policy](docs/public-api.md) to assess changes to exports and dashboard schema. Run the full release checks when changing a package entry, registry item, schema, or installer.

## Open a pull request

Keep the patch focused and describe what a developer can now do. Include the exact tests run, and attach a browser recording or screenshot when the UI changed. Preserve public exports and avoid generated registry output in Git. Edit canonical skill files before syncing mirrors. Never include real credentials or production data.

Follow the [Code of Conduct](CODE_OF_CONDUCT.md). Report private security findings using [SECURITY.md](SECURITY.md).
