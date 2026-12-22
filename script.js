/* =====================================================================
   SWYNEX Task 02 - Booking Form
   Plain JavaScript (no libraries). Sections:
   1. Data loading   (reads the CSV text from data.js)
   2. Validation     (pure functions: input in -> list of errors out)
   3. Test cases     (used by the in-page test runner)
   4. Page behaviour (dropdowns, errors, success message, buttons)
   ===================================================================== */
'use strict';

/* ---------------------------------------------------------------------
   1. DATA LOADING
   --------------------------------------------------------------------- */

// Very small CSV parser: handles quotes, commas inside quotes, Windows line endings.
function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  text = text.replace(/^\uFEFF/, ''); // remove BOM if present

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { cell += ch; }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell); cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      rows.push(row); row = [];
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length > 0) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim() !== '')); // drop blank lines
}

// Turns CSV text into a list of service records. Values stay as TEXT exactly
// as in the file (missing values are NOT silently replaced).
function loadServices(csvText) {
  const rows = parseCSV(csvText);
  const header = rows[0].map(h => h.trim());
  const services = rows.slice(1).map(r => {
    const rec = {};
    header.forEach((h, i) => { rec[h] = (r[i] === undefined ? '' : r[i]).trim(); });
    return rec;
  });
  return services;
}

/* ---------------------------------------------------------------------
   2. VALIDATION
   --------------------------------------------------------------------- */

// Converts text to a number. Empty text / letters -> NaN (never 0).
function toNumber(value) {
  const text = String(value === undefined || value === null ? '' : value).trim();
  if (text === '') return NaN;
  return Number(text);
}

/*
  validateBooking(input, services)
  input = { customerName, serviceId, duration, price, slot }
  Returns { valid: true/false, errors: [ { field, message } ] }
*/
function validateBooking(input, services) {
  const errors = [];
  const add = (field, message) => errors.push({ field, message });

  // Rule 1: name must not be empty
  const name = String(input.customerName || '').trim();
  if (name === '') {
    add('customerName', 'Customer name is required. Please type your full name (for example: Asha Patel).');
  } else if (name.length < 2) {
    add('customerName', 'Customer name is too short. Please enter at least 2 characters.');
  } else if (name.length > 60) {
    add('customerName', 'Customer name is too long. Please use 60 characters or fewer.');
  } else if (!/^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u.test(name)) {
    add('customerName', 'Customer name may only contain letters, spaces, dots, apostrophes and hyphens. Please remove numbers or symbols.');
  }

  // Rule 2: a service must be selected (and must exist in the data)
  const serviceId = String(input.serviceId || '').trim();
  let service = null;
  if (serviceId === '') {
    add('service', 'Please select a service from the list. Its duration, price and slot appear automatically.');
  } else {
    service = (services || []).find(s => s.service_id === serviceId) || null;
    if (!service) {
      add('service', 'The selected service "' + serviceId + '" was not found. Please choose a service from the list.');
    }
  }

  // Rules 3-5 depend on a valid service, so they are skipped when no service is chosen
  // (otherwise the user would see several confusing errors for one mistake).
  if (service) {
    // Rule 3: duration must be a positive number
    const duration = toNumber(input.duration);
    if (Number.isNaN(duration)) {
      add('duration', 'Duration is missing or not a number. Re-select the service to reload it, or enter minutes as a number such as 60.');
    } else if (duration <= 0) {
      add('duration', 'Duration must be greater than 0 minutes (found ' + duration + '). Enter a positive number such as 60.');
    }

    // Rule 4: price must be a positive number
    const price = toNumber(input.price);
    if (Number.isNaN(price)) {
      add('price', 'Price is missing or not a number. Re-select the service to reload it, or enter a number such as 250.');
    } else if (price <= 0) {
      add('price', 'Price must be greater than 0 (found ' + price + '). Enter a positive number such as 250.');
    }

    // Rule 5: an available slot must be selected (and must be offered for this service)
    const slot = String(input.slot || '').trim();
    if (slot === '') {
      add('slot', 'Please select an available time slot for this service.');
    } else if (slot !== service.available_slot) {
      add('slot', 'Slot ' + slot + ' is not available for ' + service.service_id + '. The available slot is ' + service.available_slot + '.');
    }
  }

  return { valid: errors.length === 0, errors: errors };
}

/* ---------------------------------------------------------------------
   3. TEST CASES (T01-T03 are required by the task; T04-T06 are extra)
   --------------------------------------------------------------------- */
