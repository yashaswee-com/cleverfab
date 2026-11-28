# Contributing

1. Fork the repository and create a focused branch.
2. Install dependencies with `npm install`.
3. Run `npm run dev` to exercise the local demo.
4. Add or update focused tests for behavior changes.
5. Run:

   ```bash
   npm run type-check
   npm run lint
   npm test
   npm run build
   npm run build:package
   npm pack --dry-run
   ```

6. Open a pull request that explains the user problem, the chosen approach,
   and how the change was verified.

Keep public APIs backward compatible unless a major version is planned. Do not
commit provider keys, customer data, generated `dist` files, or unrelated
formatting changes.
