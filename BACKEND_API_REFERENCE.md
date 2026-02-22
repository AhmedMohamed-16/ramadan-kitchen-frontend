# Backend API Reference

## Auth
POST /api/auth/login

## Locations
GET /api/locations
POST /api/locations
PATCH /api/locations/:id
DELETE /api/locations/:id

## Donors
GET /api/donors
POST /api/donors
PATCH /api/donors/:id
DELETE /api/donors/:id

## Donations
GET /api/donations
POST /api/donations
DELETE /api/donations/:id

## Beneficiaries
GET /api/beneficiaries
POST /api/beneficiaries
PATCH /api/beneficiaries/:id
PATCH /api/beneficiaries/:id/status

## Schedule
GET /api/beneficiaries/:id/schedule
PUT /api/beneficiaries/:id/schedule

## Distribution
POST /api/distribution/:date/init
GET /api/distribution/:date
PATCH /api/distribution/allocation/:id
GET /api/distribution/:date/summary

## Extra Meals
POST /api/distribution/:date/extra
POST /api/distribution/:date/extra/new-beneficiary

## Expenses
GET /api/expenses
POST /api/expenses
PATCH /api/expenses/:id
DELETE /api/expenses/:id

## Reports
GET /api/reports/daily/:date
GET /api/reports/period

## Exports
GET /api/exports/donations
GET /api/exports/expenses
GET /api/exports/distribution/:date
GET /api/exports/reports/daily/:date
GET /api/exports/reports/period