const TEST_CASES = [
  {
    id: 'T01',
    description: 'Valid booking',
    input: { customerName: 'Asha Patel', serviceId: 'SERVICE-0001', duration: '84', price: '306', slot: '11:00' },
    expectValid: true,
    expectErrorFields: [],
    expectedText: 'No errors; booking confirmation is shown'
  },
  {
    id: 'T02',
    description: 'Empty name',
    input: { customerName: '   ', serviceId: 'SERVICE-0001', duration: '84', price: '306', slot: '11:00' },
    expectValid: false,
    expectErrorFields: ['customerName'],
    expectedText: 'Only a name error: "Customer name is required..."'
  },
  {
    id: 'T03',
    description: 'Invalid price (negative)',
    input: { customerName: 'Asha Patel', serviceId: 'SERVICE-0001', duration: '84', price: '-50', slot: '11:00' },
    expectValid: false,
    expectErrorFields: ['price'],
    expectedText: 'Only a price error: "Price must be greater than 0..."'
  },
  {
    id: 'T04',
    description: 'Invalid duration (zero)',
    input: { customerName: 'Asha Patel', serviceId: 'SERVICE-0001', duration: '0', price: '306', slot: '11:00' },
    expectValid: false,
    expectErrorFields: ['duration'],
    expectedText: 'Only a duration error: "Duration must be greater than 0..."'
  },
  {
    id: 'T05',
    description: 'Slot not selected',
    input: { customerName: 'Asha Patel', serviceId: 'SERVICE-0001', duration: '84', price: '306', slot: '' },
    expectValid: false,
    expectErrorFields: ['slot'],
    expectedText: 'Only a slot error: "Please select an available time slot..."'
  },
  {
    id: 'T06',
    description: 'Nothing filled in (empty form)',
    input: { customerName: '', serviceId: '', duration: '', price: '', slot: '' },
    expectValid: false,
    expectErrorFields: ['customerName', 'service'],
    expectedText: 'Name error and service error'
  }
];

// Runs one test case and compares observed vs expected. Nothing is pre-filled:
// "observed" and "status" are always calculated from the real validation result.
function runTestCase(test, services) {
  const result = validateBooking(test.input, services);
  const fields = result.errors.map(e => e.field);
  const sameFields =
    fields.length === test.expectErrorFields.length &&
    test.expectErrorFields.every(f => fields.includes(f));
  const passed = result.valid === test.expectValid && sameFields;
  const observed = result.valid
    ? 'No errors; booking confirmation is shown'
    : result.errors.map(e => e.field + ': ' + e.message).join(' | ');
  return { id: test.id, description: test.description, input: test.input,
           expected: test.expectedText, observed: observed, passed: passed };
}

