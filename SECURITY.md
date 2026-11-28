# Security

Do not report security issues in a public GitHub issue.

Send a private report to the repository maintainers with:

- affected version and environment,
- reproduction steps,
- impact assessment,
- proposed mitigation, if available.

Never include production credentials or customer data in reports.

Provider API keys must be stored server-side. A browser variable such as
`NEXT_PUBLIC_*` is public and is not a secure place for an AI provider key.
