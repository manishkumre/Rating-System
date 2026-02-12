(function ($) {
    'use strict';

    const state = {
        businessId: 0,
        business: null,
        ratings: [],
        searchColumn: 'all',
        searchValue: '',
        currentPage: 1,
        pageSize: 10,
    };

    function escapeHtml(value) {
        return String(value || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function parseBusinessId() {
        const params = new URLSearchParams(window.location.search);
        return Number(params.get('business_id') || 0);
    }

    function getSearchableValues(item) {
        return {
            id: String(item.id || ''),
            name: String(item.name || ''),
            email: String(item.email || ''),
            phone: String(item.phone || ''),
            rating: String(Number(item.rating || 0).toFixed(2)),
            created_at: String(item.created_at || ''),
        };
    }

    function getFilteredRows() {
        const query = state.searchValue.trim().toLowerCase();
        if (!query) {
            return state.ratings;
        }

        return state.ratings.filter((item) => {
            const values = getSearchableValues(item);

            if (state.searchColumn === 'all') {
                return Object.values(values).some((value) => value.toLowerCase().includes(query));
            }

            return (values[state.searchColumn] || '').toLowerCase().includes(query);
        });
    }

    function renderBusinessInfo() {
        const $info = $('#ratingBusinessInfo');
        if (!state.business) {
            $info.text('');
            return;
        }

        $info.text('Business: ' + state.business.name + ' (ID: ' + state.business.id + ')');
    }

    function renderSummary(totalRows, totalFiltered) {
        const $summary = $('#ratingSummary');
        if (totalFiltered === 0) {
            $summary.text('Showing 0 of ' + totalRows + ' records');
            return;
        }

        const start = (state.currentPage - 1) * state.pageSize + 1;
        const end = Math.min(state.currentPage * state.pageSize, totalFiltered);
        $summary.text('Showing ' + start + '-' + end + ' of ' + totalFiltered + ' records (total: ' + totalRows + ')');
    }

    function renderPagination(totalRows, totalPages) {
        const $pagination = $('#ratingPagination');
        $pagination.empty();

        if (totalRows === 0 || totalPages <= 1) {
            return;
        }

        const prevDisabled = state.currentPage === 1 ? ' disabled' : '';
        $pagination.append('<li class="page-item' + prevDisabled + '"><button class="page-link" data-page="prev" type="button">Previous</button></li>');

        for (let page = 1; page <= totalPages; page += 1) {
            const activeClass = page === state.currentPage ? ' active' : '';
            $pagination.append('<li class="page-item' + activeClass + '"><button class="page-link" data-page="' + page + '" type="button">' + page + '</button></li>');
        }

        const nextDisabled = state.currentPage === totalPages ? ' disabled' : '';
        $pagination.append('<li class="page-item' + nextDisabled + '"><button class="page-link" data-page="next" type="button">Next</button></li>');
    }

    function renderTable() {
        const $tbody = $('#ratingTable tbody');
        $tbody.empty();

        state.ratings = [...state.ratings].sort((a, b) => Number(b.id) - Number(a.id));

        const totalRows = state.ratings.length;
        const filteredRows = getFilteredRows();
        const totalPages = Math.ceil(filteredRows.length / state.pageSize);

        if (state.currentPage > totalPages && totalPages > 0) {
            state.currentPage = totalPages;
        }
        if (state.currentPage < 1) {
            state.currentPage = 1;
        }

        const startIndex = (state.currentPage - 1) * state.pageSize;
        const rows = filteredRows.slice(startIndex, startIndex + state.pageSize);

        if (!rows.length) {
            $tbody.append('<tr><td colspan="6" class="text-center text-muted">No ratings found.</td></tr>');
            renderSummary(totalRows, filteredRows.length);
            renderPagination(totalRows, totalPages);
            return;
        }

        rows.forEach((item) => {
            const row = [
                '<tr>',
                '<td>' + escapeHtml(item.id) + '</td>',
                '<td>' + escapeHtml(item.name) + '</td>',
                '<td>' + escapeHtml(item.email) + '</td>',
                '<td>' + escapeHtml(item.phone) + '</td>',
                '<td>' + Number(item.rating || 0).toFixed(2) + '/5</td>',
                '<td>' + escapeHtml(item.created_at) + '</td>',
                '</tr>',
            ].join('');
            $tbody.append(row);
        });

        renderSummary(totalRows, filteredRows.length);
        renderPagination(totalRows, totalPages);
    }

    function loadRatings() {
        if (!state.businessId) {
            $('#ratingTable tbody').html('<tr><td colspan="6" class="text-center text-danger">Invalid business id.</td></tr>');
            return;
        }

        $.getJSON('api/rating.php?business_id=' + encodeURIComponent(state.businessId))
            .done((response) => {
                if (!response.success) {
                    $('#ratingTable tbody').html('<tr><td colspan="6" class="text-center text-danger">' + escapeHtml(response.message || 'Unable to load ratings.') + '</td></tr>');
                    return;
                }

                state.business = response.business || null;
                state.ratings = response.data || [];
                state.currentPage = 1;

                renderBusinessInfo();
                renderTable();
            })
            .fail(() => {
                $('#ratingTable tbody').html('<tr><td colspan="6" class="text-center text-danger">Failed to fetch rating details.</td></tr>');
            });
    }

    $('#ratingSearchInput').on('input', function () {
        state.searchValue = $(this).val();
        state.currentPage = 1;
        renderTable();
    });

    $('#ratingSearchColumn').on('change', function () {
        state.searchColumn = $(this).val();
        state.currentPage = 1;
        renderTable();
    });

    $('#ratingPageSize').on('change', function () {
        state.pageSize = Number($(this).val()) || 10;
        state.currentPage = 1;
        renderTable();
    });

    $('#ratingPagination').on('click', '.page-link', function () {
        const $item = $(this).closest('.page-item');
        if ($item.hasClass('disabled') || $item.hasClass('active')) {
            return;
        }

        const page = $(this).data('page');
        const totalPages = Math.ceil(getFilteredRows().length / state.pageSize);

        if (page === 'prev' && state.currentPage > 1) {
            state.currentPage -= 1;
        } else if (page === 'next' && state.currentPage < totalPages) {
            state.currentPage += 1;
        } else {
            const target = Number(page);
            if (target >= 1 && target <= totalPages) {
                state.currentPage = target;
            }
        }

        renderTable();
    });

    state.businessId = parseBusinessId();
    loadRatings();
})(jQuery);
