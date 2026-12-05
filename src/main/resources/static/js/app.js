/**
 * =============================================================================
 * Marriage Hall Booking Management System - Application JavaScript
 * Includes: Dual-view routing (Bookings & API Guide), Live API Tester, and CRUD
 * =============================================================================
 */

const API_BASE_URL = (window.location.protocol === 'file:')
    ? 'http://localhost:8080/api/v1/hall-bookings'
    : '/api/v1/hall-bookings';

// Fallback preview data (for offline preview)
const INITIAL_FALLBACK_DATA = [
    { bookingId: 1, customerName: "Rajesh Kumar", hallName: "Grand Palace Convention Center", eventDate: "2026-12-15", hallCapacity: 800, rentAmount: 125000.00, bookingStatus: "CONFIRMED" },
    { bookingId: 2, customerName: "Priya Sharma", hallName: "Royal Orchid Banquet Hall", eventDate: "2026-12-20", hallCapacity: 350, rentAmount: 65000.00, bookingStatus: "CONFIRMED" },
    { bookingId: 3, customerName: "Amitabh Verma", hallName: "Shree Krishna Kalyana Mandapam", eventDate: "2027-01-10", hallCapacity: 1200, rentAmount: 180000.00, bookingStatus: "PENDING" },
    { bookingId: 4, customerName: "Sneha Patel", hallName: "Mayura Grand Convention Hall", eventDate: "2027-01-18", hallCapacity: 450, rentAmount: 85000.00, bookingStatus: "CONFIRMED" },
    { bookingId: 5, customerName: "Vikramaditya Rao", hallName: "Golden Leaf Luxury Banquets", eventDate: "2027-02-05", hallCapacity: 600, rentAmount: 110000.00, bookingStatus: "CONFIRMED" },
    { bookingId: 6, customerName: "Ananya Deshmukh", hallName: "Emerald Gardens Marriage Hall", eventDate: "2027-02-14", hallCapacity: 250, rentAmount: 48000.00, bookingStatus: "CANCELLED" },
    { bookingId: 7, customerName: "Suresh Menon", hallName: "Sapphire Heritage Mandap", eventDate: "2027-03-01", hallCapacity: 500, rentAmount: 95000.00, bookingStatus: "PENDING" },
    { bookingId: 8, customerName: "Kavita Iyer", hallName: "Venkateshwara Kalyana Mandapam", eventDate: "2027-03-12", hallCapacity: 1000, rentAmount: 150000.00, bookingStatus: "CONFIRMED" },
    { bookingId: 9, customerName: "Rohan Malhotra", hallName: "Kohinoor Ballroom & Banquets", eventDate: "2027-04-05", hallCapacity: 700, rentAmount: 130000.00, bookingStatus: "CONFIRMED" },
    { bookingId: 10, customerName: "Divya Nair", hallName: "Lotus Grand Residency Hall", eventDate: "2027-04-20", hallCapacity: 300, rentAmount: 55000.00, bookingStatus: "CANCELLED" }
];

<<<<<<< HEAD
=======
// Predefined marriage halls with default capacity and rent for auto-suggestion
const MARRIAGE_HALLS = [
    { name: "Grand Palace Convention Center", capacity: 800, rent: 125000.00 },
    { name: "Royal Orchid Banquet Hall", capacity: 350, rent: 65000.00 },
    { name: "Shree Krishna Kalyana Mandapam", capacity: 1200, rent: 180000.00 },
    { name: "Mayura Grand Convention Hall", capacity: 450, rent: 85000.00 },
    { name: "Golden Leaf Luxury Banquets", capacity: 600, rent: 110000.00 },
    { name: "Emerald Gardens Marriage Hall", capacity: 250, rent: 48000.00 },
    { name: "Sapphire Heritage Mandap", capacity: 500, rent: 95000.00 },
    { name: "Venkateshwara Kalyana Mandapam", capacity: 1000, rent: 150000.00 },
    { name: "Kohinoor Ballroom & Banquets", capacity: 700, rent: 130000.00 },
    { name: "Lotus Grand Residency Hall", capacity: 300, rent: 55000.00 }
];

>>>>>>> 27be47d282a03cbb245767bb41c633d32def5861
let currentBookingsCache = [...INITIAL_FALLBACK_DATA];
let isBackendLive = false;

// Bootstrap Modal Instances
let addModalInstance = null;
let editModalInstance = null;
let deleteModalInstance = null;
let liveApiModalInstance = null;
let toastInstance = null;

let currentLiveMethod = 'GET';
let currentLivePathTemplate = '';
let searchDebounceTimer = null;

