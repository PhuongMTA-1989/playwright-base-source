# Architecture

## Layers

1. `tests/`: test scenarios (E2E/API)
2. `fixtures/`: reusable test context and dependencies
3. `pages/`: page objects for UI flows
4. `services/`: API/data/business helpers
5. `core/`: shared automation primitives
6. `config` + `types` + `utils`: support modules

## Design Rules

- Keep selectors and page actions inside page objects.
- Keep cross-flow logic in services.
- Keep tests focused on assertions and scenario intent.
- Keep fixtures small and composable.
