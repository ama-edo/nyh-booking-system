# MASTER BRIEFING

# Accommodation Booking System

> This document is the single source of truth for the development of this project.
> AI coding assistants must read and understand this document before making significant architectural or business-logic changes.

---

# 1. PROJECT OVERVIEW

## Project Name

[TO BE DEFINED]

## Project Type

Web-based accommodation booking and management system.

## Main Objective

The system allows customers to search for accommodation, check availability, make reservations, and manage their booking information.

The system also provides an administrative dashboard for managing:

* Bookings
* Rooms / Units
* Guests
* Availability
* Payments
* Booking status
* Operational information
* Reports

The system consists of two primary interfaces:

1. User Frontend
2. Admin Dashboard

---

# 2. PRODUCT VISION

The goal is to create a modern, reliable, and easy-to-use accommodation reservation platform.

The User Frontend should provide an experience similar to modern hotel/villa reservation platforms.

The Admin Dashboard should provide a centralized operational system where staff can monitor and manage all reservations.

The system must prioritize:

* Simplicity
* Reliability
* Clear availability information
* Accurate booking calculations
* Consistent booking status
* Responsive design
* Maintainable architecture
* Data integrity

---

# 3. SYSTEM USERS

The system has three primary user roles.

## 3.1 Guest / Customer

Customers use the public User Frontend.

They can:

* Browse accommodations
* View accommodation details
* Select dates
* Check availability
* Select number of guests
* Make a booking
* Enter guest information
* Review booking summary
* Make payment
* Receive booking confirmation
* View booking details
* Cancel booking if permitted

---

## 3.2 Admin

Admin users manage the entire booking system.

Admin can:

* View dashboard
* View all bookings
* Create bookings manually
* Edit bookings
* Change booking status
* Cancel bookings
* Manage rooms
* Manage room availability
* Manage guest information
* View payments
* View reports
* Configure booking-related settings

---

## 3.3 Staff

Staff users have limited administrative permissions.

Possible permissions:

* View bookings
* Update booking status
* Check guests in
* Check guests out
* View room availability
* Manage operational information

Staff permissions should be configurable.

---

# 4. USER FRONTEND

The User Frontend is the public-facing booking experience.

## Main Pages

The initial page structure is:

```text
/
├── Home
├── Rooms
├── Room Detail
├── Search / Availability
├── Booking
├── Booking Confirmation
├── My Booking
├── Login
└── Account
```

Additional pages may be added when required.

---

# 5. USER BOOKING FLOW

The standard booking flow is:

```text
Home
  ↓
Search
  ↓
Select Check-in / Check-out
  ↓
Select Number of Guests
  ↓
Search Available Rooms
  ↓
Room Listing
  ↓
Room Detail
  ↓
Select Room
  ↓
Guest Information
  ↓
Booking Summary
  ↓
Payment
  ↓
Booking Confirmation
```

The system must prevent users from booking unavailable rooms.

---

# 6. SEARCH & AVAILABILITY

Users must be able to search accommodation based on:

* Check-in date
* Check-out date
* Number of adults
* Number of children
* Optional room/property filters

Example:

```text
Check-in:
10 September 2026

Check-out:
13 September 2026

Adults:
2

Children:
1
```

The system should return rooms that:

1. Are active
2. Are bookable
3. Have sufficient capacity
4. Are not blocked
5. Do not have conflicting reservations

---

# 7. DATE LOGIC

The system uses the standard hotel booking date convention.

Example:

```text
Check-in:
10 September

Check-out:
13 September
```

The guest stays:

```text
10 September night
11 September night
12 September night
```

Total:

```text
3 nights
```

The room becomes available for another booking starting on:

```text
13 September
```

Check-out date is NOT counted as an occupied night.

---

# 8. BOOKING OVERLAP RULE

A room cannot have two overlapping confirmed bookings.

Example:

Existing booking:

```text
10 Sep → 13 Sep
```

The room cannot be booked for:

```text
10 Sep → 12 Sep
11 Sep → 14 Sep
12 Sep → 15 Sep
```

The room CAN be booked for:

```text
13 Sep → 15 Sep
```

The availability calculation must use date-range overlap logic rather than simple date equality.

---

# 9. BOOKING STATUS

The initial booking statuses are:

```text
pending
confirmed
cancelled
checked_in
checked_out
no_show
```

## Standard Flow

```text
pending
   ↓
confirmed
   ↓
checked_in
   ↓
checked_out
```

## Cancellation

Possible cancellation flows:

```text
pending → cancelled

confirmed → cancelled
```

## No Show

```text
confirmed → no_show
```

The exact status transition permissions must be enforced by the system.

---

# 10. PAYMENT STATUS

Payment status should be separate from booking status.

Initial payment statuses:

```text
unpaid
pending
paid
partially_paid
refunded
failed
```

Example:

```text
Booking Status:
confirmed

Payment Status:
paid
```

Booking status and payment status must NOT be treated as the same field.

---

# 11. ROOM / UNIT MANAGEMENT

Each accommodation unit should contain information such as:

```text
Room ID
Room Name
Room Type
Description
Capacity
Price
Images
Amenities
Status
```

Possible room statuses:

```text
active
inactive
maintenance
```

A room marked as:

```text
maintenance
```

must not be shown as available for new bookings.

---

# 12. PRICING

The booking price should be calculated based on:

```text
Room Rate
×
Number of Nights
```

Example:

```text
Room Rate:
1,500,000 IDR

Nights:
3

Subtotal:
4,500,000 IDR
```

Additional pricing components may include:

* Taxes
* Service fees
* Discounts
* Extra guest fees
* Extra bed
* Additional services

Final calculation:

```text
Subtotal
+ Taxes
+ Fees
+ Additional Charges
- Discounts
=
Grand Total
```

The exact pricing rules are [TO BE DEFINED].

---

# 13. BOOKING INFORMATION

Each booking should contain at minimum:

```text
Booking ID
Booking Number
Guest ID
Room ID
Check-in
Check-out
Adults
Children
Booking Status
Payment Status
Subtotal
Tax
Discount
Additional Fees
Grand Total
Notes
Created At
Updated At
```

---

# 14. GUEST INFORMATION

Guest information should include:

```text
Guest ID
Full Name
Email
Phone
Country
Identity Information
Notes
Created At
Updated At
```

Sensitive identity information must only be stored if required by the business and must be handled securely.

---

# 15. ADMIN DASHBOARD

The Admin Dashboard is the operational center of the system.

Main navigation:

```text
Dashboard
Bookings
Calendar
Rooms
Guests
Payments
Reports
Settings
```

---

# 16. ADMIN DASHBOARD — OVERVIEW

The dashboard should provide a quick overview of:

* Total bookings
* Today's check-ins
* Today's check-outs
* Upcoming bookings
* Current occupancy
* Revenue
* Pending payments
* Cancelled bookings

The exact metrics can be expanded later.

---

# 17. BOOKING MANAGEMENT

Admin should be able to:

* View booking list
* Search bookings
* Filter bookings
* Sort bookings
* View booking details
* Create manual bookings
* Edit booking information
* Change booking status
* Update payment status
* Cancel booking
* Add internal notes

Useful filters:

```text
Booking Number
Guest Name
Room
Date
Booking Status
Payment Status
```

---

# 18. BOOKING CALENDAR

The Admin Dashboard should provide a visual calendar.

The calendar should allow staff to understand:

```text
Room
   ↓
Date
   ↓
Booking
```

Example:

```text
Room 101
| 1 | 2 | 3 | 4 | 5 | 6 | 7 |

        [ Booking A ]

Room 102
| 1 | 2 | 3 | 4 | 5 | 6 | 7 |

                [ Booking B ]
```

The calendar should help staff identify:

* Occupied rooms
* Available rooms
* Check-ins
* Check-outs
* Maintenance periods
* Booking conflicts

---

# 19. ROOM MANAGEMENT

Admin should be able to:

* Create room
* Edit room
* Delete/deactivate room
* Upload room images
* Update price
* Update capacity
* Update amenities
* Set room status
* Mark room as maintenance

Rooms should preferably be deactivated rather than permanently deleted when historical bookings reference them.

---

# 20. GUEST MANAGEMENT

Admin should be able to:

* View guest list
* Search guests
* View guest profile
* View booking history
* Edit guest information

Guest records should remain associated with historical bookings.

---

# 21. REPORTING

Initial reporting requirements:

```text
Booking Report
Revenue Report
Occupancy Report
Cancellation Report
Payment Report
```

Reports should support date filtering.

Example:

```text
1 August 2026
→
31 August 2026
```

---

# 22. AUTHENTICATION

The system should support authentication for administrative users.

Possible roles:

```text
admin
staff
```

Public customers may optionally use an account.

The authentication architecture is:

[TO BE DEFINED]

---

# 23. DATABASE MODEL

Initial core entities:

```text
User
Guest
Room
Booking
Payment
```

Potential additional entities:

```text
Property
RoomType
Amenity
Rate
Availability
Discount
Invoice
AuditLog
```

The database schema should evolve based on actual requirements.

---

# 24. RELATIONSHIPS

Basic relationship model:

```text
User
 │
 └── Guest

Guest
 │
 └── Booking
        │
        ├── Room
        │
        └── Payment
```

A guest can have multiple bookings.

A room can have multiple historical bookings.

A booking belongs to one guest and one room.

A booking may have one or more payment records depending on the final payment architecture.

---

# 25. DATA INTEGRITY

The system must protect against:

* Double booking
* Invalid dates
* Check-out before check-in
* Invalid room status
* Invalid booking status transition
* Incorrect pricing
* Duplicate payment records
* Missing guest information
* Invalid room capacity

Validation should exist at multiple levels where appropriate:

```text
UI Validation
      ↓
Application Validation
      ↓
Backend Validation
      ↓
Database Constraints
```

Frontend validation alone is NOT sufficient.

---

# 26. TECHNOLOGY STACK

## Frontend

Use:

```text
React
TypeScript
Vite
```

All React components should use TypeScript.

Use:

```text
.ts
```

for TypeScript-only files.

Use:

```text
.tsx
```

for React components containing JSX.

---

# 27. FRONTEND LIBRARIES

Recommended initial stack:

```text
React
TypeScript
Vite
React Router
Tailwind CSS
TanStack Query
React Hook Form
Zod
date-fns
```

Additional libraries should only be introduced when there is a clear requirement.

Avoid unnecessary dependencies.

---

# 28. FRONTEND ARCHITECTURE

Prefer feature-based architecture.

Example:

```text
src/
│
├── components/
│   ├── ui/
│   └── shared/
│
├── features/
│   ├── booking/
│   ├── rooms/
│   ├── guests/
│   ├── payments/
│   └── authentication/
│
├── pages/
│   ├── user/
│   └── admin/
│
├── layouts/
│   ├── UserLayout.tsx
│   └── AdminLayout.tsx
│
├── hooks/
│
├── services/
│
├── types/
│
├── utils/
│
└── lib/
```

---

# 29. COMPONENT PRINCIPLES

Components should be:

* Reusable
* Focused
* Predictable
* Easy to test
* Easy to maintain

Avoid very large components.

If a component contains too many responsibilities, split it into smaller components.

Example:

Instead of:

```text
BookingPage.tsx
```

containing everything, prefer:

```text
BookingPage.tsx
BookingForm.tsx
GuestForm.tsx
BookingSummary.tsx
PriceBreakdown.tsx
PaymentSection.tsx
```

---

# 30. TYPESCRIPT RULES

TypeScript is mandatory.

Avoid:

```ts
any
```

unless there is a documented technical reason.

Prefer:

```ts
interface
type
generics
unknown
```

when appropriate.

Types should be centralized and reused.

Do not duplicate the same `Booking` type across multiple files.

Example:

```text
src/types/booking.ts
```

should contain the canonical booking types.

---

# 31. API / DATA ACCESS

Components should not directly contain complex API logic.

Prefer:

```text
Component
   ↓
Hook
   ↓
Service
   ↓
API
```

Example:

```text
BookingPage
   ↓
useBooking()
   ↓
bookingService
   ↓
Backend API
```

---

# 32. SERVER STATE

Remote/server data should preferably be handled using TanStack Query.

Examples:

```text
Bookings
Rooms
Guests
Availability
Payments
```

Do not unnecessarily copy server data into global client state.

---

# 33. FORM HANDLING

Use React Hook Form for complex forms.

Use Zod for schema validation.

Example validation areas:

```text
Guest Information
Booking Dates
Guest Count
Payment Information
Room Configuration
```