// =============================================================================
// Initialization
// =============================================================================
document.addEventListener('DOMContentLoaded', () => {
    // Modals
    const addModalEl = document.getElementById('addBookingModal');
    if (addModalEl) addModalInstance = new bootstrap.Modal(addModalEl);

    const editModalEl = document.getElementById('editBookingModal');
    if (editModalEl) editModalInstance = new bootstrap.Modal(editModalEl);

    const deleteModalEl = document.getElementById('deleteBookingModal');
    if (deleteModalEl) deleteModalInstance = new bootstrap.Modal(deleteModalEl);

    const liveApiModalEl = document.getElementById('liveApiModal');
    if (liveApiModalEl) liveApiModalInstance = new bootstrap.Modal(liveApiModalEl);

    const toastEl = document.getElementById('liveToast');
    if (toastEl) toastInstance = new bootstrap.Toast(toastEl, { delay: 4000 });

    setupDatePickers();
<<<<<<< HEAD
=======
<<<<<<< HEAD
    setupCustomerNameValidation();
=======
>>>>>>> 182f76f1f22686e8e3fca7fa77cc9da30a7f1576
>>>>>>> 27be47d282a03cbb245767bb41c633d32def5861

    // Check hash route or default to API guide (matching user's reference view)
    const hash = window.location.hash.replace('#', '');
    if (hash === 'bookings') {
        switchTab('bookings');
    } else {
        switchTab('api-guide');
    }

    loadBookings();
});

// =============================================================================
// Tab Switching (API Guide vs Bookings)
// =============================================================================
function switchTab(tab) {
    const viewApiGuide = document.getElementById('viewApiGuide');
    const viewBookings = document.getElementById('viewBookings');
    const navApi = document.getElementById('navLinkApiGuide');
    const navBookings = document.getElementById('navLinkBookings');

    if (tab === 'bookings') {
        if (viewApiGuide) viewApiGuide.classList.add('d-none');
        if (viewBookings) viewBookings.classList.remove('d-none');
        if (navApi) navApi.classList.remove('active');
        if (navBookings) navBookings.classList.add('active');
        window.location.hash = 'bookings';
    } else {
        if (viewBookings) viewBookings.classList.add('d-none');
        if (viewApiGuide) viewApiGuide.classList.remove('d-none');
        if (navBookings) navBookings.classList.remove('active');
        if (navApi) navApi.classList.add('active');
        window.location.hash = 'api-guide';
    }
}

// =============================================================================
// Live API Tester (Interactive "Click button to try live")
// =============================================================================
function openLiveApiModal(method, pathTemplate, opName) {
    currentLiveMethod = method;
    currentLivePathTemplate = pathTemplate;

    const modalTitle = document.getElementById('liveApiModalLabel');
    const badge = document.getElementById('modalHttpBadge');
    const pathInput = document.getElementById('liveApiPath');
    const paramsContainer = document.getElementById('liveParamsContainer');
    const paramsFields = document.getElementById('liveParamsFields');
    const bodyContainer = document.getElementById('liveBodyContainer');
    const bodyTextarea = document.getElementById('liveRequestBody');
    const statusBadge = document.getElementById('liveStatusBadge');
    const responseOutput = document.getElementById('liveResponseOutput');

    if (modalTitle) modalTitle.textContent = `${opName} - Try Live`;

    if (badge) {
        badge.textContent = method;
        badge.className = 'btn-http-badge btn-http-' + method.toLowerCase();
    }

    if (pathInput) pathInput.value = pathTemplate;
    if (statusBadge) statusBadge.classList.add('d-none');
    if (responseOutput) responseOutput.textContent = 'Click "Send Request" to test this endpoint live.';

    // Check parameters
    if (paramsFields) paramsFields.innerHTML = '';
    let hasParams = false;

    if (pathTemplate.includes('{id}')) {
        hasParams = true;
        paramsFields.innerHTML += `
            <div class="col-12 col-md-6">
                <label class="form-label small text-muted">Path: id</label>
                <input type="number" id="liveParam_id" class="form-control form-control-sm" value="1" min="1">
            </div>
        `;
    }

    if (pathTemplate.includes('/reports/dates')) {
        hasParams = true;
        paramsFields.innerHTML += `
            <div class="col-6">
                <label class="form-label small text-muted">start (YYYY-MM-DD)</label>
                <input type="date" id="liveParam_start" class="form-control form-control-sm" value="2026-12-01">
            </div>
            <div class="col-6">
                <label class="form-label small text-muted">end (YYYY-MM-DD)</label>
                <input type="date" id="liveParam_end" class="form-control form-control-sm" value="2027-02-28">
            </div>
        `;
    }

    if (pathTemplate.includes('/reports/capacity')) {
        hasParams = true;
        paramsFields.innerHTML += `
            <div class="col-12 col-md-6">
                <label class="form-label small text-muted">minCapacity</label>
                <input type="number" id="liveParam_minCapacity" class="form-control form-control-sm" value="500">
            </div>
        `;
    }

    if (pathTemplate.includes('/reports/status')) {
        hasParams = true;
        paramsFields.innerHTML += `
            <div class="col-12 col-md-6">
                <label class="form-label small text-muted">status</label>
                <select id="liveParam_status" class="form-select form-select-sm">
                    <option value="CONFIRMED" selected>CONFIRMED</option>
                    <option value="PENDING">PENDING</option>
                    <option value="CANCELLED">CANCELLED</option>
                </select>
            </div>
        `;
    }

    if (pathTemplate.includes('/search')) {
        hasParams = true;
        paramsFields.innerHTML += `
            <div class="col-12 col-md-6">
                <label class="form-label small text-muted">keyword</label>
                <input type="text" id="liveParam_keyword" class="form-control form-control-sm" value="Palace">
            </div>
        `;
    }

    if (paramsContainer) {
        if (hasParams) paramsContainer.classList.remove('d-none');
        else paramsContainer.classList.add('d-none');
    }

    // Body container for POST/PUT
    if (bodyContainer) {
        if (method === 'POST') {
            bodyContainer.classList.remove('d-none');
            bodyTextarea.value = JSON.stringify({
                customerName: "Rahul Sharma",
                hallName: "Royal Grand Banquet Hall",
                eventDate: "2027-02-15",
                hallCapacity: 600,
                rentAmount: 95000.00,
                bookingStatus: "CONFIRMED"
            }, null, 2);
        } else if (method === 'PUT') {
            bodyContainer.classList.remove('d-none');
            bodyTextarea.value = JSON.stringify({
                customerName: "Rajesh Kumar (Updated)",
                hallName: "Grand Palace Convention Center",
                eventDate: "2026-12-15",
                hallCapacity: 850,
                rentAmount: 130000.00,
                bookingStatus: "CONFIRMED"
            }, null, 2);
        } else {
            bodyContainer.classList.add('d-none');
        }
    }

    if (liveApiModalInstance) liveApiModalInstance.show();
}

