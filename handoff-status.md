# Government Service Portal — Handoff Status and Next Actions

## 1) Current status

### Backend
- The backend already exposes the core service-management APIs in [backend/src/main/java/com/example/backend/controller/GovernmentServiceController.java](backend/src/main/java/com/example/backend/controller/GovernmentServiceController.java):
  - `GET /api/v1/services`
  - `GET /api/v1/services/active`
  - `GET /api/v1/services/inactive`
  - `GET /api/v1/services/{id}`
  - `POST /api/v1/services`
  - `PUT /api/v1/services/{id}`
  - `DELETE /api/v1/services/{id}`
  - `PATCH /api/v1/services/{id}/activate`
- Service creation and version building are implemented in [backend/src/main/java/com/example/backend/service/GovernmentServiceService.java](backend/src/main/java/com/example/backend/service/GovernmentServiceService.java).
- The backend supports multi-step form configuration and field options, and it already transforms service data into response DTOs.

### Frontend
- Citizen service list is wired to the active service API through [frontend/services/government-service/hooks/useGovernmentServices.ts](frontend/services/government-service/hooks/useGovernmentServices.ts) and [frontend/services/government-service/api/government-service.api.ts](frontend/services/government-service/api/government-service.api.ts).
- The citizen application form page is present at [frontend/app/dashboard/citizen/service/[id]/apply/page.tsx](frontend/app/dashboard/citizen/service/[id]/apply/page.tsx), and it dynamically tries to build a form from the service’s configured steps.
- The admin form-builder page is in [frontend/app/dashboard/admin/page.tsx](frontend/app/dashboard/admin/page.tsx), and it already supports creating/editing service steps and fields.

## 2) Verified issues and blockers

### A. Validation JSON is too technical for a non-technical admin
- In the admin form-builder, `validationConfig` is kept as a raw JSON string in the field form state. This is visible in [frontend/app/dashboard/admin/page.tsx](frontend/app/dashboard/admin/page.tsx).
- The backend also accepts/serializes this as a generic JSON field via the service field entity and request DTOs, which makes the UX confusing for admin users.
- Root issue: the UI exposes a raw JSON editor instead of friendly field settings such as:
  - required / optional
  - minimum/maximum length
  - min/max value
  - pattern / regex
  - email / phone format
  - custom validation hint text
- Recommended fix: replace the raw JSON textarea with a structured rule editor and convert it to the backend schema on submit.

### B. Select options only support a single select mode
- In [frontend/app/dashboard/admin/page.tsx](frontend/app/dashboard/admin/page.tsx), field options are handled as one plain comma-separated input, not as a reusable multi-option editor.
- The backend supports `SELECT` and `RADIO` field types, but the UI is not designed to support multiple selection patterns or rich option management such as:
  - multiple option rows
  - add/remove option
  - reorder options
  - label/value handling
  - placeholder/default selection
  - multi-select / checkbox list variants
- Root issue: the schema is partly implemented, but the admin builder still treats option management as a single text field rather than a proper field configuration panel.

### C. Final review/preview step is not designed properly
- The citizen application page auto-adds a final “Review & submit” step when the service definition does not already include one in [frontend/app/dashboard/citizen/service/[id]/apply/page.tsx](frontend/app/dashboard/citizen/service/[id]/apply/page.tsx).
- However, the current code does not build a proper review screen that clearly summarizes the values from previous steps. It mostly uses the raw field list and generic validations.
- Root issue: the last step is generated mechanically, not designed as a user-friendly confirmation summary.
- Recommended fix: create a dedicated review step component that:
  - shows values from all earlier steps grouped by step heading
  - displays a clean human-readable summary
  - adds edit back links for each step
  - shows file names and uploaded doc labels separately
  - includes a final submit confirmation state

### D. Citizen cannot apply to custom forms because route and service lookup are inconsistent
- The citizen service list page in [frontend/app/dashboard/citizen/service/[id]/page.tsx](frontend/app/dashboard/citizen/service/[id]/page.tsx) links to `/service/{id}/apply`, but the actual application page lives under `/dashboard/citizen/service/[id]/apply`.
- The route mismatch produces broken navigation and “not found” behavior.
- This is a primary blocker for applying to newly created custom services.

### E. Not all buttons and links are routed to real pages
- There are multiple broken or static links across the app, including:
  - [frontend/app/dashboard/citizen/page.tsx](frontend/app/dashboard/citizen/page.tsx) uses `/services` paths that do not resolve to a valid app route.
  - [frontend/app/page.tsx](frontend/app/page.tsx) contains static service links such as `/services/resident-id`, `/services/birth-certificate`, etc., which are non-dynamic and not connected to the DB.
  - [frontend/app/dashboard/citizen/service/[id]/page.tsx](frontend/app/dashboard/citizen/service/[id]/page.tsx) has the wrong apply link.
- Root issue: a lot of the navigation is still hardcoded or generic placeholder routing instead of dynamic route generation from actual DB-backed services.

### F. Citizen pages are not fully dynamic from database-backed services
- The app does have DB-backed active service fetch logic, but static route references still exist and some screens are not using the dynamic service catalog reliably.
- This means the portal is still partly mock/static rather than being truly service-driven from the database.

## 3) What is missing and should be done next

### Priority 1 — Fix broken citizen flow
1. Correct all dynamic route paths for service cards and button navigation.
2. Ensure every service listed to citizens is loaded from the active service API.
3. Ensure `/dashboard/citizen/service/[id]/apply` resolves correctly for any DB service ID.
4. Add a safe empty state for service not found / service unavailable.

### Priority 2 — Rebuild the admin form UX
1. Replace raw JSON validation with a friendly configuration UI.
2. Add a proper multi-option editor for `SELECT`, `RADIO`, and `CHECKBOX`-style choices.
3. Add step-by-step field editing with clearer labels and hints.
4. Validate required fields and duplicates before save.

### Priority 3 — Rework the review/preview step
1. Create a dedicated review summary component.
2. Group values by step and display them in readable form.
3. Allow back-navigation to each earlier step.
4. Show a final summary before submission with confirmation wording.

### Priority 4 — Finish service-driven frontend consistency
1. Remove or replace hardcoded static service links.
2. Ensure every “Explore services” / “Apply now” action uses dynamic database-backed service routes.
3. Check all dashboard buttons and landing-page CTAs for valid pages.

### Priority 5 — Add validation and regression testing
1. Add backend tests for form creation of steps and fields.
2. Add tests for duplicate keys, invalid validation payloads, and field option validation.
3. Add frontend tests for route correctness and dynamic service rendering.

## 4) Recommended implementation order

1. Fix route mismatches and citizen apply flow.
2. Replace raw validation JSON with structured form config.
3. Improve select option editor and multi-option support.
4. Create a dedicated review summary step.
5. Replace remaining static service links and CTA buttons.
6. Add tests and smoke checks before release.

## 5) Short handoff summary

The project is partially complete: the backend API and DB-backed service model are already in place, and the admin/citizen flows are largely scaffolded. The biggest remaining work is not a backend data model issue; it is a product/UX flow issue. The most urgent fixes are the broken citizen route flow, the confusing validation editor, the incomplete option editor, and the missing custom review summary page.

## 6) Best next assistant prompt to continue

“Continue from the handoff status in this repo. Fix the broken citizen service routing and dynamic service fetch flow first, then rebuild the admin field configuration UX to replace raw validation JSON and improve select option management, and finally implement a proper review/summary step before application submission. Keep changes minimal and validate with the relevant backend/frontend tests.”
