
/**
 * =============================================================================
 * Marriage Hall Booking Management System - Application JavaScript
 * Includes: Dual-view routing (Bookings & API Guide), Live API Tester, and CRUD
 * =============================================================================
 */

const API_BASE_URL = (window.location.protocol === 'file:')
    ? 'http://localhost:8080/api/v1/hall-bookings'
    : '/api/v1/hall-bookings';

// Fallback preview data
const INITIAL_FALLBACK_DATA = [
    { bookingId: 1, customerName: "Rajesh Kumar", hallName: "Grand Palace Convention Center", eventDate: "2026-12-15", hallCapacity: 800, rentAmount: 125000, bookingStatus: "CONFIRMED" },
    { bookingId: 2, customerName: "Priya Sharma", hallName: "Royal Orchid Banquet Hall", eventDate: "2026-12-20", hallCapacity: 350, rentAmount: 65000, bookingStatus: "CONFIRMED" },
    { bookingId: 3, customerName: "Amitabh Verma", hallName: "Shree Krishna Kalyana Mandapam", eventDate: "2027-01-10", hallCapacity: 1200, rentAmount: 180000, bookingStatus: "PENDING" },
    { bookingId: 4, customerName: "Sneha Patel", hallName: "Mayura Grand Convention Hall", eventDate: "2027-01-18", hallCapacity: 450, rentAmount: 85000, bookingStatus: "CONFIRMED" },
    { bookingId: 5, customerName: "Vikramaditya Rao", hallName: "Golden Leaf Luxury Banquets", eventDate: "2027-02-05", hallCapacity: 600, rentAmount: 110000, bookingStatus: "CONFIRMED" },
    { bookingId: 6, customerName: "Ananya Deshmukh", hallName: "Emerald Gardens Marriage Hall", eventDate: "2027-02-14", hallCapacity: 250, rentAmount: 48000, bookingStatus: "CANCELLED" },
    { bookingId: 7, customerName: "Suresh Menon", hallName: "Sapphire Heritage Mandap", eventDate: "2027-03-01", hallCapacity: 500, rentAmount: 95000, bookingStatus: "PENDING" },
    { bookingId: 8, customerName: "Kavita Iyer", hallName: "Venkateshwara Kalyana Mandapam", eventDate: "2027-03-12", hallCapacity: 1000, rentAmount: 150000, bookingStatus: "CONFIRMED" },
    { bookingId: 9, customerName: "Rohan Malhotra", hallName: "Kohinoor Ballroom & Banquets", eventDate: "2027-04-05", hallCapacity: 700, rentAmount: 130000, bookingStatus: "CONFIRMED" },
    { bookingId: 10, customerName: "Divya Nair", hallName: "Lotus Grand Residency Hall", eventDate: "2027-04-20", hallCapacity: 300, rentAmount: 55000, bookingStatus: "CANCELLED" }
];

const MARRIAGE_HALLS = [
    { name: "Grand Palace Convention Center", capacity: 800, rent: 125000 },
    { name: "Royal Orchid Banquet Hall", capacity: 350, rent: 65000 },
    { name: "Shree Krishna Kalyana Mandapam", capacity: 1200, rent: 180000 },
    { name: "Mayura Grand Convention Hall", capacity: 450, rent: 85000 },
    { name: "Golden Leaf Luxury Banquets", capacity: 600, rent: 110000 },
    { name: "Emerald Gardens Marriage Hall", capacity: 250, rent: 48000 },
    { name: "Sapphire Heritage Mandap", capacity: 500, rent: 95000 },
    { name: "Venkateshwara Kalyana Mandapam", capacity: 1000, rent: 150000 },
    { name: "Kohinoor Ballroom & Banquets", capacity: 700, rent: 130000 },
    { name: "Lotus Grand Residency Hall", capacity: 300, rent: 55000 }
];

let currentBookingsCache = [...INITIAL_FALLBACK_DATA];
let isBackendLive = false;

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

    const hash = window.location.hash.replace('#', '');

    if (hash === 'bookings') {
        switchTab('bookings');
    } else {
        switchTab('api-guide');
    }

    loadBookings();
});

