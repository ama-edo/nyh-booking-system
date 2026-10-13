# Data Model

## User

- id
- name
- email
- phone
- role
- createdAt

Roles:

- guest
- admin
- staff

---

## Room

- id
- name
- description
- type
- capacity
- price
- status
- images

Room status:

- available
- maintenance
- inactive

---

## Booking

- id
- bookingNumber
- userId
- roomId
- checkIn
- checkOut
- adults
- children
- status
- subtotal
- tax
- total
- paymentStatus
- createdAt

---

## Payment

- id
- bookingId
- amount
- method
- status
- transactionId
- paidAt