async function executeLiveApiRequest() {
    const btn = document.getElementById('btnExecuteLiveApi');
    const statusBadge = document.getElementById('liveStatusBadge');
    const responseOutput = document.getElementById('liveResponseOutput');

    let finalPath = currentLivePathTemplate;

    // Replace path variables
    const idInput = document.getElementById('liveParam_id');
    if (idInput && finalPath.includes('{id}')) {
        finalPath = finalPath.replace('{id}', idInput.value.trim());
    }

    // Append query params
    const qParams = new URLSearchParams();
    const startInput = document.getElementById('liveParam_start');
    const endInput = document.getElementById('liveParam_end');
    const minCapInput = document.getElementById('liveParam_minCapacity');
    const statusInput = document.getElementById('liveParam_status');
    const keywordInput = document.getElementById('liveParam_keyword');

    if (startInput && endInput) {
        qParams.append('start', startInput.value);
        qParams.append('end', endInput.value);
    }
    if (minCapInput) qParams.append('minCapacity', minCapInput.value);
    if (statusInput) qParams.append('status', statusInput.value);
    if (keywordInput) qParams.append('keyword', keywordInput.value);

    const queryString = qParams.toString();
    const fullUrl = queryString ? `${finalPath}?${queryString}` : finalPath;

    // Target URL
    const targetUrl = (window.location.protocol === 'file:')
        ? `http://localhost:8080${fullUrl}`
        : fullUrl;

    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Sending...';
    }

    try {
        const fetchOptions = {
            method: currentLiveMethod,
            headers: { 'Accept': 'application/json' }
        };

        if (currentLiveMethod === 'POST' || currentLiveMethod === 'PUT') {
            fetchOptions.headers['Content-Type'] = 'application/json';
            fetchOptions.body = document.getElementById('liveRequestBody').value;
        }

        const response = await fetch(targetUrl, fetchOptions);

        if (statusBadge) {
            statusBadge.classList.remove('d-none', 'bg-success', 'bg-danger', 'bg-warning', 'bg-secondary');
            if (response.status >= 200 && response.status < 300) {
                statusBadge.classList.add('bg-success');
            } else if (response.status >= 400 && response.status < 500) {
                statusBadge.classList.add('bg-warning', 'text-dark');
            } else {
                statusBadge.classList.add('bg-danger');
            }
            statusBadge.textContent = `Status: ${response.status} ${response.statusText}`;
        }

        if (response.status === 204) {
            responseOutput.textContent = 'HTTP 204 No Content (Action successfully executed with empty response body).';
        } else {
            const json = await response.json();
            responseOutput.textContent = JSON.stringify(json, null, 2);
        }

        // Refresh bookings in background
        loadBookings();
    } catch (error) {
        if (statusBadge) {
            statusBadge.classList.remove('d-none');
            statusBadge.classList.add('bg-danger');
            statusBadge.textContent = 'Connection Error';
        }
        responseOutput.textContent = `Error connecting to backend: ${error.message}\nMake sure Spring Boot is running on http://localhost:8080.`;
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="bi bi-play-fill me-1"></i> Send Request';
        }
    }
}

