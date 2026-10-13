# Phase 4 — Backend & Database Architecture

## 1. Phase Overview

**Project:** Accommodation Booking System
**Current Phase:** Phase 4 — Backend & Database
**Previous Phases:**

* Phase 1 — Architecture ✅
* Phase 2 — User Frontend ✅
* Phase 3 — Admin Dashboard ✅
* Phase 4 — Backend & Database ⏳

The React + TypeScript frontend and Admin Dashboard have been implemented using mock/local data.

The next objective is to establish the real backend using:

* Laravel
* PostgreSQL
* REST API
* Laravel Authentication / Authorization
* Database migrations
* Eloquent Models
* Business logic
* Validation
* Booking availability logic
* Pricing and promotion logic
* Payment records
* Admin management APIs

The backend must become the authoritative source of truth for all important business rules.

---

# 2. Existing Project State

According to the current project state, the frontend has completed:

* React + TypeScript + Vite
* Tailwind CSS v4
* React Router
* TanStack Query
* date-fns
* Canonical TypeScript types
* User Frontend
* Admin Dashboard
* Admin Authentication UI
* Booking Management
* Booking Calendar
* Accommodation Management
* Unit Management
* Guest Management
* Payment Management
* Pricing & Promotion
* Reports
* Settings

The current application still uses mock data and has no real backend integration.

The current Admin Authentication is also still mock-based.

Backend integration is explicitly still pending.

---

# 3. Backend Technology

## 3.1 Required Stack

Use:

```text
Laravel
PostgreSQL
REST API
Eloquent ORM
Laravel Validation
Laravel Authentication
Laravel Authorization
Laravel Migrations
Laravel API Resources
```

Frontend:

```text
React
TypeScript
TanStack Query
```

Architecture:

```text
React + TypeScript
        │
        │ HTTP / REST API
        ▼
Laravel Backend
        │
        ├── Authentication
        ├── Authorization
        ├── Booking Logic
        ├── Availability
        ├── Pricing
        ├── Promotion
        ├── Payment
        ├── Reporting
        └── Admin Management
        │
        ▼
PostgreSQL
```

---

# 4. Backend Responsibility

Laravel must become the authoritative source for:

* Authentication
* Authorization
* Accommodation data
* Unit data
* Guest data
* Booking data
* Availability
* Booking conflict validation
* Pricing
* Promotions
* Payment records
* Booking status transitions
* Payment status transitions
* Admin settings
* Reports
* Audit-sensitive operations

React must NOT be the final authority for:

* Whether a unit is available
* Whether a booking can be created
* Final booking price
* Payment state
* Authorization
* Booking status transitions

Frontend calculations may be used for UX previews, but Laravel must recalculate and validate important values.

---

# 5. Core Business Model

The accommodation structure is:

```text
Accommodation / Property
        │
        ├── Unit
        ├── Unit
        └── Unit
```

Example:

```text
Private Room / Modern Studio
    ├── Unit 101
    └── Unit 102

Villa
    └── Villa A

Student Accommodation / Dormitory
    ├── Room A
    └── Room B
```

The booking relationship is:

```text
Guest
   │
   ▼
Booking
   │
   ▼
Unit
   │
   ▼
Accommodation
```

Important rule:

> 1 booking = 1 accommodation unit.

A booking must reference exactly one unit.

---

# 6. Core Database Entities

The initial database architecture should support the following entities.

```text
users
accommodations
units
guests
bookings
payments

pricing_rules
promotions
promotion_usages

settings

audit_logs
```

Additional tables may be introduced only when justified by an actual business requirement.

Do not create unnecessary tables simply because they may be useful in the future.

---

# 7. Database Relationship Overview

Recommended initial relationship:

```text
users
  │
  └── admin/staff authentication

accommodations
  │
  └── hasMany units
             │
             └── hasMany bookings
                          │
                          ├── belongsTo guest
                          ├── has payment(s)
                          └── may use promotion

pricing_rules
  │
  └── applies to unit/property according to rule design

promotions
  │
  └── hasMany promotion_usages

bookings
  │
  ├── belongsTo guest
  ├── belongsTo unit
  ├── hasMany payments
  └── may belong to promotion

audit_logs
  │
  └── records important administrative actions
```

---

# 8. Accommodation Table

## Table

```text
accommodations
```

This represents a property/accommodation type managed by the Admin Dashboard.

## Required conceptual fields

```text
id
name
type
description
location
status
images
amenities
created_at
updated_at
deleted_at
```

Potential type values:

```text
private_room
villa
student_accommodation
```

The exact database representation may be:

* PostgreSQL enum
* string with Laravel validation
* dedicated lookup table

Prefer a maintainable approach that works well with Laravel migrations and future additions.

Do not hard-code the three accommodation types in too many places.

---

# 9. Unit Table

## Table

```text
units
```

A unit represents the actual bookable accommodation inventory.

Examples:

```text
Unit 101
Unit 102
Villa A
Dorm Room A
```

## Required conceptual fields

```text
id
accommodation_id
name
description
capacity
nightly_rate
status
images
amenities
created_at
updated_at
deleted_at
```

Relationship:

```text
Accommodation
    hasMany
Units

Unit
    belongsTo
Accommodation
```

Important:

A unit is the actual inventory that can be booked.

The accommodation/property is a grouping or property definition.

---

# 10. Guest Table

## Table

```text
guests
```

Guests are customers who make or are associated with bookings.

Conceptual fields:

```text
id
first_name
last_name
email
phone
country
notes
created_at
updated_at
deleted_at
```

The exact guest identity fields should be confirmed before migration.

Guest records must support:

* User booking
* Admin-created guest
* Booking history
* Contact information
* Staff notes
* Guest reporting

The Admin Dashboard already expects guest history and cumulative booking/payment information to be available.

---

# 11. Booking Table

## Table

```text
bookings
```

This is the central table of the application.

A booking represents exactly one unit reservation.

Conceptual fields:

```text
id
booking_reference
guest_id
unit_id

check_in
check_out

guests_count

nightly_rate_snapshot
number_of_nights
subtotal

discount_amount
tax_amount
total_amount

promotion_id

status
payment_status

guest_notes
internal_notes

created_at
updated_at
cancelled_at
```

The exact financial fields must be finalized during schema design.

---

# 12. Booking Reference

Every booking should have a human-readable unique reference.

Example:

```text
BK-20260926-0001
```

The database must enforce uniqueness.

Frontend must never be responsible for guaranteeing uniqueness.

Laravel/backend must generate or validate booking references.

---

# 13. Booking Date Rules

The application uses:

```text
check_in
check_out
```

Dates use:

```text
YYYY-MM-DD
```

The existing frontend architecture defines the booking overlap rule as:

```text
existingCheckIn < requestedCheckOut
AND
existingCheckOut > requestedCheckIn
```

This rule must be preserved in the backend.

Example:

```text
Existing booking:
10 Sep → 12 Sep

Requested:
12 Sep → 14 Sep
```

This does NOT overlap.

Therefore the unit may be available for the new booking on 12 Sep.

---

# 14. Check-out Rule

The check-out date is not considered an occupied night.

Example:

```text
Check-in:
10 Sep

Check-out:
12 Sep
```

Occupied nights:

```text
10 Sep
11 Sep
```

Number of nights:

```text
2
```

Not:

```text
3
```

Backend pricing and availability logic must follow this rule consistently.

---

# 15. Double Booking Prevention

Availability must be validated on the backend.

The frontend availability result is not sufficient.

Booking creation must:

1. Validate the unit exists.
2. Validate the unit is operational/bookable.
3. Validate check-in/check-out dates.
4. Validate number of nights.
5. Check overlapping bookings.
6. Exclude bookings that are not relevant to occupancy according to their status.
7. Calculate the authoritative price.
8. Apply valid promotion rules.
9. Create the booking safely.
10. Return the confirmed booking.

The implementation must consider concurrent requests.

Do not rely solely on:

```text
Frontend availability check
→ POST booking
```

because two users could attempt to book the same unit at approximately the same time.

The final protection must exist at the backend/database transaction level.

---

# 16. Booking Status

The existing project defines these booking statuses:

```text
pending
confirmed
cancelled
checked_in
checked_out
no_show
```

Do not introduce additional statuses without a business requirement.

Backend should control valid status transitions.

Example concept:

```text
pending
   ↓
confirmed
   ↓
checked_in
   ↓
checked_out
```

Cancellation and no-show paths must be handled explicitly.

The backend must reject invalid status transitions rather than allowing arbitrary status changes from the frontend.

---

# 17. Payment Status

The existing project defines:

```text
unpaid
pending
paid
partially_paid
refunded
failed
```

These values must be preserved unless Phase 4 identifies a concrete reason to change them.

Payment status must not be trusted from the React client.

---

# 18. Payment Table

## Table

```text
payments
```

A booking may have one or more payment records if the business model requires:

* payment attempts
* partial payments
* refunds
* manual payment recording
* payment provider transactions

Conceptual fields:

```text
id
booking_id
transaction_reference
payment_method
amount
status
provider
provider_reference
paid_at
refunded_at
notes
created_at
updated_at
```

Payment methods currently represented in the Admin Dashboard include:

```text
Bank Transfer
Credit Card
E-Wallet / QRIS
Cash
```

The exact enum/string values should be normalized for backend use.

---

# 19. Full Payment Requirement

The original business model requires:

```text
Full payment
```

Therefore the normal booking flow should require the booking's total amount to be paid in full.

However, the Admin Dashboard currently supports:

```text
unpaid
pending
partially_paid
paid
refunded
failed
```

This distinction must be preserved because administrative/manual payment workflows already exist.

Phase 4 must explicitly define whether:

* partial payment is only an administrative exception, or
* partial payment becomes a supported customer booking flow.

Do not silently change the original full-payment business rule.

---

# 20. Price Snapshot

This is a critical backend rule.

A booking must preserve the price that was calculated at booking time.

Example:

```text
Unit 101

Current nightly rate:
Rp500,000
```

Booking:

```text
2 nights
Rp500,000 × 2
= Rp1,000,000
```

Later:

```text
Unit 101 rate changes:
Rp750,000
```

The existing booking must remain:

```text
Rp1,000,000
```

Therefore the booking must store the relevant financial snapshot rather than dynamically recalculating historical bookings from the current unit price.

---

# 21. Pricing

The original pricing model defines:

```text
Default = flat price per night
```

The Admin Dashboard later introduced support for:

* Base rates
* Weekend rules
* Seasonal rules
* Dynamic pricing rules
* Promotions

The backend must centralize this calculation.

Recommended conceptual flow:

```text
Booking request
      ↓
Determine unit
      ↓
Determine dates
      ↓
Determine applicable nightly pricing
      ↓
Calculate number of nights
      ↓
Calculate subtotal
      ↓
Apply valid promotion
      ↓
Calculate taxes/other applicable charges
      ↓
Calculate final total
      ↓
Store booking price snapshot
```

Pricing logic must not live inside React components.

---

# 22. Pricing Rules

## Table

```text
pricing_rules
```

The Phase 3 pricing UI supports dynamic rules such as:

* seasonal pricing
* weekend pricing
* surge/multiplier rules

The exact rule schema must be designed before migration.

Do not simply copy frontend calculation objects into the database without evaluating their long-term structure.

Potential conceptual attributes:

```text
id
name
type
priority
start_date
end_date
days_of_week
adjustment_type
adjustment_value
is_active
created_at
updated_at
```

The final schema must support future pricing changes without modifying historical bookings.

---

# 23. Promotions

## Table

```text
promotions
```

The Phase 3 Admin Dashboard already supports:

* promotion codes
* discount types
* discount values
* usage tracking
* status
* redemption progress

Conceptual fields:

```text
id
code
name
description
discount_type
discount_value
start_at
end_at
usage_limit
usage_count
is_active
created_at
updated_at
deleted_at
```

The final schema must support the actual promotion rules implemented by the frontend.

---

# 24. Promotion Usage

## Table

```text
promotion_usages
```

This table should record actual use of promotions.

Conceptual fields:

```text
id
promotion_id
booking_id
guest_id
discount_amount
used_at
```

Important:

Promotion usage should be linked to a booking so that historical discounts remain auditable.

Do not calculate historical discount amounts from the current promotion configuration.

---

# 25. Settings

Phase 3 Settings currently contains four categories:

```text
Property
Booking Rules
Notifications
Staff & Roles
```

Settings include concepts such as:

* property identity
* contact information
* timezone
* check-in time
* check-out time
* minimum nights
* maximum nights
* cancellation window
* deposit percentage
* tax rate
* overbooking buffer
* booking-related toggles
* email notification settings
* staff roles

The backend settings schema must be designed after reviewing the exact frontend `PropertySettings`, `BookingSettings`, `NotificationSettings`, and staff structures.

Do not create a generic JSON settings table merely to avoid designing the schema unless there is a concrete reason to do so.

---

# 26. Admin Users

The project has two administrative roles:

```text
admin
staff
```

The current Admin Authentication UI is mocked.

Laravel must replace the mock authentication.

The exact authentication implementation should be selected during Phase 4 after inspecting the Laravel version and project setup.

The backend must support:

```text
Admin
Staff
```

with authorization rules.

Do not rely on frontend route protection as the actual authorization mechanism.

Frontend protection is UX.

Laravel authorization is security.

---

# 27. Authorization

At minimum:

```text
admin
staff
```

must be represented in the backend.

Examples of potentially admin-only operations:

```text
Manage staff
Manage pricing
Manage promotions
Modify system settings
```

Staff may have access to operational functions such as:

```text
Bookings
Guests
Payments
Calendar
```

The exact permission matrix must be confirmed before implementing granular authorization.

Do not invent a detailed permission system unless Phase 4 requires it.

---

# 28. Audit Logs

The project has administrative actions that may need historical traceability.

Examples:

```text
Booking status changed
Payment recorded
Payment status changed
Unit price changed
Promotion activated/deactivated
Staff role changed
Settings changed
```

A future/initial table may be:

```text
audit_logs
```

Conceptual fields:

```text
id
user_id
action
entity_type
entity_id
old_values
new_values
created_at
```

The exact implementation can be finalized after the core database is stable.

Audit logging should not block the initial database implementation if it creates unnecessary complexity, but sensitive administrative operations should remain traceable.

---

# 29. Soft Deletes

Historical records are important for a booking system.

Prefer soft deletion for entities where historical relationships must remain intact.

Candidates:

```text
accommodations
units
guests
promotions
```

Do NOT casually delete historical:

```text
bookings
payments
```

A booking/payment record may be required for reporting, financial history, or audit purposes.

---

# 30. Database Integrity

Use PostgreSQL constraints wherever appropriate.

Examples:

```text
foreign keys
unique constraints
not-null constraints
check constraints where appropriate
indexes
```

Important examples:

```text
bookings.booking_reference UNIQUE
promotions.code UNIQUE
```

Foreign keys must enforce valid relationships.

Do not depend entirely on Laravel validation to protect database integrity.

Application validation and database constraints should work together.

---

# 31. Indexing

Indexes should be designed around actual application queries.

Important candidates include:

```text
bookings.booking_reference
bookings.guest_id
bookings.unit_id
bookings.check_in
bookings.check_out
bookings.status
bookings.payment_status

payments.booking_id
payments.status

units.accommodation_id
units.status

promotions.code
promotions.is_active
```

Do not blindly index every column.

Indexes should support:

* availability queries
* booking lookup
* admin filtering
* reports
* guest history
* payment history

---

# 32. Transaction Strategy

Critical operations should use database transactions.

Especially:

```text
Create booking
Create payment
Apply promotion usage
Change important booking/payment state
```

Example:

```text
BEGIN TRANSACTION

Validate availability
Calculate authoritative price
Create booking
Create promotion usage
Create payment record

COMMIT
```

If a critical step fails:

```text
ROLLBACK
```

The system must not leave partial booking data.

---

# 33. API Architecture

Recommended backend structure:

```text
HTTP Request
    ↓
Route
    ↓
Controller
    ↓
Form Request / Validation
    ↓
Service / Business Logic
    ↓
Eloquent Model
    ↓
PostgreSQL
```

For complex business operations:

```text
BookingController
      ↓
BookingService
      ↓
AvailabilityService
      ↓
PricingService
      ↓
PromotionService
      ↓
Models / Database
```

Avoid putting large business rules directly inside controllers.

---

# 34. API Response Design

Use a consistent JSON structure.

Example:

```json
{
  "data": {},
  "message": "Success"
}
```

For collections:

```json
{
  "data": [],
  "meta": {}
}
```

Errors should have a predictable structure so React can handle them consistently.

Do not create different response formats for every endpoint.

---

# 35. API Resource Layer

Use Laravel API Resources where appropriate.

The backend should not expose raw Eloquent models blindly.

Example:

```text
AccommodationResource
UnitResource
GuestResource
BookingResource
PaymentResource
PromotionResource
```

This gives the API an explicit contract with the React application.

---

# 36. Validation

Use Laravel Form Requests for validation.

Examples:

```text
CreateBookingRequest
UpdateBookingRequest
CreateAccommodationRequest
CreateUnitRequest
UpdateUnitPriceRequest
CreateGuestRequest
RecordPaymentRequest
CreatePromotionRequest
```

Validation must happen server-side.

Frontend validation is only an additional UX layer.

---

# 37. Booking Creation API

Conceptual endpoint:

```text
POST /api/bookings
```

The backend must:

```text
1. Validate guest information
2. Validate unit
3. Validate dates
4. Validate number of nights
5. Check unit availability
6. Determine applicable price
7. Calculate subtotal
8. Validate promotion
9. Calculate discount
10. Calculate final amount
11. Create booking
12. Create payment state/record as appropriate
13. Return booking confirmation data
```

The exact payment flow depends on the payment provider implementation.

---

# 38. Availability API

Conceptual endpoint:

```text
GET /api/availability
```

Possible parameters:

```text
unit_id
check_in
check_out
```

The endpoint must use the backend overlap rule.

Frontend must not independently determine final availability.

---

# 39. Accommodation API

Conceptual endpoints:

```text
GET    /api/accommodations
GET    /api/accommodations/{id}
POST   /api/admin/accommodations
PUT    /api/admin/accommodations/{id}
DELETE /api/admin/accommodations/{id}
```

The exact route structure can be adjusted during implementation.

---

# 40. Unit API

Conceptual endpoints:

```text
GET    /api/units
GET    /api/units/{id}
POST   /api/admin/units
PUT    /api/admin/units/{id}
PATCH  /api/admin/units/{id}/status
PATCH  /api/admin/units/{id}/price
```

Unit pricing changes must not modify historical booking prices.

---

# 41. Guest API

Conceptual endpoints:

```text
GET    /api/admin/guests
GET    /api/admin/guests/{id}
POST   /api/admin/guests
PUT    /api/admin/guests/{id}
```

Guest history should be derived from actual bookings rather than duplicated counters whenever possible.

For example:

```text
Total stays
Lifetime spend
Current booking
Past bookings
```

should preferably be calculated from authoritative booking/payment data.

---

# 42. Booking Admin API

Conceptual endpoints:

```text
GET   /api/admin/bookings
GET   /api/admin/bookings/{id}
POST  /api/admin/bookings
PATCH /api/admin/bookings/{id}/status
PATCH /api/admin/bookings/{id}/payment-status
POST  /api/admin/bookings/{id}/cancel
```

The exact endpoint design can be refined according to Laravel conventions.

---

# 43. Payment Admin API

Conceptual endpoints:

```text
GET   /api/admin/payments
GET   /api/admin/payments/{id}
POST  /api/admin/payments
PATCH /api/admin/payments/{id}/status
```

Manual payment recording must be authorized.

Payment changes should be auditable.

---

# 44. Pricing API

Conceptual endpoints:

```text
GET    /api/admin/pricing
PATCH  /api/admin/units/{id}/price
GET    /api/admin/pricing/rules
POST   /api/admin/pricing/rules
PUT    /api/admin/pricing/rules/{id}
DELETE /api/admin/pricing/rules/{id}
```

The final design must match the actual pricing rule model.

---

# 45. Promotion API

Conceptual endpoints:

```text
GET    /api/admin/promotions
GET    /api/admin/promotions/{id}
POST   /api/admin/promotions
PUT    /api/admin/promotions/{id}
PATCH  /api/admin/promotions/{id}/status
```

Customer-facing promotion validation should be available through an appropriate booking endpoint or dedicated validation endpoint.

---

# 46. Reporting

Phase 3 Reports currently calculates:

* Gross Revenue
* ADR
* RevPAR
* Occupancy %
* Room nights sold
* Cancellation rates
* Payment method distribution
* Booking lead-time distribution
* Raw reservation transaction data
* CSV export

The backend should eventually become the source of these calculations.

Do not assume the current browser-side report calculations are the final financial definition.

Before implementing reporting queries, document the exact definitions of:

```text
Gross Revenue
ADR
RevPAR
Occupancy
Nights Sold
Cancellation Rate
```

The existing frontend implementation is a reference for expected output, not automatically the final accounting specification.

---

# 47. Authentication

Current state:

```text
AdminAuthContext
    ↓
Mock login
```

Phase 4 must replace this with Laravel authentication.

The React application should eventually authenticate against Laravel and use the authenticated backend identity.

The final authentication mechanism must be selected based on the Laravel application architecture.

Do not keep the hardcoded mock admin once real authentication is integrated.

---

# 48. Security Rules

Backend security requirements:

* Validate every request.
* Authorize every admin operation.
* Never trust client-provided price totals.
* Never trust client-provided payment status.
* Never trust client-provided admin role.
* Validate booking availability server-side.
* Protect authentication endpoints.
* Protect admin routes.
* Use secure password handling through Laravel.
* Avoid exposing sensitive database fields.
* Avoid mass-assignment vulnerabilities.
* Use Eloquent `$fillable` or appropriate guarded strategy.
* Avoid returning unnecessary internal data.
* Log sensitive administrative operations where appropriate.

---

# 49. TypeScript ↔ Laravel Contract

The existing React application already has canonical TypeScript types.

Backend API responses should be designed to map cleanly to these types.

Important existing frontend type domains include:

```text
accommodation
booking
guest
payment
availability
pricing
admin
reports
```

Do not create a second incompatible frontend data model simply because the Laravel database schema is different.