// =============================================================================
// Tab Switching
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
// Live API Tester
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

    if (paramsFields) paramsFields.innerHTML = '';

    let hasParams = false;

    if (pathTemplate.includes('{id}')) {
        hasParams = true;
        paramsFields.innerHTML += `
            <div class="col-12 col-md-6">
                <label class="form-label small text-muted">Path: id</label>
                <input type="number" id="liveParam_id" class="form-control form-control-sm" value="1" min="1">
            </div>`;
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
            </div>`;
    }

    if (pathTemplate.includes('/reports/capacity')) {
        hasParams = true;
        paramsFields.innerHTML += `
            <div class="col-12 col-md-6">
                <label class="form-label small text-muted">minCapacity</label>
                <input type="number" id="liveParam_minCapacity" class="form-control form-control-sm" value="500">
            </div>`;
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
            </div>`;
    }

    if (pathTemplate.includes('/search')) {
        hasParams = true;
        paramsFields.innerHTML += `
            <div class="col-12 col-md-6">
                <label class="form-label small text-muted">keyword</label>
                <input type="text" id="liveParam_keyword" class="form-control form-control-sm" value="Palace">
            </div>`;
    }

    if (paramsContainer) {
        paramsContainer.classList.toggle('d-none', !hasParams);
    }

    if (bodyContainer) {
        if (method === 'POST') {
            bodyContainer.classList.remove('d-none');
            bodyTextarea.value = JSON.stringify({
                customerName: "Rahul Sharma",
                hallName: "Royal Grand Banquet Hall",
                eventDate: "2027-02-15",
                hallCapacity: 600,
                rentAmount: 95000,
                bookingStatus: "CONFIRMED"
            }, null, 2);
        } else if (method === 'PUT') {
            bodyContainer.classList.remove('d-none');
            bodyTextarea.value = JSON.stringify({
                customerName: "Rajesh Kumar (Updated)",
                hallName: "Grand Palace Convention Center",
                eventDate: "2026-12-15",
                hallCapacity: 850,
                rentAmount: 130000,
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

    const idInput = document.getElementById('liveParam_id');

    if (idInput && finalPath.includes('{id}')) {
        finalPath = finalPath.replace('{id}', idInput.value.trim());
    }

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

    const targetUrl = window.location.protocol === 'file:'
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
            responseOutput.textContent = 'HTTP 204 No Content.';
        } else {
            const text = await response.text();
            try {
                responseOutput.textContent = JSON.stringify(JSON.parse(text), null, 2);
            } catch {
                responseOutput.textContent = text;
            }
        }

        await loadBookings();

    } catch (error) {
        if (statusBadge) {
            statusBadge.classList.remove('d-none');
            statusBadge.classList.add('bg-danger');
            statusBadge.textContent = 'Connection Error';
        }

        responseOutput.textContent = `Error connecting to backend: ${error.message}`;
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="bi bi-play-fill me-1"></i> Send Request';
        }
    }
}

// =============================================================================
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
        const response = await fetch(API_BASE_URL, {
            headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const bookings = await response.json();

        if (!Array.isArray(bookings)) {
            throw new Error('Invalid bookings response');
        }

        isBackendLive = true;
        currentBookingsCache = bookings;

        renderBookingsTable(bookings);
        updateBookingCountBadge(bookings.length);
        await loadDashboardSummary();

    } catch (err) {
        console.error('Failed to load bookings:', err);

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
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (response.status === 201 || response.ok) {
            const created = await response.json();

            showToast('success', `Booking #${created.bookingId} created successfully!`);

            if (addModalInstance) addModalInstance.hide();

            document.getElementById('addBookingForm').reset();

            await loadBookings();
            return;
        }

        const errorText = await response.text();
        let msg = errorText || 'Failed to save booking.';

        try {
            const errorData = JSON.parse(errorText);
            msg = errorData.message || msg;

            if (errorData.validationErrors) {
                msg = Object.values(errorData.validationErrors).join('\n');
            }
        } catch {}

        if (errorBanner) {
            errorBanner.textContent = msg;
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
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`);

        if (!response.ok) throw new Error('Booking not found');

        return await response.json();

    } catch (error) {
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
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || `HTTP ${response.status}`);
        }

        showToast('success', `Booking #${id} updated successfully!`);

        if (editModalInstance) editModalInstance.hide();

        await loadBookings();

    } catch (error) {
        if (errorBanner) {
            errorBanner.textContent = error.message;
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
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok && response.status !== 204) {
            throw new Error(`HTTP ${response.status}`);
        }

        showToast('success', `Booking #${id} deleted.`);

        if (deleteModalInstance) deleteModalInstance.hide();

        await loadBookings();

    } catch (error) {
        showToast('danger', 'Failed to delete booking.');
        console.error(error);
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.textContent = 'Delete';
        }
    }
}