// =============================================================================
<<<<<<< HEAD
=======
<<<<<<< HEAD
// Customer Name Validation (letters A-Z / a-z only, real-time + paste)
// =============================================================================
const NON_LETTER_REGEX = /[^A-Za-z]/g;   // anything that is NOT an English letter

function sanitizeCustomerName(value) {
    return (value || '').replace(NON_LETTER_REGEX, '');
}

function setupCustomerNameValidation() {
    ['addCustomerName', 'editCustomerName'].forEach(id => {
        const input = document.getElementById(id);
        if (!input) return;

        // Typing, autofill, drag-and-drop, undo/redo, mobile keyboards
        input.addEventListener('input', () => {
            // Don't interfere while an IME composition is still in progress
            if (input.isComposing) return;
            const cleaned = sanitizeCustomerName(input.value);
            if (cleaned === input.value) return;

            // Keep the caret where the user was typing
            const caret = input.selectionStart ?? input.value.length;
            const caretClean = sanitizeCustomerName(input.value.slice(0, caret)).length;
            input.value = cleaned;
            input.setSelectionRange(caretClean, caretClean);
        });

        // Finish IME composition (e.g. non-English keyboards) then clean
        input.addEventListener('compositionend', () => {
            input.value = sanitizeCustomerName(input.value);
        });

        // Paste: insert only the valid letters at the cursor position
        input.addEventListener('paste', (e) => {
            e.preventDefault();
            const text = (e.clipboardData || window.clipboardData).getData('text');
            let clean = sanitizeCustomerName(text);

            const start = input.selectionStart;
            const end = input.selectionEnd;
            const max = input.maxLength > 0 ? input.maxLength : Infinity;
            const room = max - (input.value.length - (end - start));
            clean = clean.slice(0, Math.max(room, 0));

            input.setRangeText(clean, start, end, 'end');
        });
    });
}

// =============================================================================
=======
>>>>>>> 182f76f1f22686e8e3fca7fa77cc9da30a7f1576
>>>>>>> 27be47d282a03cbb245767bb41c633d32def5861
// Date & CRUD Operations
// =============================================================================
function setupDatePickers() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const addDate = document.getElementById('addEventDate');
    if (addDate) addDate.min = tomorrowStr;

    const editDate = document.getElementById('editEventDate');
    if (editDate) editDate.min = tomorrowStr;
}

async function loadBookings() {
    showLoading(true);
    try {
        const response = await fetch(API_BASE_URL, { headers: { 'Accept': 'application/json' } });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const bookings = await response.json();
        isBackendLive = true;
        currentBookingsCache = bookings;
        renderBookingsTable(bookings);
        updateBookingCountBadge(bookings.length);
        loadDashboardSummary();
    } catch (err) {
        isBackendLive = false;
        renderBookingsTable(currentBookingsCache);
        updateBookingCountBadge(currentBookingsCache.length, 'Demo Preview');
        computeLocalSummary(currentBookingsCache);
    } finally {
        showLoading(false);
    }
}

async function addBooking(payload) {
    const errorBanner = document.getElementById('addModalError');
    const submitBtn = document.getElementById('addSubmitBtn');

    if (errorBanner) errorBanner.classList.add('d-none');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Saving...';
    }

    try {
        if (!isBackendLive) {
            const newId = currentBookingsCache.length > 0 ? Math.max(...currentBookingsCache.map(b => b.bookingId)) + 1 : 1;
            currentBookingsCache.unshift({ bookingId: newId, ...payload });
            showToast('success', `Booking #${newId} created!`);
            if (addModalInstance) addModalInstance.hide();
            document.getElementById('addBookingForm').reset();
            renderBookingsTable(currentBookingsCache);
            computeLocalSummary(currentBookingsCache);
            return;
        }

        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.status === 201) {
            const created = await response.json();
            showToast('success', `Booking #${created.bookingId} created successfully!`);
            if (addModalInstance) addModalInstance.hide();
            document.getElementById('addBookingForm').reset();
            loadBookings();
            return;
        }

        const errorData = await response.json();
        let msg = errorData.message || 'Failed to save booking.';
        if (errorData.validationErrors) {
            msg = Object.values(errorData.validationErrors).join('<br>• ');
        }
        if (errorBanner) {
            errorBanner.innerHTML = msg;
            errorBanner.classList.remove('d-none');
        }
    } catch (err) {
        if (errorBanner) {
            errorBanner.textContent = err.message;
            errorBanner.classList.remove('d-none');
        }
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Save Booking';
        }
    }
}