Validation messages should be clear and user-friendly.

---

# 34. UI / UX PRINCIPLES

The User Frontend should feel:

* Clean
* Modern
* Fast
* Trustworthy
* Simple

The Admin Dashboard should prioritize:

* Information density
* Clarity
* Efficient workflows
* Fast navigation
* Clear status indicators

The UI must be responsive.

---

# 35. RESPONSIVE DESIGN

The User Frontend must support:

```text
Mobile
Tablet
Desktop
Large Desktop
```

The Admin Dashboard should prioritize desktop usage but remain usable on smaller screens.

Avoid fixed widths that cause horizontal overflow.

---

# 36. ACCESSIBILITY

The UI should follow basic accessibility principles.

Requirements include:

* Semantic HTML
* Keyboard navigation
* Proper labels
* Accessible buttons
* Visible focus states
* Sufficient contrast
* Meaningful error messages
* Appropriate ARIA attributes when necessary

---

# 37. ERROR HANDLING

The system must gracefully handle:

* API failure
* Network error
* Validation error
* Availability conflict
* Payment failure
* Unauthorized access
* Session expiration

Users should receive understandable messages.

Avoid exposing technical errors directly to users.

---

# 38. LOADING STATES

Every asynchronous operation should have an appropriate loading state.

Examples:

```text
Searching rooms...
Checking availability...
Creating booking...
Processing payment...
Loading bookings...
```

Avoid leaving users wondering whether an action is still processing.

---

# 39. EMPTY STATES

Empty states should be intentional.

Examples:

```text
No bookings found.
No rooms available for these dates.
No payment records found.
No guests found.
```

Provide useful next actions when appropriate.

---

# 40. SECURITY PRINCIPLES

Never trust frontend data.

Important business rules must be validated server-side.

Never expose:

* API secrets
* Private keys
* Payment credentials
* Sensitive environment variables

Authentication and authorization must be enforced by the backend.

Admin-only data must never rely solely on frontend route protection.

---

# 41. AUDIT LOG

Administrative actions may require an audit trail.

Potential events:

```text
Booking created
Booking updated
Booking cancelled
Booking status changed
Payment updated
Room updated
Guest updated
```

Audit logging requirements are:

[TO BE DEFINED]

---

# 42. NOTIFICATIONS

Potential notification channels:

```text
Email
WhatsApp
SMS
In-app notification
```

Initial notification events may include:

```text
Booking Created
Booking Confirmed
Booking Cancelled
Payment Received
Check-in Reminder
Check-out Reminder
```

Notification architecture is:

[TO BE DEFINED]

---

# 43. PAYMENT

Payment provider:

[TO BE DEFINED]

Supported payment methods:

[TO BE DEFINED]

Currency:

```text
IDR
```

Payment processing must be handled securely.

Payment confirmation should preferably be based on trusted backend/payment-provider confirmation rather than frontend state alone.

---

# 44. TIMEZONE

The system's primary timezone is:

```text
Asia/Makassar
```

All date/time handling must be consistent.

The application should avoid ambiguous date parsing.

Date-only values such as:

```text
checkIn
checkOut
```

should be treated as booking dates rather than arbitrary UTC timestamps unless the backend architecture explicitly requires otherwise.

---

# 45. CURRENCY

Primary currency:

```text
IDR
```

Prices should be stored and calculated using a representation that avoids floating-point monetary errors.

Frontend formatting example:

```text
Rp 1.500.000
```

The exact backend monetary representation is:

[TO BE DEFINED]

---

# 46. DEVELOPMENT PRINCIPLES

The project should be developed incrementally.

Do NOT attempt to build the entire application in one step.

Preferred workflow:

```text
Plan
 ↓
Define requirements
 ↓
Define data model
 ↓
Build foundation
 ↓
Build feature
 ↓
Test feature
 ↓
Review
 ↓
Continue
```

---

# 47. AI DEVELOPMENT RULES

AI coding assistants must follow these rules.

## Rule 1 — Read Context First

Before making significant changes, AI should inspect:

* MASTER_BRIEFING.md
* Relevant documentation
* Existing implementation
* Related types
* Existing services
* Existing components

---

## Rule 2 — Do Not Guess Business Logic

If business logic is not defined, AI should explicitly identify the missing decision instead of silently inventing a rule.

