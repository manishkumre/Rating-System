(function ($) {
    'use strict';

    const businessModalEl = document.getElementById('businessModal');
    const ratingModalEl = document.getElementById('ratingModal');
    const deleteConfirmModalEl = document.getElementById('deleteConfirmModal');
    const businessModal = new bootstrap.Modal(businessModalEl);
    const ratingModal = new bootstrap.Modal(ratingModalEl);
    const deleteConfirmModal = new bootstrap.Modal(deleteConfirmModalEl);

    const state = {
        businesses: [],
        searchColumn: 'all',
        searchValue: '',
        currentPage: 1,
        pageSize: 10,
        pendingDeleteId: null,
        emailCheckTimer: null,
    };

    function showAlert(message, type = 'success') {
        const html = '<div class="alert alert-' + type + ' alert-dismissible fade show" role="alert">'
            + message
            + '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>'
            + '</div>';

        $('.container').prepend(html);
        setTimeout(() => {
            $('.alert').first().alert('close');
        }, 2500);
    }

    function createRatingReadonly($target, score) {
        $target.empty().raty({
            path: 'https://cdnjs.cloudflare.com/ajax/libs/raty/2.9.0/images',
            readOnly: true,
            half: true,
            halfShow: true,
            score: score,
        }).addClass('rating-readonly');
    }

    function normalizeBusinesses() {
        state.businesses = [...state.businesses].sort((a, b) => Number(b.id) - Number(a.id));
    }

    function getSearchableValues(business) {
        const avg = Number(business.average_rating || 0).toFixed(2);
        return {
            id: String(business.id),
            name: String(business.name || ''),
            address: String(business.address || ''),
            phone: String(business.phone || ''),
            email: String(business.email || ''),
            average_rating: avg,
        };
    }

    function getFilteredBusinesses() {
        const query = state.searchValue.trim().toLowerCase();
        if (!query) {
            return state.businesses;
        }

        return state.businesses.filter((business) => {
            const values = getSearchableValues(business);

            if (state.searchColumn === 'all') {
                return Object.values(values).some((value) => value.toLowerCase().includes(query));
            }

            return (values[state.searchColumn] || '').toLowerCase().includes(query);
        });
    }

    function renderPagination(totalRows, totalPages) {
        const $pagination = $('#tablePagination');
        $pagination.empty();

        if (totalRows === 0 || totalPages <= 1) {
            return;
        }

        const prevDisabled = state.currentPage === 1 ? ' disabled' : '';
        $pagination.append(
            '<li class="page-item' + prevDisabled + '"><button class="page-link" data-page="prev" type="button">Previous</button></li>'
        );

        for (let page = 1; page <= totalPages; page += 1) {
            const activeClass = page === state.currentPage ? ' active' : '';
            $pagination.append(
                '<li class="page-item' + activeClass + '"><button class="page-link" data-page="' + page + '" type="button">' + page + '</button></li>'
            );
        }

        const nextDisabled = state.currentPage === totalPages ? ' disabled' : '';
        $pagination.append(
            '<li class="page-item' + nextDisabled + '"><button class="page-link" data-page="next" type="button">Next</button></li>'
        );
    }

    function renderSummary(totalRows, totalPages) {
        const filtered = getFilteredBusinesses();
        const totalFiltered = filtered.length;
        const $summary = $('#tableSummary');

        if (totalFiltered === 0) {
            $summary.text('Showing 0 of ' + totalRows + ' records');
            return;
        }

        const start = (state.currentPage - 1) * state.pageSize + 1;
        const end = Math.min(state.currentPage * state.pageSize, totalFiltered);
        $summary.text('Showing ' + start + '-' + end + ' of ' + totalFiltered + ' records (total: ' + totalRows + ')');

        if (totalPages === 0) {
            $summary.text('Showing 0 of ' + totalRows + ' records');
        }
    }

    function renderTable() {
        const $tbody = $('#businessTable tbody');
        $tbody.empty();
        normalizeBusinesses();

        const totalRows = state.businesses.length;
        const filteredBusinesses = getFilteredBusinesses();
        const totalPages = Math.ceil(filteredBusinesses.length / state.pageSize);

        if (state.currentPage > totalPages && totalPages > 0) {
            state.currentPage = totalPages;
        }
        if (state.currentPage < 1) {
            state.currentPage = 1;
        }

        const startIndex = (state.currentPage - 1) * state.pageSize;
        const rows = filteredBusinesses.slice(startIndex, startIndex + state.pageSize);

        if (!rows.length) {
            $tbody.append('<tr><td colspan="7" class="text-center text-muted">No businesses found.</td></tr>');
            renderSummary(totalRows, totalPages);
            renderPagination(totalRows, totalPages);
            return;
        }

        rows.forEach((business) => {
            const avg = Number(business.average_rating || 0);
            const row = [
                '<tr data-id="' + business.id + '">',
                '<td>' + business.id + '</td>',
                '<td>' + escapeHtml(business.name) + '</td>',
                '<td>' + escapeHtml(business.address) + '</td>',
                '<td>' + escapeHtml(business.phone) + '</td>',
                '<td>' + escapeHtml(business.email) + '</td>',
                '<td>',
                '<button class="btn btn-sm btn-warning me-1 btn-edit">Edit</button>',
                '<button class="btn btn-sm btn-danger me-1 btn-delete">Delete</button>',
                '<button class="btn btn-sm btn-info text-white btn-rating-details">Rating Details</button>',
                '</td>',
                '<td class="rating-cell">',
                '<div class="rating-view" data-score="' + avg.toFixed(2) + '"></div>',
                '<div class="rating-score">' + avg.toFixed(2) + '/5</div>',
                '</td>',
                '</tr>',
            ].join('');

            $tbody.append(row);
        });

        $('#businessTable tbody .rating-view').each(function initReadonly() {
            const score = Number($(this).data('score'));
            createRatingReadonly($(this), score);
        });

        renderSummary(totalRows, totalPages);
        renderPagination(totalRows, totalPages);
    }

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function sanitizePhoneInput(value) {
        let cleaned = String(value || '').replace(/[^0-9+]/g, '');
        if (cleaned.startsWith('+')) {
            cleaned = '+' + cleaned.slice(1).replace(/\+/g, '');
        } else {
            cleaned = cleaned.replace(/\+/g, '');
        }
        return cleaned;
    }

    function isValidPhone(value) {
        return /^\+?[0-9]{7,15}$/.test(String(value || '').trim());
    }

    function isValidEmail(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
    }

    function setBusinessEmailMessage(message, type) {
        const $msg = $('#businessEmailLiveMessage');
        if (!message) {
            $msg.text('').addClass('d-none').removeClass('text-danger text-success text-muted');
            return;
        }

        $msg
            .text(message)
            .removeClass('d-none text-danger text-success text-muted')
            .addClass(type === 'success' ? 'text-success' : (type === 'muted' ? 'text-muted' : 'text-danger'));
    }

    function checkBusinessEmailUnique(email, id) {
        return $.ajax({
            url: 'api/business.php',
            method: 'POST',
            data: JSON.stringify({
                action: 'check_email',
                email: email,
                id: id ? Number(id) : null,
            }),
            contentType: 'application/json',
            dataType: 'json',
        });
    }

    function attachPhoneInputGuards() {
        const allowedControlKeys = [
            'Backspace',
            'Delete',
            'ArrowLeft',
            'ArrowRight',
            'ArrowUp',
            'ArrowDown',
            'Home',
            'End',
            'Tab',
            'Enter',
        ];

        $('.phone-only').on('keydown', function (event) {
            const key = event.key;
            const currentValue = $(this).val();

            if (event.ctrlKey || event.metaKey || allowedControlKeys.includes(key)) {
                return;
            }

            if (/^[0-9]$/.test(key)) {
                return;
            }

            if (key === '+' && String(currentValue).length === 0) {
                return;
            }

            event.preventDefault();
        });

        $('.phone-only').on('input', function () {
            $(this).val(sanitizePhoneInput($(this).val()));
        });
    }

    function loadBusinesses() {
        $.getJSON('api/business.php')
            .done((response) => {
                if (!response.success) {
                    showAlert(response.message || 'Unable to load businesses.', 'danger');
                    return;
                }

                state.businesses = response.data || [];
                state.currentPage = 1;
                renderTable();
            })
            .fail(() => {
                showAlert('Failed to fetch businesses.', 'danger');
            });
    }

    function resetBusinessForm() {
        $('#businessForm')[0].reset();
        $('#businessId').val('');
        setBusinessEmailMessage('', 'muted');
    }

    function setBusinessForm(data) {
        $('#businessId').val(data.id);
        $('#businessName').val(data.name);
        $('#businessAddress').val(data.address);
        $('#businessPhone').val(data.phone);
        $('#businessEmail').val(data.email);
        setBusinessEmailMessage('', 'muted');
    }

    function initRatingInput() {
        $('#ratingInput').raty('destroy');
        $('#ratingInput').raty({
            path: 'https://cdnjs.cloudflare.com/ajax/libs/raty/2.9.0/images',
            half: true,
            score: 0,
            click: function (score) {
                $('#ratingValue').val(score);
            },
        });
        $('#ratingValue').val(0);
    }

    $('#btnAddBusiness').on('click', function () {
        resetBusinessForm();
        $('#businessModalTitle').text('Add Business');
        $('#businessSubmitBtn').text('Save');
        businessModal.show();
    });

    $('#businessForm').on('submit', function (event) {
        event.preventDefault();

        const id = $('#businessId').val();
        const email = $('#businessEmail').val().trim();
        const phone = sanitizePhoneInput($('#businessPhone').val().trim());
        $('#businessPhone').val(phone);

        if (!isValidEmail(email)) {
            showAlert('Please enter a valid email address.', 'danger');
            return;
        }

        if (!isValidPhone(phone)) {
            showAlert('Phone must contain only digits and optional leading + (7-15 digits).', 'danger');
            return;
        }

        if (state.emailCheckTimer) {
            clearTimeout(state.emailCheckTimer);
        }

        setBusinessEmailMessage('Checking email...', 'muted');

        checkBusinessEmailUnique(email, id).done((checkResponse) => {
            if (!checkResponse.success) {
                setBusinessEmailMessage(checkResponse.message || 'Unable to verify email.', 'danger');
                return;
            }

            if (checkResponse.exists) {
                setBusinessEmailMessage('This email is already used by another business.', 'danger');
                return;
            }

            setBusinessEmailMessage('Email is available.', 'success');

        const payload = {
            action: id ? 'update' : 'create',
            id: id,
            name: $('#businessName').val().trim(),
            address: $('#businessAddress').val().trim(),
            phone: phone,
            email: email,
        };

        $.ajax({
            url: 'api/business.php',
            method: 'POST',
            data: JSON.stringify(payload),
            contentType: 'application/json',
            dataType: 'json',
        }).done((response) => {
            if (!response.success) {
                showAlert(response.message || 'Unable to save business.', 'danger');
                return;
            }

            const saved = response.data;
            const index = state.businesses.findIndex((item) => Number(item.id) === Number(saved.id));

            if (index === -1) {
                state.businesses.unshift(saved);
            } else {
                state.businesses[index] = saved;
            }

            state.currentPage = 1;
            renderTable();
            businessModal.hide();
            showAlert(response.message || 'Business saved successfully.');
        }).fail((xhr) => {
            const message = xhr.responseJSON && xhr.responseJSON.message
                ? xhr.responseJSON.message
                : 'Request failed while saving business.';
            showAlert(message, 'danger');
        });
        }).fail((xhr) => {
            const message = xhr.responseJSON && xhr.responseJSON.message
                ? xhr.responseJSON.message
                : 'Unable to verify email right now.';
            setBusinessEmailMessage(message, 'danger');
        });
    });

    $('#businessEmail').on('input', function () {
        const email = $(this).val().trim();
        const id = $('#businessId').val();

        if (state.emailCheckTimer) {
            clearTimeout(state.emailCheckTimer);
        }

        if (!email) {
            setBusinessEmailMessage('', 'muted');
            return;
        }

        if (!isValidEmail(email)) {
            setBusinessEmailMessage('Please enter a valid email address.', 'danger');
            return;
        }

        setBusinessEmailMessage('Checking email...', 'muted');

        state.emailCheckTimer = setTimeout(() => {
            checkBusinessEmailUnique(email, id).done((response) => {
                if (!response.success) {
                    setBusinessEmailMessage(response.message || 'Unable to verify email.', 'danger');
                    return;
                }

                if (response.exists) {
                    setBusinessEmailMessage('This email is already used by another business.', 'danger');
                    return;
                }

                setBusinessEmailMessage('Email is available.', 'success');
            }).fail((xhr) => {
                const message = xhr.responseJSON && xhr.responseJSON.message
                    ? xhr.responseJSON.message
                    : 'Unable to verify email right now.';
                setBusinessEmailMessage(message, 'danger');
            });
        }, 350);
    });

    $('#businessTable').on('click', '.btn-edit', function () {
        const id = Number($(this).closest('tr').data('id'));
        const business = state.businesses.find((item) => Number(item.id) === id);
        if (!business) {
            return;
        }

        setBusinessForm(business);
        $('#businessModalTitle').text('Edit Business');
        $('#businessSubmitBtn').text('Update');
        businessModal.show();
    });

    $('#businessTable').on('click', '.btn-delete', function () {
        state.pendingDeleteId = Number($(this).closest('tr').data('id'));
        deleteConfirmModal.show();
    });

    $('#businessTable').on('click', '.btn-rating-details', function () {
        const id = Number($(this).closest('tr').data('id'));
        if (!id) {
            return;
        }

        window.location.href = 'rating-list.php?business_id=' + encodeURIComponent(id);
    });

    $('#confirmDeleteBtn').on('click', function () {
        const id = Number(state.pendingDeleteId);
        if (!id) {
            return;
        }

        $.ajax({
            url: 'api/business.php',
            method: 'POST',
            contentType: 'application/json',
            dataType: 'json',
            data: JSON.stringify({ action: 'delete', id: id }),
        }).done((response) => {
            if (!response.success) {
                showAlert(response.message || 'Unable to delete business.', 'danger');
                return;
            }

            state.businesses = state.businesses.filter((item) => Number(item.id) !== id);
            state.pendingDeleteId = null;
            deleteConfirmModal.hide();
            renderTable();
            showAlert(response.message || 'Business deleted successfully.');
        }).fail((xhr) => {
            const message = xhr.responseJSON && xhr.responseJSON.message
                ? xhr.responseJSON.message
                : 'Request failed while deleting business.';
            showAlert(message, 'danger');
        });
    });

    $(deleteConfirmModalEl).on('hidden.bs.modal', function () {
        state.pendingDeleteId = null;
    });

    $('#businessTable').on('click', '.rating-cell', function () {
        const id = Number($(this).closest('tr').data('id'));
        $('#ratingBusinessId').val(id);
        $('#ratingForm')[0].reset();
        initRatingInput();
        ratingModal.show();
    });

    $('#ratingForm').on('submit', function (event) {
        event.preventDefault();

        const email = $('#ratingEmail').val().trim();
        const phone = sanitizePhoneInput($('#ratingPhone').val().trim());
        $('#ratingPhone').val(phone);

        if (!isValidEmail(email)) {
            showAlert('Please enter a valid email address.', 'danger');
            return;
        }

        if (!isValidPhone(phone)) {
            showAlert('Phone must contain only digits and optional leading + (7-15 digits).', 'danger');
            return;
        }

        const payload = {
            business_id: Number($('#ratingBusinessId').val()),
            name: $('#ratingName').val().trim(),
            email: email,
            phone: phone,
            rating: Number($('#ratingValue').val()),
        };

        $.ajax({
            url: 'api/rating.php',
            method: 'POST',
            contentType: 'application/json',
            dataType: 'json',
            data: JSON.stringify(payload),
        }).done((response) => {
            if (!response.success) {
                showAlert(response.message || 'Unable to save rating.', 'danger');
                return;
            }

            const data = response.data;
            const business = state.businesses.find((item) => Number(item.id) === Number(data.business_id));
            if (business) {
                business.average_rating = data.average_rating;
                renderTable();
            }

            ratingModal.hide();
            showAlert(response.message || 'Rating saved successfully.');
        }).fail((xhr) => {
            const message = xhr.responseJSON && xhr.responseJSON.message
                ? xhr.responseJSON.message
                : 'Request failed while saving rating.';
            showAlert(message, 'danger');
        });
    });

    $('#tableSearchInput').on('input', function () {
        state.searchValue = $(this).val();
        state.currentPage = 1;
        renderTable();
    });

    $('#tableSearchColumn').on('change', function () {
        state.searchColumn = $(this).val();
        state.currentPage = 1;
        renderTable();
    });

    $('#tablePageSize').on('change', function () {
        state.pageSize = Number($(this).val()) || 10;
        state.currentPage = 1;
        renderTable();
    });

    $('#tablePagination').on('click', '.page-link', function () {
        const $item = $(this).closest('.page-item');
        if ($item.hasClass('disabled') || $item.hasClass('active')) {
            return;
        }

        const page = $(this).data('page');
        const totalPages = Math.ceil(getFilteredBusinesses().length / state.pageSize);

        if (page === 'prev' && state.currentPage > 1) {
            state.currentPage -= 1;
        } else if (page === 'next' && state.currentPage < totalPages) {
            state.currentPage += 1;
        } else if (Number.isInteger(page) || !Number.isNaN(Number(page))) {
            const target = Number(page);
            if (target >= 1 && target <= totalPages) {
                state.currentPage = target;
            }
        }

        renderTable();
    });

    attachPhoneInputGuards();
    loadBusinesses();
})(jQuery);