The API should act as the contract between the two systems.

---

# 50. Date and Time

The existing project uses:

```text
Date format:
YYYY-MM-DD

Timezone:
Asia/Makassar
```

This timezone decision already exists in the current project state and should be preserved unless the project owner explicitly changes it.

All backend date/time handling must be consistent.

Do not mix:

```text
local server timezone
browser timezone
database timezone
```

without an explicit conversion strategy.

---

# 51. Currency

Currency:

```text
IDR
```

The frontend project defines amounts as integers and formats them using:

```text
formatIDR()
```

Backend/database monetary values should follow a consistent representation.

Do not store formatted strings such as:

```text
"Rp 500.000"
```

as the actual monetary value.

Store numeric values and format them at the presentation layer.

---

# 52. Migration Order

Recommended migration sequence:

```text
1. users / authentication support

2. accommodations

3. units

4. guests

5. pricing_rules

6. promotions

7. bookings

8. promotion_usages

9. payments

10. settings

11. audit_logs
```

The exact order may change if the final authentication or relationship design requires it.

Foreign-key dependencies must always be respected.

---

# 53. Seed Data

Create development seeders for:

```text
Admin user
Staff user

Accommodations
Units

Sample guests
Sample bookings
Sample payments

Sample pricing rules
Sample promotions
```

Seed data should represent realistic scenarios.

At minimum include:

```text
1 private room / modern studio
1 villa
1 student accommodation / dormitory
```

with multiple units where appropriate.

Include booking examples covering:

```text
pending
confirmed
cancelled
checked_in
checked_out
no_show
```

Only use statuses that are valid according to the final backend state machine.

---

# 54. Development Environment

Recommended local architecture:

```text
React
localhost
    ↓
Laravel API
localhost
    ↓
PostgreSQL
localhost
```

Environment configuration should use `.env`.

Database credentials must never be committed to Git.

Example conceptual configuration:

```text
DB_CONNECTION=pgsql
DB_HOST=...
DB_PORT=5432
DB_DATABASE=...
DB_USERNAME=...
DB_PASSWORD=...
```

Do not commit real production credentials.

---

# 55. Testing Strategy

Backend tests must cover business-critical behavior.

At minimum:

## Booking

```text
Create valid booking
Reject invalid dates
Reject unavailable unit
Allow back-to-back booking
Reject overlapping booking
Calculate nights correctly
Calculate price correctly
Preserve price snapshot
```

## Promotion

```text
Valid promotion
Expired promotion
Inactive promotion
Usage limit
Correct discount
Historical discount preservation
```

## Payment

```text
Create payment
Update payment status
Prevent unauthorized payment changes
Correct booking payment state
```

## Authorization

```text
Admin access
Staff access
Unauthorized user rejection
```

---

# 56. Critical Booking Test Cases

These scenarios must be explicitly tested.

### Case 1 — No overlap

```text
Existing:
10 → 12

Requested:
12 → 14

Result:
AVAILABLE
```

### Case 2 — Overlap

```text
Existing:
10 → 12

Requested:
11 → 14

Result:
UNAVAILABLE
```

### Case 3 — Requested booking contains existing booking

```text
Existing:
11 → 12

Requested:
10 → 14

Result:
UNAVAILABLE
```

### Case 4 — Existing booking contains requested booking

```text
Existing:
10 → 15

Requested:
11 → 12

Result:
UNAVAILABLE
```

### Case 5 — Same dates

```text
Existing:
10 → 12

Requested:
10 → 12

Result:
UNAVAILABLE
```

---

# 57. Important Architectural Principle

The backend must not simply reproduce the frontend mock services.

Current services such as:

```text
adminBookingService
adminPaymentService
adminPricingService
adminPromotionService
adminReportService
adminSettingsService
```

were created to support the frontend experience.

They are useful references for:

* required data
* expected UI behavior
* filtering
* sorting
* mutations
* displayed fields

But they are NOT automatically the database schema.

The Laravel architecture must be designed around:

```text
Business rules
+
Data integrity
+
Transactions
+
Security
+
Historical correctness
```

---

# 58. Do Not Duplicate Business Logic

Avoid having separate competing implementations:

```text
React pricing logic
+
Laravel pricing logic
```

or:

```text
React availability logic
+
Laravel availability logic
```

The frontend may calculate previews.

The backend is authoritative.

For example:

```text
React:
"Estimated total = Rp1.000.000"

Laravel:
"Authoritative total = Rp1.000.000"
```

If they differ, Laravel wins and the frontend must update accordingly.

---

# 59. Phase 4 Implementation Milestones

