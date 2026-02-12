<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Submit Rating Details</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
    <link rel="stylesheet" href="assets/css/styles.css">
</head>
<body>
<div class="container py-4">
    <div class="d-flex align-items-center justify-content-between mb-3">
        <div>
            <h1 class="h3 m-0">Submit Rating Details</h1>
            <div class="text-muted" id="ratingBusinessInfo"></div>
        </div>
        <a href="index.php" class="btn btn-outline-secondary">Back</a>
    </div>

    <div class="row g-2 align-items-end mb-3">
        <div class="col-md-4">
            <label class="form-label mb-1" for="ratingSearchColumn">Search Column</label>
            <select class="form-select" id="ratingSearchColumn">
                <option value="all">All Columns</option>
                <option value="id">ID</option>
                <option value="name">Name</option>
                <option value="email">Email</option>
                <option value="phone">Phone</option>
                <option value="rating">Rating</option>
                <option value="created_at">Submitted At</option>
            </select>
        </div>
        <div class="col-md-5">
            <label class="form-label mb-1" for="ratingSearchInput">Search</label>
            <input type="text" class="form-control" id="ratingSearchInput" placeholder="Type to search...">
        </div>
        <div class="col-md-3">
            <label class="form-label mb-1" for="ratingPageSize">Rows Per Page</label>
            <select class="form-select" id="ratingPageSize">
                <option value="5">5</option>
                <option value="10" selected>10</option>
                <option value="25">25</option>
                <option value="50">50</option>
            </select>
        </div>
    </div>

    <div class="table-responsive">
        <table class="table table-bordered table-hover align-middle" id="ratingTable">
            <thead class="table-light">
            <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Rating</th>
                <th>Submitted At</th>
            </tr>
            </thead>
            <tbody></tbody>
        </table>
    </div>

    <div class="d-flex justify-content-between align-items-center mt-3">
        <div class="small text-muted" id="ratingSummary"></div>
        <nav aria-label="Rating table pagination">
            <ul class="pagination pagination-sm mb-0" id="ratingPagination"></ul>
        </nav>
    </div>
</div>

<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="assets/js/rating-list.js"></script>
</body>
</html>