// =============================================================================
// Filters & Reports
// =============================================================================

async function filterByDate() {
    const start = document.getElementById('filterStartDate').value;
    const end = document.getElementById('filterEndDate').value;

    if (!start || !end) {
        loadBookings();
        return;
    }

    await fetchAndRender(`${API_BASE_URL}/reports/dates?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`);
}

async function filterByCapacity() {
    const minCapacity = parseInt(document.getElementById('filterMinCapacity').value, 10);

    if (isNaN(minCapacity) || minCapacity <= 0) {
        loadBookings();
        return;
    }

    await fetchAndRender(`${API_BASE_URL}/reports/capacity?minCapacity=${minCapacity}`);
}

async function filterByStatus() {
    const status = document.getElementById('filterStatusSelect').value;

    if (!status) {
        loadBookings();
        return;
    }

    await fetchAndRender(`${API_BASE_URL}/reports/status?status=${encodeURIComponent(status)}`);
}

async function searchBookings(query) {
    if (!query.trim()) {
        loadBookings();
        return;
    }

    await fetchAndRender(`${API_BASE_URL}/search?keyword=${encodeURIComponent(query)}`);
}

async function fetchAndRender(url) {
    showLoading(true);

    try {
        const response = await fetch(url);

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();

        renderBookingsTable(data);
        updateBookingCountBadge(data.length);

    } catch (error) {
        console.error('Filter failed:', error);
        showToast('danger', 'Unable to filter bookings.');
    } finally {
        showLoading(false);
    }
}

function handleGlobalSearch(event) {
    const query = event.target.value.trim();

    clearTimeout(searchDebounceTimer);

    searchDebounceTimer = setTimeout(() => {
        if (query) searchBookings(query);
        else loadBookings();
    }, 300);
}

function filterByHall() {
    const hall = document.getElementById('filterHallSelect').value;

    if (!hall) {
        loadBookings();
        return;
    }

    searchBookings(hall);
}

function resetFilters() {
    const ids = [
        'globalSearchInput',
        'filterHallSelect',
        'filterStatusSelect',
        'filterMinCapacity',
        'filterStartDate',
        'filterEndDate'
    ];

    ids.forEach(id => {
        const element = document.getElementById(id);
        if (element) element.value = '';
    });

    loadBookings();
}

// =============================================================================
// Hall Selection
// =============================================================================

function handleHallSelectChange(mode) {
    const isAdd = mode === 'add';

    const select = document.getElementById(isAdd ? 'addHallSelect' : 'editHallSelect');
    const container = document.getElementById(isAdd ? 'addCustomHallContainer' : 'editCustomHallContainer');
    const customInput = document.getElementById(isAdd ? 'addCustomHallName' : 'editCustomHallName');
    const capacityInput = document.getElementById(isAdd ? 'addHallCapacity' : 'editHallCapacity');
    const rentInput = document.getElementById(isAdd ? 'addRentAmount' : 'editRentAmount');

    if (!select) return;

    if (select.value === 'OTHER') {
        if (container) container.classList.remove('d-none');

        if (customInput) {
            customInput.required = true;
            customInput.focus();
        }

        if (isAdd) {
            capacityInput.value = '';
            rentInput.value = '';
        }

    } else {
        if (container) container.classList.add('d-none');

        if (customInput) {
            customInput.required = false;
            customInput.value = '';
        }

        const matched = MARRIAGE_HALLS.find(
            hall => hall.name.toLowerCase() === select.value.toLowerCase()
        );

        if (matched) {
            capacityInput.value = matched.capacity;
            rentInput.value = matched.rent;
        }
    }
}

