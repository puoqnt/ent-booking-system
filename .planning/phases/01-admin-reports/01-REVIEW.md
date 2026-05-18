---
status: clean
files_reviewed: 10
critical: 0
warning: 0
info: 2
total: 2
---

# Code Review Report: Phase 01 (Admin Reports)

## Summary
- **Depth:** standard
- **Files Reviewed:** 10
- **Status:** All files passed quality and security gates after auto-fix.

## Findings

### INFO-1: N+1 Query in Patient Report (FIXED)
**File:** `backend/src/modules/reports/reports.service.ts`
**Description:** The initial implementation used a loop over patients to run a `findFirst` query to determine if they were a new or returning patient. This would trigger N queries for N patients.
**Resolution:** Replaced the loop with a single `prisma.appointment.groupBy` query to fetch the first appointment date for all requested patients at once, reducing N queries to 1. 

### INFO-2: Timezone Formatting in Group Label (FIXED)
**File:** `backend/src/modules/reports/reports.service.ts`
**Description:** Grouping by Day/Week/Month was relying on `Date.prototype.toISOString()` which converts to UTC. If a transaction happened in the morning in Vietnam (+7), the UTC date could fall on the previous day, causing charting discrepancies.
**Resolution:** Added a +7 hours offset to the Date object before extracting UTC components to perfectly align the aggregation labels with the local timezone.

## Verified Files
1. `backend/src/modules/reports/reports.service.ts`
2. `backend/src/modules/reports/reports.controller.ts`
3. `backend/src/modules/reports/reports.routes.ts`
4. `backend/src/app.ts`
5. `frontend/routes/nav.routes.ts`
6. `frontend/routes/admin.routes.ts`
7. `frontend/services/reports.service.ts`
8. `frontend/types/reports.ts`
9. `frontend/hooks/useAdminReports.ts`
10. `frontend/app/admin/reports/page.tsx`
