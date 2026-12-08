# Security policy

Report vulnerabilities privately using GitHub's **Report a vulnerability** option if enabled. If it is unavailable, ask for a private reporting channel in an issue without posting vulnerability details. Include the affected version, impact, and enough information to reproduce the issue safely. Use fictional data and redact account and credential details.

Security fixes target the current minor release. The maintainers may backport a fix when impact and capacity justify it. Review the [compatibility policy](docs/public-api.md) before upgrading.

## Data and deployment boundaries

The demo uses fictional data. The builder validates and limits configuration and dataset imports. React renders imported fields as text. The generated TSX uses serialized literals and the CSV export neutralizes spreadsheet formulas. The hosted builder keeps edits in browser storage. Keep sensitive records out of demo imports and prompts.

Use trusted endpoints and server-side authentication and authorization for real records. The built-in adapters fetch bounded JSON with credentialless requests, explicit response formats, and a timeout. Any headers supplied by browser code should be public. Use a same-origin server route for private credentials, and verify Supabase Row Level Security when using browser publishable keys. Treat application plugins as trusted React code.

The release pipeline runs npm advisory checks on the committed lockfile. Dependabot and CodeQL provide additional monitoring. Refer to the [validation report](docs/validation.md) for checked cases and remaining scope.