/* ---------------------------------------------------------------------
   4. PAGE BEHAVIOUR (only runs in a browser)
   --------------------------------------------------------------------- */
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function () {

    const $ = id => document.getElementById(id);
    const form = $('bookingForm');
    const FIELD_IDS = { customerName: 'customerName', service: 'service', duration: 'duration', price: 'price', slot: 'slot' };

    // ---- Load the data ----
    let services = [];
    if (typeof PRACTICE_CSV === 'undefined') {
      $('service').innerHTML = '<option value="">Could not load services</option>';
      showSummary(['Could not load the service data. Make sure data.js is in the same folder as index.html.']);
    } else {
      services = loadServices(PRACTICE_CSV);
      fillServiceDropdown();
    }

    function fillServiceDropdown() {
      const select = $('service');
      select.innerHTML = '';
      select.appendChild(new Option('-- Select a service --', ''));
      services.forEach(s => {
        const label = s.service_id + ' - ' + s.name + ' (' + s.duration_min + ' min, price ' + s.price + ')';
        select.appendChild(new Option(label, s.service_id));
      });
    }

    function getService(id) { return services.find(s => s.service_id === id) || null; }

    // ---- When a service is chosen: auto-fill details and slot list ----
    $('service').addEventListener('change', function () {
      const s = getService(this.value);
      const slotSelect = $('slot');
      slotSelect.innerHTML = '';

      if (s) {
        $('serviceIdDisplay').value = s.service_id;
        $('duration').value = s.duration_min;
        $('price').value = s.price;
        slotSelect.disabled = false;
        slotSelect.appendChild(new Option('-- Select a slot --', ''));
        slotSelect.appendChild(new Option(s.available_slot, s.available_slot));
        $('sumId').textContent = s.service_id;
        $('sumName').textContent = s.name;
        $('sumDuration').textContent = s.duration_min + ' min';
        $('sumPrice').textContent = s.price;
        $('sumSlot').textContent = s.available_slot;
        $('summaryList').hidden = false;
        $('summaryEmpty').hidden = true;
      } else {
        clearServiceDetails();
      }
      clearError('service'); clearError('duration'); clearError('price'); clearError('slot');
    });

    function clearServiceDetails() {
      $('serviceIdDisplay').value = '';
      $('duration').value = '';
      $('price').value = '';
      const slotSelect = $('slot');
      slotSelect.innerHTML = '';
      slotSelect.appendChild(new Option('Select a service first', ''));
      slotSelect.disabled = true;
      $('summaryList').hidden = true;
      $('summaryEmpty').hidden = false;
    }

    // ---- Test mode: unlock duration and price so invalid values can be typed ----
    $('testMode').addEventListener('change', function () {
      $('duration').readOnly = !this.checked;
      $('price').readOnly = !this.checked;
    });

    // ---- Clear an error as soon as the user edits that field ----
    ['customerName', 'service', 'duration', 'price', 'slot'].forEach(function (name) {
      const el = $(FIELD_IDS[name]);
      el.addEventListener('input', () => clearError(name));
      el.addEventListener('change', () => clearError(name));
    });

    function clearError(field) {
      $('err-' + field).textContent = '';
      $('err-' + field).classList.remove('show');
      $(FIELD_IDS[field]).classList.remove('invalid');
      $(FIELD_IDS[field]).removeAttribute('aria-invalid');
    }

    function clearAllErrors() {
      Object.keys(FIELD_IDS).forEach(clearError);
      $('errorSummary').hidden = true;
      $('errorSummary').innerHTML = '';
    }

    function showSummary(messages) {
      const box = $('errorSummary');
      box.innerHTML = '';
      const strong = document.createElement('strong');
      strong.textContent = 'Please fix the following before booking:';
      const ul = document.createElement('ul');
      messages.forEach(function (m) {
        const li = document.createElement('li');
        if (typeof m === 'string') { li.textContent = m; }
        else {
          const a = document.createElement('a');
          a.href = '#' + FIELD_IDS[m.field];
          a.textContent = m.message;
          a.addEventListener('click', function (e) { e.preventDefault(); $(FIELD_IDS[m.field]).focus(); });
          li.appendChild(a);
        }
        ul.appendChild(li);
      });
      box.appendChild(strong);
      box.appendChild(ul);
      box.hidden = false;
    }

    // ---- Submit: ALWAYS stop the browser's default submit, then validate ----
    form.addEventListener('submit', function (event) {
      event.preventDefault();               // prevents submission when validation fails (and the demo never reloads)
      clearAllErrors();
      $('successBox').hidden = true;

      const input = {
        customerName: $('customerName').value,
        serviceId: $('service').value,
        duration: $('duration').value,
        price: $('price').value,
        slot: $('slot').value
      };
      const result = validateBooking(input, services);

      if (!result.valid) {
        result.errors.forEach(function (e) {
          const p = $('err-' + e.field);
          p.textContent = e.message;
          p.classList.add('show');
          $(FIELD_IDS[e.field]).classList.add('invalid');
          $(FIELD_IDS[e.field]).setAttribute('aria-invalid', 'true');
        });
        showSummary(result.errors);
        $('errorSummary').focus();
        return;
      }

      // Valid: show the confirmation
      const s = getService(input.serviceId);
      const rows = [
        ['Customer', input.customerName.trim()],
        ['Service', s.service_id + ' (' + s.name + ')'],
        ['Duration', input.duration + ' minutes'],
        ['Price', input.price],
        ['Slot', input.slot]
      ];
      const dl = $('successDetails');
      dl.innerHTML = '';
      rows.forEach(function (r) {
        const dt = document.createElement('dt'); dt.textContent = r[0];
        const dd = document.createElement('dd'); dd.textContent = r[1];
        dl.appendChild(dt); dl.appendChild(dd);
      });
      $('successBox').hidden = false;
      $('successBox').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    // ---- Reset button ----
    form.addEventListener('reset', function () {
      // The browser clears the typed values itself; we also clear messages and auto-filled details.
      setTimeout(function () {
        clearAllErrors();
        $('successBox').hidden = true;
        $('duration').readOnly = true;
        $('price').readOnly = true;
        clearServiceDetails();
      }, 0);
    });

    // ---- In-page test runner ----
    $('runTestsBtn').addEventListener('click', function () {
      const tbody = document.querySelector('#testTable tbody');
      tbody.innerHTML = '';
      let passCount = 0;

      TEST_CASES.forEach(function (test) {
        const r = runTestCase(test, services);
        if (r.passed) passCount++;
        const tr = document.createElement('tr');
        const cells = [
          r.id,
          r.description,
          JSON.stringify(r.input),
          r.expected,
          r.observed,
          r.passed ? 'PASS' : 'FAIL'
        ];
        cells.forEach(function (text, i) {
          const td = document.createElement('td');
          td.textContent = text;
          if (i === 5) td.className = r.passed ? 'pass' : 'fail';
          if (i === 2) { td.style.fontFamily = 'monospace'; td.style.fontSize = '0.8rem'; }
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });

      $('testTable').hidden = false;
      $('testSummary').textContent = passCount + ' of ' + TEST_CASES.length + ' tests passed.';
    });
  });
}

// Lets a test script load these functions (not used by the browser page).
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { parseCSV, loadServices, validateBooking, TEST_CASES, runTestCase };
}