async function getBookingById(id) {
    if (!isBackendLive) {
        return currentBookingsCache.find(b => b.bookingId === id) || null;
    }
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`);
        if (!response.ok) throw new Error('Not found');
        return await response.json();
    } catch (e) {
        showToast('danger', `Booking #${id} not found.`);
        return null;
    }
}

async function updateBooking(id, payload) {
    const errorBanner = document.getElementById('editModalError');
    const submitBtn = document.getElementById('editSubmitBtn');

    if (errorBanner) errorBanner.classList.add('d-none');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Updating...';
    }

    try {
        if (!isBackendLive) {
            const idx = currentBookingsCache.findIndex(b => b.bookingId === parseInt(id, 10));
            if (idx !== -1) {
                currentBookingsCache[idx] = { ...payload, bookingId: parseInt(id, 10) };
                showToast('success', `Booking #${id} updated!`);
                if (editModalInstance) editModalInstance.hide();
                renderBookingsTable(currentBookingsCache);
                computeLocalSummary(currentBookingsCache);
            }
            return;
        }

        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.status === 200) {
            showToast('success', `Booking #${id} updated successfully!`);
            if (editModalInstance) editModalInstance.hide();
            loadBookings();
            return;
        }

        const errorData = await response.json();
        let msg = errorData.message || 'Failed to update booking.';
        if (errorData.validationErrors) msg = Object.values(errorData.validationErrors).join('<br>• ');
        if (errorBanner) {
            errorBanner.innerHTML = msg;
            errorBanner.classList.remove('d-none');
        }
    } catch (e) {
        if (errorBanner) {
            errorBanner.textContent = e.message;
            errorBanner.classList.remove('d-none');
        }
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Update Booking';
        }
    }
}

async function deleteBooking(id) {
    const btn = document.getElementById('confirmDeleteBtn');
    if (btn) {
        btn.disabled = true;
        btn.textContent = 'Deleting...';
    }

    try {
        if (!isBackendLive) {
            currentBookingsCache = currentBookingsCache.filter(b => b.bookingId !== parseInt(id, 10));
            showToast('success', `Booking #${id} deleted.`);
            if (deleteModalInstance) deleteModalInstance.hide();
            renderBookingsTable(currentBookingsCache);
            computeLocalSummary(currentBookingsCache);
            return;
        }

        const res = await fetch(`${API_BASE_URL}/${id}`, { method: 'DELETE' });
        if (res.status === 204 || res.ok) {
            showToast('success', `Booking #${id} deleted.`);
            if (deleteModalInstance) deleteModalInstance.hide();
            loadBookings();
        }
    } catch (e) {
        showToast('danger', 'Failed to delete booking.');
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.textContent = 'Delete';
        }
    }
}

// Filters & Reports
async function filterByDate() {
    const s = document.getElementById('filterStartDate').value;
    const e = document.getElementById('filterEndDate').value;
    if (!s || !e) {
        loadBookings();
        return;
    }

    if (!isBackendLive) {
        const data = currentBookingsCache.filter(b => b.eventDate >= s && b.eventDate <= e);
        renderBookingsTable(data);
        updateBookingCountBadge(data.length, `Dates: ${s} to ${e}`);
        return;
    }

    showLoading(true);
    try {
        const res = await fetch(`${API_BASE_URL}/reports/dates?start=${s}&end=${e}`);
        const data = await res.json();
        renderBookingsTable(data);
        updateBookingCountBadge(data.length, `Dates: ${s} to ${e}`);
    } catch (err) {
        loadBookings();
    } finally {
        showLoading(false);
    }
}

async function filterByCapacity() {
    const minCap = parseInt(document.getElementById('filterMinCapacity').value, 10);
    if (isNaN(minCap) || minCap <= 0) {
        loadBookings();
        return;
    }

    if (!isBackendLive) {
        const data = currentBookingsCache.filter(b => b.hallCapacity >= minCap);
        renderBookingsTable(data);
        updateBookingCountBadge(data.length, `Capacity ≥ ${minCap}`);
        return;
    }

    showLoading(true);
    try {
        const res = await fetch(`${API_BASE_URL}/reports/capacity?minCapacity=${minCap}`);
        const data = await res.json();
        renderBookingsTable(data);
        updateBookingCountBadge(data.length, `Capacity ≥ ${minCap}`);
    } catch (err) {
        loadBookings();
    } finally {
        showLoading(false);
    }
}

