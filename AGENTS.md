# Afterimage engineering rules

- Keep the root `src/` as the Ansofra CQRS backend; do not create `src/modules` or `apps/api`.
- Commands mutate, queries read, and their files contain their use cases directly. Do not add handler layers.
- Put persistence behind repositories, external dependencies behind interfaces, and validation at boundaries.
- Keep configuration, constants, enums, errors, permissions, and public contracts centralized.
- Use explicit dependency injection and preserve tenant context through every boundary.
- Keep the pure TypeScript engine independent of HTTP, AWS, Next.js, and database code.
- Keep handwritten source files below 250 lines and functions focused.
- Never claim deletion or security guarantees beyond the systems and paths actually verified.
- Synthetic data only. Do not add real personal information or secrets.
- All checks must run in GitHub Actions. Do not run tests, builds, or type checks on the developer machine.