Phase 4 should be implemented incrementally.

Do NOT build the entire backend in one step.

Recommended milestones:

```text
4.1 Laravel Backend Foundation

4.2 PostgreSQL Configuration

4.3 Database Schema & Migrations

4.4 Eloquent Models & Relationships

4.5 Authentication & Authorization

4.6 Accommodation & Unit API

4.7 Guest API

4.8 Availability Engine

4.9 Booking Engine

4.10 Pricing Engine

4.11 Promotion Engine

4.12 Payment Backend

4.13 Admin APIs

4.14 Reports API

4.15 Settings API

4.16 Backend Testing

4.17 API Documentation / Contract

4.18 Frontend Integration Preparation
```

Each milestone should be completed and tested before proceeding.

---

# 60. First Task — Phase 4.1

The first task is ONLY:

```text
Phase 4.1 — Laravel Backend Foundation
```

Before writing significant backend code, inspect the existing project.

The AI must:

1. Inspect the current React project.
2. Inspect the Phase 1 architecture documentation.
3. Inspect the completed Phase 2 implementation.
4. Inspect the completed Phase 3 implementation.
5. Inspect all canonical TypeScript types.
6. Inspect all existing frontend services.
7. Inspect current route structure.
8. Inspect package/dependency configuration.
9. Identify all mock data structures.
10. Identify all frontend expectations for the Laravel API.
11. Check whether a Laravel backend already exists.
12. Check Laravel version if already installed.
13. Check PHP version requirements.
14. Check existing environment configuration.
15. Check whether PostgreSQL is already configured.

Then report:

```text
Current Project Architecture
Existing Laravel State
Existing React ↔ Data Boundaries
Canonical Frontend Types
Mock Data Structures
Required Backend Resources
Potential Schema Conflicts
Potential Business Rule Conflicts
Recommended Backend Structure
Risks
```

Only after this inspection should implementation begin.

---

# 61. Phase 4.2 — PostgreSQL

After Phase 4.1:

1. Configure PostgreSQL.
2. Configure Laravel `.env`.
3. Verify database connection.
4. Run a basic migration.
5. Verify Laravel can read/write PostgreSQL.
6. Confirm local development workflow.

Do not create the full schema yet.

---

# 62. Phase 4.3 — Database Schema

Create the final database design before generating all migrations.

Produce:

```text
ERD
Table list
Column list
Data types
Primary keys
Foreign keys
Indexes
Unique constraints
Nullable rules
Soft-delete strategy
Status values
Relationship cardinality
```

The AI must show the proposed schema before creating large numbers of migrations.

This is a mandatory checkpoint.

---

# 63. ERD Target

The conceptual ERD should resemble:

```text
                    ┌──────────────┐
                    │    users     │
                    │ admin/staff  │
                    └──────────────┘


┌──────────────────────┐
│   accommodations     │
└──────────┬───────────┘
           │ 1
           │
           │ *
┌──────────▼───────────┐
│        units         │
└──────────┬───────────┘
           │ 1
           │
           │ *
┌──────────▼───────────┐
│      bookings        │
└──────┬───────┬───────┘
       │       │
       │       │ 1
       │       ▼
       │   ┌──────────────┐
       │   │   payments   │
       │   └──────────────┘
       │
       │ *
       ▼
┌──────────────────────┐
│       guests         │
└──────────────────────┘


┌──────────────────────┐
│   pricing_rules      │
└──────────────────────┘


┌──────────────────────┐
│     promotions       │
└──────────┬───────────┘
           │
           │ *
           ▼
┌──────────────────────┐
│  promotion_usages    │
└──────────────────────┘


┌──────────────────────┐
│      settings        │
└──────────────────────┘


┌──────────────────────┐
│     audit_logs       │
└──────────────────────┘
```

This is a conceptual target only.

The final ERD must be produced after reviewing the actual Phase 1–3 types and business requirements.

---

# 64. Phase 4 AI Coding Rules

The AI must follow these rules.

## Rule 1 — Inspect before modifying

Never assume the current project structure.

Inspect the repository first.

---

## Rule 2 — Preserve existing frontend contracts

Do not unnecessarily rename:

```text
types
routes
fields
statuses
```

The backend should integrate with the existing frontend.

---

## Rule 3 — No unnecessary rewrites

Do not rewrite Phase 2 or Phase 3 simply because Laravel is being introduced.

Existing UI should continue working.

---

## Rule 4 — No invented business rules

If a requirement is not defined:

```text
Do not silently invent it.
```

Instead:

```text
Identify the ambiguity.
Explain the impact.
Recommend options.
Ask for confirmation when required.
```

