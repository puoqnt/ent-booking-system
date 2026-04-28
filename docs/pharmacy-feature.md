# Pharmacy & Medicine Management Feature

## Overview
The Pharmacy module manages the clinic's medicine inventory and the dispensing process. It is integrated with the Medical Record module to allow doctors to prescribe medicines directly from a standardized catalog.

## Core Components

### 1. Medicine Catalog (`Medicine`)
- Stores detailed information about each medication.
- **Fields**:
  - `name`: Brand name.
  - `genericName`: Active ingredient.
  - `usageRoute`: Normalized (lowercase) usage route (e.g., "uống", "nhỏ tai").
  - `category`: Linked to a `Category` for grouping.
  - `price`: Retail price for billing.
  - `stockQty`: Current quantity in stock.
  - `minStockQty`: Threshold for low-stock alerts.

### 2. Categories (`Category`)
- Groups medicines into logical types (e.g., Antibiotics, Analgesics).
- Facilitates filtering in the admin UI and doctor's prescription form.

### 3. Prescriptions (`PrescriptionItem`)
- When a doctor completes a medical record, they add `PrescriptionItem` records.
- Each item snapshots the `unitPrice` at the time of prescription to ensure billing consistency even if the catalog price changes later.

## Workflows

### Inventory Management (Admin)
1. **Adding Medicines**: Admin adds new medicine entries via `/admin/medicines`.
2. **Stock Tracking**: The system highlights medicines with `stockQty <= minStockQty` in red.
3. **Search**: Search-as-you-type is enabled for quick medication lookup by name or active ingredient.

### Prescription & Dispensing
1. **Doctor Action**: During a consultation, the doctor selects medicines from the catalog. The `usageRoute` is automatically suggested but can be overridden.
2. **Medical Record Finalization**: Saving the medical record creates the prescription.
3. **Admin Dispensing**:
   - The admin/pharmacist views the "Pending Dispensing" list.
   - Upon confirmation, the system:
     - Marks the record as `isDispensed`.
     - Decrements the `stockQty` of each medicine in the prescription.
     - Logs the `dispensedById` and `dispensedAt` timestamp.

## Business Rules
- **Lowercase Normalization**: `usageRoute` is always converted to lowercase to prevent duplicates like "Uống" and "uống".
- **Stock Validation**: (Optional/Future) Prevent finalizing a prescription if stock is insufficient, or alert the admin during dispensing.
- **Transaction Safety**: Dispensing updates (status + stock decrement) are performed within a database transaction.
