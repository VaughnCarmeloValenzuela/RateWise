// Protect admin access
if (localStorage.getItem("role") !== "admin") {
    window.location.href = "dashboard.html";
}

let reviews = JSON.parse(localStorage.getItem("reviews")) || [];

function logout() {
    localStorage.clear();
    window.location.href = "index.html";
}

// Render reviews table
function renderTable() {
    const table = document.getElementById("reviewTable");
    table.innerHTML = "";

    reviews.forEach((r, index) => {
        table.innerHTML += `
        <tr>
            <td>${r.product}</td>
            <td>${r.rating} ★</td>
            <td>${r.reviewer}</td>
            <td>${r.verified ? '<i class="fas fa-check-circle" style="color:#00b67a"></i>' : '✗'}</td>
            <td>${r.review}</td>
            <td>${r.date}</td>
            <td>
                <button onclick="editReview(${index})">Edit</button>
                <button onclick="deleteReview(${index})">Delete</button>
            </td>
        </tr>`;
    });
}

// Add / Edit review
document.getElementById("reviewForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const product = document.getElementById("product").value;
    const rating = parseInt(document.getElementById("rating").value);
    const reviewer = document.getElementById("user").value;
    const reviewText = document.getElementById("reviewText").value;
    const verified = document.getElementById("verified").checked;
    const editIndex = document.getElementById("editIndex").value;

    const newReview = {
        id: reviews.length + 1,
        product,
        reviewer,
        rating,
        verified,
        review: reviewText,
        date: new Date().toLocaleDateString()
    };

    if (editIndex === "") {
        reviews.push(newReview);
    } else {
        reviews[editIndex] = newReview;
    }

    localStorage.setItem("reviews", JSON.stringify(reviews));
    this.reset();
    document.getElementById("editIndex").value = "";
    renderTable();
});

// Edit review
function editReview(i) {
    const r = reviews[i];
    document.getElementById("product").value = r.product;
    document.getElementById("rating").value = r.rating;
    document.getElementById("user").value = r.reviewer;
    document.getElementById("reviewText").value = r.review;
    document.getElementById("verified").checked = r.verified;
    document.getElementById("editIndex").value = i;
}

// Delete review
function deleteReview(i) {
    if (confirm("Are you sure you want to delete this review?")) {
        reviews.splice(i, 1);
        localStorage.setItem("reviews", JSON.stringify(reviews));
        renderTable();
    }
}

// Initial table render
renderTable();
