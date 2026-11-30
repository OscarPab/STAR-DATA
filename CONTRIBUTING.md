# Contributing to StarSpectra

We welcome contributions from astrophysicists, students, educators, and scientific software developers!

## How to Contribute

1. **Report Bugs or Scientific Discrepancies**: Open an issue at [github.com/OscarPab/STAR-DATA/issues](https://github.com/OscarPab/STAR-DATA/issues) with a clear description, affected star or spectrum file, expected physical result, and references (DOI/Bibcode).
2. **Propose Features or New Benchmark Stars**: New entries in `src/utils/starDatabase.ts` must include numeric physical parameters, uncertainties where available, and peer-reviewed bibliographic references.
3. **Submit Pull Requests**:
   - Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
   - Keep astrophysical algorithms decoupled inside `src/physics/` with full TypeScript types and JSDoc equations.
   - Add unit tests and physical validation checks in `tests/`.
   - Ensure all checks pass before opening a PR:
     ```bash
     npm run typecheck
     npm test
     npm run build
     ```

## Code & Scientific Standards

- Follow SI and IAU 2015 Resolution B3 conventions (`src/physics/constants.ts`).
- Clearly distinguish air vs. vacuum wavelengths when adding lines to `src/physics/atomicLines.ts`.
- Propagate measurement uncertainties wherever analytical or numerical estimates are feasible.
- Preserve attribution and the `BSD-3-Clause` license notice in all derivative works.
