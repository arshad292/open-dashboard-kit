# Review a CSV export change

## Review evidence

Read the diff and run the smallest reproducer, then the relevant browser flows. Verify artifact and lockfile inputs. Check URLs, server authorization boundaries, untrusted input, dependencies, and licenses.

## Release review

Verify installed package exports from a clean consumer outside the monorepo and track the exact release commit. Check keyboard regression and document remaining risks without inflating test coverage.

## Worked acceptance test

A regression exports all records even after selecting a status and hiding a column. Trace scope through filter, sort, pagination and export. Assert exported rows match all selected records across pages, in order, with visible columns only. Inspect generated CSV bytes.

Exercise the default view, a changed scope, and a recovery path. Try an empty result, a formula-like cell with leading whitespace, a quoted multiline customer, and a negative numeric value. Save a concise reproduction with the viewport or fixture and the expected result.

## Review

- Adversarial source data stays inert in CSV.
- The installed tarball resolves runtime and type exports.
- Every release claim points to a reproducible check.