---

## Rule 5 — Backend is authoritative

The Laravel backend must own:

```text
Availability
Booking conflicts
Final pricing
Promotion validation
Payment state
Authorization
Booking state transitions
```

---

## Rule 6 — Preserve historical data

Do not allow current configuration changes to rewrite historical booking/payment data.

---

## Rule 7 — Type safety

Frontend:

```text
TypeScript
```

Backend:

```text
PHP typed code where practical
```

Avoid unstructured data unless justified.

---

## Rule 8 — Database integrity

Use:

```text
foreign keys
unique constraints
indexes
transactions
validation
```

where appropriate.

---

## Rule 9 — Test critical business rules

Especially:

```text
availability
double booking
pricing
promotion
payment
authorization
```

---

## Rule 10 — One milestone at a time

When asked to implement:

```text
Phase 4.7
```

do not automatically implement:

```text
4.8
4.9
4.10
```

Stop after the requested milestone.

---

# 65. Definition of Done — Phase 4

Phase 4 is considered complete when:

### Backend

* Laravel backend is operational.
* PostgreSQL is connected.
* Authentication works.
* Authorization works.
* Database migrations are stable.
* Eloquent models are implemented.
* Relationships are correct.
* API endpoints are documented.
* Validation exists.
* Booking availability is authoritative.
* Double booking is prevented.
* Pricing is authoritative.
* Historical booking prices are preserved.
* Promotion logic is server-side.
* Payment records are server-side.
* Admin APIs exist.
* Reports can use backend data.
* Settings can be persisted.
* Critical business rules have automated tests.

### Frontend

Existing Phase 2 and Phase 3 UI must continue to function.

Do not break:

```text
User Frontend
Admin Dashboard
Routing
Canonical TypeScript types
Existing UI components
```

---

# 66. Important Open Decisions

The following should NOT be silently decided during implementation if they materially affect the schema.

## Database hosting

Options:

```text
Local PostgreSQL
Cloud PostgreSQL
```

Possible cloud providers may be selected separately.

---

## Authentication implementation

Must be selected based on:

```text
Laravel version
React SPA architecture
deployment architecture
security requirements
```

---

## Guest authentication

The project currently has a User Frontend and Admin authentication UI.

The exact mechanism for customer accounts versus guest records must be clarified.

Possible distinction:

```text
User account
      │
      └── Guest profile
```

versus:

```text
Guest
(no account)
```

Do not assume these are identical entities.

---

## Payment provider

Current payment integration is still TBD.

Therefore payment provider-specific fields must not dominate the core payment schema.

Use provider-neutral fields where possible.

---

## Taxes

Phase 3 Settings includes a tax rate.

The final tax model needs confirmation:

```text
percentage
fixed amount
inclusive
exclusive
```

Do not silently assume tax-inclusive/exclusive behavior.

---

## Cancellation

The Settings UI includes a cancellation window.

The exact financial consequence of cancellation needs confirmation before implementing refund logic.

---

## Deposit

Phase 3 Settings contains a deposit percentage.

However, the original business model states:

```text
Full payment
```

Therefore Phase 4 must clarify whether deposit is:

```text
legacy/mock setting
future feature
administrative exception
actual booking rule
```

Do not implement contradictory behavior without confirmation.

---

## Overbooking buffer

Phase 3 Settings contains an overbooking buffer.

This conflicts conceptually with a strict one-unit booking model unless explicitly intended.

The exact meaning must be clarified before implementing availability logic.

---

# 67. Final Backend Principle

The project should follow:

```text
React
= Presentation + UX

Laravel
= Business Logic + API + Security

PostgreSQL
= Persistent Source of Truth
```

The most important invariant is:

```text
A booking must never be created merely because the frontend
says that a unit is available.
```

The backend must independently verify:

```text
Unit
+
Dates
+
Availability
+
Pricing
+
Promotion
+
Payment requirements
+
Authorization
```

before committing the booking.

---

# 68. First Implementation Instruction

Start with:

```text
PHASE 4.1 — Laravel Backend Foundation
```

Do NOT immediately generate all migrations.

First inspect the project and report:

```text
1. Current Architecture
2. Laravel Status
3. PHP / Laravel Version
4. Existing Dependencies
5. Existing Frontend Types
6. Existing Mock Services
7. Required Backend Resources
8. Potential Database Relationships
9. Business Rule Conflicts
10. Open Decisions
11. Recommended Laravel Structure
12. Implementation Plan
```

Then stop and wait for approval before proceeding to the database schema implementation.

---

# End of Phase 4 Briefing