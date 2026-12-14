# Design — <Feature Name>

- **Status:** Draft
- **Requirements:** ./requirements.md (must be Approved)
- **API contract:** ./api.openapi.yaml
- **Author:** architect-agent · **Approver:** <you>

## 1. Overview
<How the feature fits into the existing ESS app and the host.>

## 2. Routes & components (Angular 20 standalone)
| Route (under `/self-service`) | Component | Guard / permission | Lazy? |
|-------------------------------|-----------|--------------------|-------|

## 3. NgRx
| Piece | Name | Notes |
|-------|------|-------|
| Feature key | | |
| State shape | | |
| Actions | | |
| Effects | | |
| Reducer | | |
| Selectors | | |

## 4. Services
| Service | Method | HTTP | Endpoint | Maps to AC |
|---------|--------|------|----------|------------|

Mock → API switch: <how mock data is replaced>.

## 5. Permissions
| Permission key | Where checked | Granted to |
|----------------|---------------|-----------|

## 6. Module Federation (`webpack.config.js`)
- Exposes changes: <none / list>
- Shared (must stay `singleton: true`): <list any new>
- Host changes needed (menu, route, manifest): <none / list>

## 7. i18n keys
| Key | en | km |
|-----|----|----|

## 8. Backend (Spring Boot)
| Endpoint | Controller | Service | Entity / table |
|----------|-----------|---------|----------------|

## 9. Files to create / change
| Repo | Path | Create / Change |
|------|------|-----------------|

## 10. Risks & open questions
- [ ] <…>