async function filterByStatus() {
    const status = document.getElementById('filterStatusSelect').value;
    if (!status) {
        loadBookings();
        return;
    }

    if (!isBackendLive) {
        const data = currentBookingsCache.filter(b => (b.bookingStatus || '').toUpperCase() === status.toUpperCase());
        renderBookingsTable(data);
        updateBookingCountBadge(data.length, `Status: ${status}`);
        return;
    }

    showLoading(true);
    try {
        const res = await fetch(`${API_BASE_URL}/reports/status?status=${status}`);
        const data = await res.json();
        renderBookingsTable(data);
        updateBookingCountBadge(data.length, `Status: ${status}`);
    } catch (err) {
        loadBookings();
    } finally {
        showLoading(false);
    }
}

async function searchBookings(query) {
    if (!isBackendLive) {
        const q = query.toLowerCase();
        const data = currentBookingsCache.filter(b =>
            (b.customerName && b.customerName.toLowerCase().includes(q)) ||
            (b.hallName && b.hallName.toLowerCase().includes(q))
        );
        renderBookingsTable(data);
        updateBookingCountBadge(data.length, `Search: "${query}"`);
        return;
    }

    showLoading(true);
    try {
        const res = await fetch(`${API_BASE_URL}/search?keyword=${encodeURIComponent(query)}`);
        const data = await res.json();
        renderBookingsTable(data);
        updateBookingCountBadge(data.length, `Search: "${query}"`);
    } catch (err) {
        loadBookings();
    } finally {
        showLoading(false);
    }
}

function handleGlobalSearch(event) {
    const query = event.target.value.trim();
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
        if (query.length > 0) searchBookings(query);
        else loadBookings();
    }, 300);
}

