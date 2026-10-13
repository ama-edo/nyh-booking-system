# Booking Logic

## Booking Status

A booking can have one of the following statuses:

- pending
- confirmed
- cancelled
- checked_in
- checked_out
- no_show

---

## Booking Flow

Normal flow:

pending
→ confirmed
→ checked_in
→ checked_out

Cancellation:

pending
→ cancelled

confirmed
→ cancelled

---

## Availability

A room is NOT available when an existing booking
overlaps with the requested date range.

Example:

Existing booking:

Check-in: 10 September
Check-out: 13 September

The room is unavailable for:

10 September → 13 September

The room becomes available again on:

13 September

---

## Important

Check-out date is not considered an occupied night.

A booking from:

10 Sep → 13 Sep

occupies:

10 Sep night
11 Sep night
12 Sep night

Total: 3 nights.