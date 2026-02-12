# Business Listing & Rating System (Core PHP)

## Stack
- Core PHP (no framework)
- MySQL
- jQuery + AJAX
- Bootstrap 5
- Raty jQuery plugin

## Setup
1. Create database/tables:
   - Import `sql/schema.sql` in MySQL.
2. Update DB credentials if needed:
   - Edit `config/database.php`.
3. Host project in XAMPP:
   - Place folder under `htdocs`.
4. Open:
   - `http://localhost/nadsoft/index.php`

## Features Implemented
- Business listing with columns: ID, Business Name, Address, Phone, Email, Actions, Average Rating.
- Default business order is always `ID DESC` (latest first).
- Business table supports:
  - Column-based searching (`All`, `ID`, `Business Name`, `Address`, `Phone`, `Email`, `Average Rating`)
  - Client-side pagination
  - Rows-per-page selection
  - Showing range summary (`Showing x-y of z`)
- Add business via Bootstrap modal + AJAX (no refresh).
- Edit business via Bootstrap modal + AJAX with prefilled data (no refresh).
- Delete business via Bootstrap confirmation modal + AJAX (no refresh).
- Add/Edit business validation:
  - Required fields: `Business Name*`, `Address*`, `Phone*`, `Email*`
  - Phone allows only digits and optional leading `+` (7-15 digits)
  - Email format validation
- Unique business email:
  - Live check inside Add/Edit modal while typing email
  - Backend-enforced uniqueness for create/update
- Average rating displayed with Raty in read-only mode.
- Clicking rating column opens rating modal.
- Rating modal fields: Name, Email, Phone, Rating (half-star enabled).
- Rating modal validation:
  - Email format validation
  - Phone format validation (`+` optional, digits only)
- Rating rule:
  - Existing Email OR Phone for same business: update/overwrite.
  - New user: insert new rating.
- After rating submit, average rating recalculated and updated instantly without page refresh.
- Actions column includes **Submit Rating Details** button:
  - Redirects to rating details page for selected business.
- Rating details page (`rating-list.php`):
  - Shows all ratings for selected business in table form
  - `ID DESC` order
  - Column-based search
  - Pagination + rows-per-page + summary

## Endpoints
- `GET api/business.php` - list businesses with average rating.
- `POST api/business.php` with action:
  - `create`
  - `update`
  - `delete`
  - `check_email` (live unique-email check for business modal)
- `POST api/rating.php` - create/update rating and return latest average.
- `GET api/rating.php?business_id={id}` - fetch business details + rating list for rating details page.

## Manual Test Checklist
1. Add business and verify row appears instantly.
2. Edit business and verify row updates instantly.
3. Delete business and verify row is removed instantly.
4. Click rating cell, submit 3.5 rating, verify average updates instantly.
5. Submit another rating for same business with same email (or phone), change rating to 4.5, verify overwrite and average recompute.
6. Submit rating with new email/phone, verify new row in ratings and average updates.
7. Try invalid rating > 5 from dev tools payload and verify API validation response.
8. In Add Business modal, type an existing business email and verify live duplicate message appears.
9. Try creating/updating business with duplicate email via API payload and verify error response.
10. In business table, verify search + pagination + rows-per-page works correctly.
11. Open **Submit Rating Details** from Actions and verify correct business ratings page loads.
12. In rating details page, verify search + pagination + sorting (`ID DESC`) works.

## Notes
- API responses are JSON.
- Uses prepared statements (PDO) for SQL safety.
- If Raty stars do not render due to network restriction, ensure CDN access is available.