// =============================================================================
// Table Rendering
// =============================================================================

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

    bookings.forEach(booking => {
        const tr = document.createElement('tr');

        const status = (booking.bookingStatus || '').toUpperCase();

        let badgeClass = 'badge-status-pending';

        if (status === 'CONFIRMED') badgeClass = 'badge-status-confirmed';
        else if (status === 'CANCELLED') badgeClass = 'badge-status-cancelled';

        tr.innerHTML = `
            <td class="ps-3 fw-bold text-muted">#${booking.bookingId}</td>
            <td class="fw-semibold text-dark">${escapeHtml(booking.customerName)}</td>
            <td>${escapeHtml(booking.hallName)}</td>
            <td>${escapeHtml(booking.eventDate)}</td>
            <td><span class="badge bg-light text-dark border">${booking.hallCapacity} Guests</span></td>
            <td class="fw-semibold">₹ ${Number(booking.rentAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
            <td><span class="badge ${badgeClass} px-2 py-1 rounded-pill">${escapeHtml(status)}</span></td>
            <td class="text-end pe-3">
                <button class="btn btn-outline-warning btn-sm me-1"
                    onclick="openEditModal(${Number(booking.bookingId)})">
                    <i class="bi bi-pencil-fill"></i>
                </button>
                <button class="btn btn-outline-danger btn-sm"
                    onclick="openDeleteModal(${Number(booking.bookingId)}, '${escapeJsString(booking.customerName)}', '${escapeJsString(booking.hallName)}', '${escapeJsString(booking.eventDate)}')">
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
        badge.textContent = filterNote
            ? `Showing ${count} bookings (${filterNote})`
            : `Showing ${count} bookings`;
    }
}

function showLoading(isLoading) {
    const loadingState = document.getElementById('loadingState');

    if (loadingState) {
        loadingState.classList.toggle('d-none', !isLoading);
    }
}

// =============================================================================
// Dashboard Summary
// =============================================================================

async function loadDashboardSummary() {
    try {
        const response = await fetch(`${API_BASE_URL}/reports/summary`);

        if (!response.ok) throw new Error('Summary unavailable');

        const summary = await response.json();

        updateSummaryUI(
            summary.totalBookings || 0,
            summary.confirmedBookings || 0,
            summary.pendingBookings || 0,
            summary.cancelledBookings || 0
        );

    } catch (error) {
        computeLocalSummary(currentBookingsCache);
    }
}

function computeLocalSummary(data) {
    const total = data.length;

    const confirmed = data.filter(
        b => (b.bookingStatus || '').toUpperCase() === 'CONFIRMED'
    ).length;

    const pending = data.filter(
        b => (b.bookingStatus || '').toUpperCase() === 'PENDING'
    ).length;

    const cancelled = data.filter(
        b => (b.bookingStatus || '').toUpperCase() === 'CANCELLED'
    ).length;

    updateSummaryUI(total, confirmed, pending, cancelled);
}

function updateSummaryUI(total, confirmed, pending, cancelled) {
    const elements = {
        total: document.getElementById('statTotalBookings'),
        confirmed: document.getElementById('statConfirmedBookings'),
        pending: document.getElementById('statPendingBookings'),
        cancelled: document.getElementById('statCancelledBookings')
    };

    if (elements.total) elements.total.textContent = total;
    if (elements.confirmed) elements.confirmed.textContent = confirmed;
    if (elements.pending) elements.pending.textContent = pending;
    if (elements.cancelled) elements.cancelled.textContent = cancelled;
}

// =============================================================================
// Modal Form Actions
// =============================================================================

function openAddModal() {
    const form = document.getElementById('addBookingForm');
    const error = document.getElementById('addModalError');

    if (form) form.reset();
    if (error) error.classList.add('d-none');

    const hallSelect = document.getElementById('addHallSelect');
    if (hallSelect) hallSelect.value = '';

    const customContainer = document.getElementById('addCustomHallContainer');
    if (customContainer) customContainer.classList.add('d-none');

    const customInput = document.getElementById('addCustomHallName');

    if (customInput) {
        customInput.value = '';
        customInput.required = false;
    }

    setupDatePickers();

    if (addModalInstance) addModalInstance.show();
}

function handleAddBookingSubmit(event) {
    event.preventDefault();

    const hallSelect = document.getElementById('addHallSelect');

    let hallName = '';

    if (hallSelect && hallSelect.value === 'OTHER') {
        hallName = document.getElementById('addCustomHallName').value.trim();

    } else if (hallSelect) {
        hallName = hallSelect.value.trim();
    }

    if (!hallName) {
        showToast('warning', 'Please select or enter a marriage hall.');
        return;
    }

    const customerName = document.getElementById('addCustomerName').value.trim();

    if (!customerName || !/^[A-Za-z ]+$/.test(customerName)) {
        showToast('warning', 'Customer name must contain letters and spaces only.');
        return;
    }

    const payload = {
        customerName,
        hallName,
        eventDate: document.getElementById('addEventDate').value,
        hallCapacity: parseInt(document.getElementById('addHallCapacity').value, 10),
        rentAmount: parseFloat(document.getElementById('addRentAmount').value),
        bookingStatus: document.getElementById('addBookingStatus').value
    };

    addBooking(payload);
}

async function openEditModal(id) {
    const booking = await getBookingById(id);

    if (!booking) return;

    document.getElementById('editBookingId').value = booking.bookingId;
    document.getElementById('editCustomerName').value = booking.customerName;

    const hallSelect = document.getElementById('editHallSelect');
    const customContainer = document.getElementById('editCustomHallContainer');
    const customInput = document.getElementById('editCustomHallName');

    const existingHall = (booking.hallName || '').trim();

    const matched = MARRIAGE_HALLS.find(
        hall => hall.name.toLowerCase() === existingHall.toLowerCase()
    );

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

    document.getElementById('editEventDate').value = booking.eventDate;
    document.getElementById('editHallCapacity').value = booking.hallCapacity;
    document.getElementById('editRentAmount').value = booking.rentAmount;
    document.getElementById('editBookingStatus').value = booking.bookingStatus;

    document.getElementById('editModalError').classList.add('d-none');

    if (editModalInstance) editModalInstance.show();
}

function handleEditBookingSubmit(event) {
    event.preventDefault();

    const id = document.getElementById('editBookingId').value;
    const hallSelect = document.getElementById('editHallSelect');

    let hallName = '';

    if (hallSelect && hallSelect.value === 'OTHER') {
        hallName = document.getElementById('editCustomHallName').value.trim();
    } else if (hallSelect) {
        hallName = hallSelect.value.trim();
    }

    if (!hallName) {
        showToast('warning', 'Please select or enter a marriage hall.');
        return;
    }

    const customerName = document.getElementById('editCustomerName').value.trim();

    if (!customerName || !/^[A-Za-z ]+$/.test(customerName)) {
        showToast('warning', 'Customer name must contain letters and spaces only.');
        return;
    }

    const payload = {
        bookingId: parseInt(id, 10),
        customerName,
        hallName,
        eventDate: document.getElementById('editEventDate').value,
        hallCapacity: parseInt(document.getElementById('editHallCapacity').value, 10),
        rentAmount: parseFloat(document.getElementById('editRentAmount').value),
        bookingStatus: document.getElementById('editBookingStatus').value
    };

    updateBooking(id, payload);
}

function openDeleteModal(id, customer, hall, date) {
    document.getElementById('deleteBookingId').value = id;
    document.getElementById('deleteModalBookingId').textContent = `#${id}`;
    document.getElementById('deleteModalCustomerName').textContent = customer;
    document.getElementById('deleteModalHallName').textContent = hall;
    document.getElementById('deleteModalEventDate').textContent = date;

    if (deleteModalInstance) deleteModalInstance.show();
}

function confirmDeleteBooking() {
    const id = document.getElementById('deleteBookingId').value;

    if (id) deleteBooking(id);
}

// =============================================================================
// Toast & Escape Helpers
// =============================================================================

function showToast(type, message) {
    const toastEl = document.getElementById('liveToast');
    const toastBody = document.getElementById('toastMessage');

    if (!toastEl || !toastBody) return;

    toastEl.className = `toast align-items-center text-white border-0 shadow bg-${type}`;
    toastBody.textContent = message;

    if (toastInstance) toastInstance.show();
}

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

function escapeJsString(value) {
    return String(value ?? '')
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/\r?\n/g, ' ');
}
