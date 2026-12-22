# Service Booking Form

**SWYNEX Technologies – Web Development Internship – Curriculum V2, Task 02: Implement booking form**

## Task objective

Build a booking form that validates user input and shows clear, actionable error messages. The form uses the supplied synthetic file `practice-data.csv` (24 records, 5 fields).

## Tools used

- HTML5, CSS3, vanilla JavaScript (no libraries, no backend, no Node.js, no React, no Firebase)
- Visual Studio Code (editor) and any modern browser (Chrome / Edge / Firefox)

## Features

- Service dropdown filled from the supplied CSV data (24 services)
- Service ID, duration and price shown automatically when a service is selected
- Available-slot dropdown that shows the slot for the chosen service
- Customer name input, **Book Now** and **Reset** buttons
- Per-field error messages plus an error summary at the top (click an error to jump to its field)
- Booking confirmation message after a valid submission
- In-page **Validation test runner** (button at the bottom of the page)
- Responsive white-and-blue card layout (desktop and mobile)

## Project files

| File | Purpose |
|---|---|
| `index.html` | Page structure and the form |
| `style.css` | Styling |
| `script.js` | Validation rules, test cases and page behaviour |
| `data.js` | Copy of `practice-data.csv` stored as text so the page works when opened directly (see Assumptions) |
| `practice-data.csv`, `data-dictionary.csv`, `validation-template.csv` | Original supplied files, **not modified** |
| `validation-results.csv` | Completed test table (uses the template's idea with the columns requested in the task) |
| `test-evidence/browser-test-log.txt` | Log of the automated browser run |
| `screenshots/` | Screenshots captured during the browser run |

## Input data description

`practice-data.csv` has 24 synthetic records with these fields (from `data-dictionary.csv`):

| Field | Meaning |
|---|---|
| `service_id` | Synthetic identifier, kept as text (e.g. `SERVICE-0001`) |
| `name` | Service name (fictional: Sample A / B / C) |
| `duration_min` | Duration in minutes |
| `price` | Price (the data does not state a currency, so none is shown) |
| `available_slot` | Available time slot (09:00, 11:00 or 15:30) |

All data is fictional. No real customer information is used.

## Setup instructions

1. Download or copy the whole `booking-form` folder.
2. Open the folder in VS Code and double-click `index.html` (or right-click → *Open with Live Server* if you have that extension, or *Reveal in File Explorer* and open it in a browser).
3. No installation, internet connection or server is needed.

## Validation rules

| # | Rule | Error shown when it fails |
|---|---|---|
| 1 | Name must not be empty (2–60 characters; letters, spaces, `.` `'` `-` only) | "Customer name is required. Please type your full name…" |
| 2 | A service must be selected | "Please select a service from the list…" |
| 3 | Duration must be a positive number | "Duration must be greater than 0 minutes (found X)…" |
| 4 | Price must be a positive number | "Price must be greater than 0 (found X)…" |
| 5 | An available slot must be selected (and must match the service's slot) | "Please select an available time slot for this service." |

The form never submits when validation fails. When everything is valid, a confirmation is displayed (nothing is saved or sent).

## Test cases

Full table: `validation-results.csv`. Summary:

| ID | Test | Expected | Observed | Status |
|---|---|---|---|---|
| T01 | Valid booking | Confirmation shown | Confirmation shown | PASS |
| T02 | Empty name | Name error | "Customer name is required…" | PASS |
| T03 | Invalid price (-50) | Price error | "Price must be greater than 0 (found -50)…" | PASS |
| T04 | Duration 0 (extra) | Duration error | Duration error shown | PASS |
| T05 | Slot not selected (extra) | Slot error | Slot error shown | PASS |
| T06 | Empty form (extra) | Name + service errors | Both shown | PASS |

**How these were executed:** `index.html` was opened in headless Google Chrome and driven by an automated script, which clicked the real buttons and read the real page output. The raw output is in `test-evidence/browser-test-log.txt` and the screenshots in `screenshots/` were taken in that run. The in-page test runner was also clicked and reported 6 of 6 tests passed. The 6-of-6 result is for the *validation code*; the UI tests above cover the form itself.

## How to reproduce the tests

Open `index.html` in a browser, then:

- **T01** – Name `Asha Patel`, service `SERVICE-0001`, slot `11:00`, click **Book Now** → green confirmation appears.
- **T02** – Leave the name empty, choose `SERVICE-0001` and slot `11:00`, click **Book Now** → red name error appears, no confirmation.
- **T03** – Fill in a valid name, choose `SERVICE-0001` and slot `11:00`, tick **Test mode**, change Price to `-50`, click **Book Now** → price error appears.
- **T04 / T05 / T06** – same idea: duration `0` (Test mode); no slot selected; nothing filled in.
- **Test runner** – scroll down and click **Run validation tests** → table shows each test with PASS/FAIL calculated live.

## Assumptions

- Duration and price come from the selected service, so they are read-only. **Test mode** unlocks them only so invalid values can be tested.
- Each service has exactly one available slot in the data, so the slot list shows that one slot.
- Several records share the same `name` (Sample A/B/C), so the dropdown shows the service ID first to tell them apart.
- Browsers block `fetch()` of local files when a page is opened by double-click. `data.js` therefore holds an exact copy of `practice-data.csv` (verified identical when built). If you change the CSV, `data.js` must be updated to match.
- The currency of `price` is not given, so none is displayed.

## Limitations

- Bookings are not saved, emailed or checked against other bookings (no backend, by design).
- Each slot is a single time (e.g. 11:00) with no date selection.
- Name validation allows letters from any language but rejects digits and most symbols.
- Tested in Chrome only (automated run). Other browsers were not tested.
- The screenshots were produced by an automated run, not by hand. You may retake them yourself using the steps above.