<<<<<<< HEAD
function resetFilters() {
    document.getElementById('globalSearchInput').value = '';
=======
function filterByHall() {
    const hall = document.getElementById('filterHallSelect').value;
    if (!hall) {
        loadBookings();
        return;
    }

    if (!isBackendLive) {
        const data = currentBookingsCache.filter(b => (b.hallName || '').toLowerCase().includes(hall.toLowerCase()));
        renderBookingsTable(data);
        updateBookingCountBadge(data.length, `Hall: ${hall}`);
        return;
    }

    searchBookings(hall);
}

function resetFilters() {
    document.getElementById('globalSearchInput').value = '';
    if (document.getElementById('filterHallSelect')) document.getElementById('filterHallSelect').value = '';
>>>>>>> 27be47d282a03cbb245767bb41c633d32def5861
    document.getElementById('filterStatusSelect').value = '';
    document.getElementById('filterMinCapacity').value = '';
    document.getElementById('filterStartDate').value = '';
    document.getElementById('filterEndDate').value = '';
    loadBookings();
}

<<<<<<< HEAD
=======
// Hall Select Change Handler (Supports Predefined Presets & "Other")
function handleHallSelectChange(mode) {
    const isAdd = mode === 'add';
    const select = document.getElementById(isAdd ? 'addHallSelect' : 'editHallSelect');
    const container = document.getElementById(isAdd ? 'addCustomHallContainer' : 'editCustomHallContainer');
    const customInput = document.getElementById(isAdd ? 'addCustomHallName' : 'editCustomHallName');
    const capacityInput = document.getElementById(isAdd ? 'addHallCapacity' : 'editHallCapacity');
    const rentInput = document.getElementById(isAdd ? 'addRentAmount' : 'editRentAmount');

    if (!select) return;

    if (select.value === 'OTHER') {
        container.classList.remove('d-none');
        customInput.required = true;
        customInput.focus();
        if (isAdd) {
            capacityInput.value = '';
            rentInput.value = '';
        }
    } else {
        container.classList.add('d-none');
        customInput.required = false;
        customInput.value = '';

        // Auto-populate default capacity and rent for this hall
        const matched = MARRIAGE_HALLS.find(h => h.name.toLowerCase() === select.value.toLowerCase());
        if (matched) {
            capacityInput.value = matched.capacity;
            rentInput.value = matched.rent;
        }
    }
}

>>>>>>> 27be47d282a03cbb245767bb41c633d32def5861
// Table rendering
function renderBookingsTable(bookings) {
    const tbody = document.getElementById('bookingsTableBody');
    const emptyState = document.getElementById('emptyState');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (!bookings || bookings.length === 0) {
        if (emptyState) emptyState.classList.remove('d-none');
        return;
    }
    if (emptyState) emptyState.classList.add('d-none');

    bookings.forEach(b => {
        const tr = document.createElement('tr');
        const st = (b.bookingStatus || '').toUpperCase();
        let badgeClass = 'badge-status-pending';
        if (st === 'CONFIRMED') badgeClass = 'badge-status-confirmed';
        else if (st === 'CANCELLED') badgeClass = 'badge-status-cancelled';

        tr.innerHTML = `
            <td class="ps-3 fw-bold text-muted">#${b.bookingId}</td>
            <td class="fw-semibold text-dark">${escapeHtml(b.customerName)}</td>
            <td>${escapeHtml(b.hallName)}</td>
            <td>${b.eventDate}</td>
            <td><span class="badge bg-light text-dark border">${b.hallCapacity} Guests</span></td>
            <td class="fw-semibold">₹ ${Number(b.rentAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
            <td><span class="badge ${badgeClass} px-2 py-1 rounded-pill">${st}</span></td>
            <td class="text-end pe-3">
                <button class="btn btn-outline-warning btn-sm me-1" onclick="openEditModal(${b.bookingId})">
                    <i class="bi bi-pencil-fill"></i>
                </button>
                <button class="btn btn-outline-danger btn-sm" onclick="openDeleteModal(${b.bookingId}, '${escapeJsString(b.customerName)}', '${escapeJsString(b.hallName)}', '${b.eventDate}')">
                    <i class="bi bi-trash-fill"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function updateBookingCountBadge(count, filterNote = '') {
    const badge = document.getElementById('bookingCountBadge');
    if (badge) {
        badge.textContent = filterNote ? `Showing ${count} bookings (${filterNote})` : `Showing ${count} bookings`;
    }
}

function showLoading(isLoading) {
    const loadingState = document.getElementById('loadingState');
    if (loadingState) {
        if (isLoading) loadingState.classList.remove('d-none');
        else loadingState.classList.add('d-none');
    }
}

// Summary Calculation
async function loadDashboardSummary() {
    if (!isBackendLive) {
        computeLocalSummary(currentBookingsCache);
        return;
    }
    try {
        const res = await fetch(`${API_BASE_URL}/reports/summary`);
        if (!res.ok) return;
        const s = await res.json();
        updateSummaryUI(s.totalBookings || 0, s.confirmedBookings || 0, s.pendingBookings || 0, s.cancelledBookings || 0);
    } catch (e) {
        computeLocalSummary(currentBookingsCache);
    }
}

function computeLocalSummary(data) {
    const total = data.length;
    const confirmed = data.filter(b => (b.bookingStatus || '').toUpperCase() === 'CONFIRMED').length;
    const pending = data.filter(b => (b.bookingStatus || '').toUpperCase() === 'PENDING').length;
    const cancelled = data.filter(b => (b.bookingStatus || '').toUpperCase() === 'CANCELLED').length;
    updateSummaryUI(total, confirmed, pending, cancelled);
}

function updateSummaryUI(total, confirmed, pending, cancelled) {
    const elT = document.getElementById('statTotalBookings');
    const elC = document.getElementById('statConfirmedBookings');
    const elP = document.getElementById('statPendingBookings');
    const elX = document.getElementById('statCancelledBookings');
    if (elT) elT.textContent = total;
    if (elC) elC.textContent = confirmed;
    if (elP) elP.textContent = pending;
    if (elX) elX.textContent = cancelled;
}

// Modal Form Actions
function openAddModal() {
    document.getElementById('addBookingForm').reset();
    document.getElementById('addModalError').classList.add('d-none');
<<<<<<< HEAD
=======

    // Reset hall dropdown & custom container
    const hallSelect = document.getElementById('addHallSelect');
    if (hallSelect) hallSelect.value = '';
    const customContainer = document.getElementById('addCustomHallContainer');
    if (customContainer) customContainer.classList.add('d-none');
    const customInput = document.getElementById('addCustomHallName');
    if (customInput) {
        customInput.value = '';
        customInput.required = false;
    }

>>>>>>> 27be47d282a03cbb245767bb41c633d32def5861
    setupDatePickers();
    if (addModalInstance) addModalInstance.show();
}

function handleAddBookingSubmit(e) {
    e.preventDefault();
<<<<<<< HEAD
    const payload = {
        customerName: document.getElementById('addCustomerName').value.trim(),
        hallName: document.getElementById('addHallName').value.trim(),
=======

    const hallSelect = document.getElementById('addHallSelect');
    let hallName = '';
    if (hallSelect && hallSelect.value === 'OTHER') {
        hallName = document.getElementById('addCustomHallName').value.trim();
        if (!hallName) {
            showToast('warning', 'Please enter the custom hall name.');
            return;
        }
    } else if (hallSelect) {
        hallName = (hallSelect.value || '').trim();
        if (!hallName) {
            showToast('warning', 'Please select a marriage hall from the dropdown.');
            return;
        }
    }

    const payload = {
<<<<<<< HEAD
        customerName: sanitizeCustomerName(document.getElementById('addCustomerName').value),
=======
        customerName: document.getElementById('addCustomerName').value.trim(),
>>>>>>> 182f76f1f22686e8e3fca7fa77cc9da30a7f1576
        hallName: hallName,
>>>>>>> 27be47d282a03cbb245767bb41c633d32def5861
        eventDate: document.getElementById('addEventDate').value,
        hallCapacity: parseInt(document.getElementById('addHallCapacity').value, 10),
        rentAmount: parseFloat(document.getElementById('addRentAmount').value),
        bookingStatus: document.getElementById('addBookingStatus').value
    };
    addBooking(payload);
}

async function openEditModal(id) {
    const b = await getBookingById(id);
    if (!b) return;
    document.getElementById('editBookingId').value = b.bookingId;
    document.getElementById('editCustomerName').value = b.customerName;
<<<<<<< HEAD
    document.getElementById('editHallName').value = b.hallName;
=======

    // Set Hall dropdown & "Other" field
    const hallSelect = document.getElementById('editHallSelect');
    const customContainer = document.getElementById('editCustomHallContainer');
    const customInput = document.getElementById('editCustomHallName');
    const existingHall = (b.hallName || '').trim();
    const matched = MARRIAGE_HALLS.find(h => h.name.toLowerCase() === existingHall.toLowerCase());

    if (matched && hallSelect) {
        hallSelect.value = matched.name;
        if (customContainer) customContainer.classList.add('d-none');
        if (customInput) {
            customInput.required = false;
            customInput.value = '';
        }
    } else if (hallSelect) {
        hallSelect.value = 'OTHER';
        if (customContainer) customContainer.classList.remove('d-none');
        if (customInput) {
            customInput.required = true;
            customInput.value = existingHall;
        }
    }

>>>>>>> 27be47d282a03cbb245767bb41c633d32def5861
    document.getElementById('editEventDate').value = b.eventDate;
    document.getElementById('editHallCapacity').value = b.hallCapacity;
    document.getElementById('editRentAmount').value = b.rentAmount;
    document.getElementById('editBookingStatus').value = b.bookingStatus;
    document.getElementById('editModalError').classList.add('d-none');
    if (editModalInstance) editModalInstance.show();
}

function handleEditBookingSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('editBookingId').value;
<<<<<<< HEAD
    const payload = {
        bookingId: parseInt(id, 10),
        customerName: document.getElementById('editCustomerName').value.trim(),
        hallName: document.getElementById('editHallName').value.trim(),
=======

    const hallSelect = document.getElementById('editHallSelect');
    let hallName = '';
    if (hallSelect && hallSelect.value === 'OTHER') {
        hallName = document.getElementById('editCustomHallName').value.trim();
        if (!hallName) {
            showToast('warning', 'Please enter the custom hall name.');
            return;
        }
    } else if (hallSelect) {
        hallName = (hallSelect.value || '').trim();
        if (!hallName) {
            showToast('warning', 'Please select a marriage hall from the dropdown.');
            return;
        }
    }

    const payload = {
        bookingId: parseInt(id, 10),
<<<<<<< HEAD
        customerName: sanitizeCustomerName(document.getElementById('editCustomerName').value),
=======
        customerName: document.getElementById('editCustomerName').value.trim(),
>>>>>>> 182f76f1f22686e8e3fca7fa77cc9da30a7f1576
        hallName: hallName,
>>>>>>> 27be47d282a03cbb245767bb41c633d32def5861
        eventDate: document.getElementById('editEventDate').value,
        hallCapacity: parseInt(document.getElementById('editHallCapacity').value, 10),
        rentAmount: parseFloat(document.getElementById('editRentAmount').value),
        bookingStatus: document.getElementById('editBookingStatus').value
    };
    updateBooking(id, payload);
}

function openDeleteModal(id, cust, hall, dt) {
    document.getElementById('deleteBookingId').value = id;
    document.getElementById('deleteModalBookingId').textContent = `#${id}`;
    document.getElementById('deleteModalCustomerName').textContent = cust;
    document.getElementById('deleteModalHallName').textContent = hall;
    document.getElementById('deleteModalEventDate').textContent = dt;
    if (deleteModalInstance) deleteModalInstance.show();
}

function confirmDeleteBooking() {
    const id = document.getElementById('deleteBookingId').value;
    if (id) deleteBooking(id);
}

function showToast(type, msg) {
    const toastEl = document.getElementById('liveToast');
    const toastBody = document.getElementById('toastMessage');
    if (!toastEl || !toastBody) return;
    toastEl.className = `toast align-items-center text-white border-0 shadow bg-${type}`;
    toastBody.textContent = msg;
    if (toastInstance) toastInstance.show();
}

function escapeHtml(str) {
    return str ? str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") : '';
}

function escapeJsString(str) {
    return str ? str.replace(/'/g, "\\'") : '';
<<<<<<< HEAD
}
=======
<<<<<<< HEAD
}
=======
}
>>>>>>> 182f76f1f22686e8e3fca7fa77cc9da30a7f1576
>>>>>>> 27be47d282a03cbb245767bb41c633d32def5861