Example:

If cancellation policy is undefined:

```text
Do not assume free cancellation.
Do not assume refund rules.
Mark the requirement as undefined.
```

---

## Rule 3 — Preserve Existing Architecture

Do not introduce a completely different architecture without a clear reason.

Prefer modifying and extending the existing system.

---

## Rule 4 — Avoid Unnecessary Changes

When implementing a feature:

* Change only relevant files
* Avoid unrelated refactoring
* Do not rename existing APIs without reason
* Do not replace libraries unnecessarily

---

## Rule 5 — Type Safety

Do not use `any` to bypass TypeScript errors.

Fix the underlying type problem.

---

## Rule 6 — Reuse Existing Components

Before creating a new component, check whether an existing component can be reused.

---

## Rule 7 — Centralize Business Logic

Booking logic must not be duplicated across:

```text
User Frontend
Admin Dashboard
Calendar
Booking Form
API
```

There should be a clear canonical implementation.

---

## Rule 8 — Never Break Booking Integrity

Any booking-related change must consider:

* Availability
* Date overlap
* Booking status
* Payment status
* Cancellation
* Room status
* Pricing

---

## Rule 9 — Explain Significant Changes

For significant architectural changes, AI should explain:

1. What is changing
2. Why it is changing
3. Which files are affected
4. Potential impact

---

# 48. DEFINITION OF DONE

A feature is considered complete when:

* [ ] Functional requirements are implemented
* [ ] TypeScript has no relevant errors
* [ ] UI is responsive
* [ ] Loading states exist
* [ ] Error states exist
* [ ] Empty states exist where necessary
* [ ] Validation exists
* [ ] Business rules are respected
* [ ] Existing features are not broken
* [ ] Code follows project architecture
* [ ] No unnecessary dependencies were introduced

---

# 49. CURRENT DEVELOPMENT STATUS

## Phase

Project Definition

## Completed

* [x] Initial project concept
* [x] User Frontend identified
* [x] Admin Dashboard identified
* [x] React selected
* [x] TypeScript selected

## In Progress

* [ ] Finalize requirements
* [ ] Finalize booking logic
* [ ] Finalize database model
* [ ] Finalize payment architecture
* [ ] Finalize authentication
* [ ] Finalize UI direction

## Not Started

* [ ] Frontend implementation
* [ ] Backend implementation
* [ ] Database implementation
* [ ] Payment integration
* [ ] Deployment

---

# 50. OPEN DECISIONS

The following decisions must be finalized before the corresponding feature is implemented.

## Business

* [ ] Property type: hotel / villa / apartment / other
* [ ] Single property or multi-property
* [ ] Number of rooms/units
* [ ] Pricing model
* [ ] Cancellation policy
* [ ] Refund policy
* [ ] Taxes
* [ ] Service fees
* [ ] Additional guest pricing

## Authentication

* [ ] Guest account required or optional
* [ ] Admin authentication
* [ ] Staff authentication
* [ ] Role permissions

## Payment

* [ ] Payment provider
* [ ] Payment methods
* [ ] Deposit/full payment
* [ ] Refund mechanism

## Notifications

* [ ] Email provider
* [ ] WhatsApp provider
* [ ] SMS provider
* [ ] Notification templates

## Backend

* [ ] Backend technology
* [ ] Database
* [ ] API architecture
* [ ] Authentication provider

## Deployment

* [ ] Frontend hosting
* [ ] Backend hosting
* [ ] Database hosting
* [ ] Domain
* [ ] Monitoring

---

# 51. CORE PRINCIPLE

The most important principle of this project is:

> Build a reliable booking system first, then optimize the experience.

The system must prioritize data integrity and booking accuracy over visual complexity.

The AI must never sacrifice booking correctness for convenience or speed of implementation.

---

# 52. AI RESPONSE FORMAT

When asked to implement a feature, AI should preferably respond using this structure:

```text
## Understanding

Briefly describe what will be implemented.

## Files

List files that will be created or modified.

## Implementation

Implement the requested feature.

## Business Logic

Explain important booking/business rules involved.

## Validation

Explain relevant validation and edge cases.

## Notes

Mention assumptions or undefined requirements.
```

If an important requirement is undefined, AI must clearly state it instead of silently making assumptions.