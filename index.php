<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Business Listing & Rating</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
    <link rel="stylesheet" href="assets/css/styles.css">
</head>
<body>
<div class="container py-4">
    <div class="d-flex align-items-center justify-content-between mb-3">
        <h1 class="h3 m-0">Business Listing</h1>
        <button class="btn btn-primary" id="btnAddBusiness">Add Business</button>
    </div>

    <div class="row g-2 align-items-end mb-3">
        <div class="col-md-4">
            <label class="form-label mb-1" for="tableSearchColumn">Search Column</label>
            <select class="form-select" id="tableSearchColumn">
                <option value="all">All Columns</option>
                <option value="id">ID</option>
                <option value="name">Business Name</option>
                <option value="address">Address</option>
                <option value="phone">Phone</option>
                <option value="email">Email</option>
                <option value="average_rating">Average Rating</option>
            </select>
        </div>
        <div class="col-md-5">
            <label class="form-label mb-1" for="tableSearchInput">Search</label>
            <input type="text" class="form-control" id="tableSearchInput" placeholder="Type to search...">
        </div>
        <div class="col-md-3">
            <label class="form-label mb-1" for="tablePageSize">Rows Per Page</label>
            <select class="form-select" id="tablePageSize">
                <option value="5">5</option>
                <option value="10" selected>10</option>
                <option value="25">25</option>
                <option value="50">50</option>
            </select>
        </div>
    </div>

    <div class="table-responsive">
        <table class="table table-bordered table-hover align-middle" id="businessTable">
            <thead class="table-light">
            <tr>
                <th>ID</th>
                <th>Business Name</th>
                <th>Address</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Actions</th>
                <th>Average Rating</th>
            </tr>
            </thead>
            <tbody></tbody>
        </table>
    </div>

    <div class="d-flex justify-content-between align-items-center mt-3">
        <div class="small text-muted" id="tableSummary"></div>
        <nav aria-label="Business table pagination">
            <ul class="pagination pagination-sm mb-0" id="tablePagination"></ul>
        </nav>
    </div>
</div>

<div class="modal fade" id="businessModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
        <div class="modal-content">
            <form id="businessForm">
                <div class="modal-header">
                    <h5 class="modal-title" id="businessModalTitle">Add Business</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <input type="hidden" id="businessId" name="id">
                    <div class="mb-3">
                        <label class="form-label" for="businessName">Business Name<span class="text-danger">*</span></label>
                        <input type="text" class="form-control" id="businessName" name="name" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label" for="businessAddress">Address<span class="text-danger">*</span></label>
                        <textarea class="form-control" id="businessAddress" name="address" required></textarea>
                    </div>
                    <div class="mb-3">
                        <label class="form-label" for="businessPhone">Phone<span class="text-danger">*</span></label>
                        <input type="text" class="form-control phone-only" id="businessPhone" name="phone" inputmode="tel" autocomplete="tel" required>
                    </div>
                    <div class="mb-0">
                        <label class="form-label" for="businessEmail">Email<span class="text-danger">*</span></label>
                        <input type="email" class="form-control" id="businessEmail" name="email" required>
                        <div id="businessEmailLiveMessage" class="small mt-1 d-none"></div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-primary" id="businessSubmitBtn">Save</button>
                </div>
            </form>
        </div>
    </div>
</div>

<div class="modal fade" id="ratingModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
        <div class="modal-content">
            <form id="ratingForm">
                <div class="modal-header">
                    <h5 class="modal-title">Submit Rating</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <input type="hidden" id="ratingBusinessId" name="business_id">
                    <div class="mb-3">
                        <label class="form-label" for="ratingName">Name</label>
                        <input type="text" class="form-control" id="ratingName" name="name" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label" for="ratingEmail">Email</label>
                        <input type="email" class="form-control" id="ratingEmail" name="email" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label" for="ratingPhone">Phone</label>
                        <input type="text" class="form-control phone-only" id="ratingPhone" name="phone" inputmode="tel" autocomplete="tel" required>
                    </div>
                    <div class="mb-0">
                        <label class="form-label d-block">Rating</label>
                        <div id="ratingInput"></div>
                        <input type="hidden" id="ratingValue" name="rating" value="0">
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-success" id="ratingSubmitBtn">Submit Rating</button>
                </div>
            </form>
        </div>
    </div>
</div>

<div class="modal fade" id="deleteConfirmModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Confirm Delete</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
                Are you sure you want to delete this business?
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                <button type="button" class="btn btn-danger" id="confirmDeleteBtn">Delete</button>
            </div>
        </div>
    </div>
</div>

<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/raty/2.9.0/jquery.raty.min.js"></script>
<script src="assets/js/app.js"></script>
</body>
</html>
