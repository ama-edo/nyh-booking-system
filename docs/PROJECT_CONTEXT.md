# Project Context

## Project Name

NYH Booking System

## Overview

This project is a web-based accommodation booking system
designed for private room/villa/hotel/dormitory reservations in Bali.

The system has two main interfaces:

1. User Frontend
2. Admin Dashboard

---

## User Frontend

The user frontend allows guests to:

- Browse available rooms
- View room details
- Select check-in and check-out dates
- Select number of guests
- Check room availability
- Make a reservation
- Enter guest information
- View booking summary
- Receive booking confirmation

The user experience should be similar to modern accommodation
reservation platforms.

---

## Admin Dashboard

The admin dashboard allows staff to:

- View all bookings
- Manage booking status
- View booking details
- Manage rooms
- Manage room availability
- Manage guests
- View payment information
- View booking calendar
- View basic reports

---

## Technology

Frontend:
- React
- TypeScript
- Vite
- Tailwind CSS

State / Data:
- TanStack Query
- React Hook Form
- Zod

---

## Important Principle

The booking logic must be centralized and consistent
between the user frontend and admin dashboard.

Do not duplicate booking rules in multiple components.