document.addEventListener("DOMContentLoaded", function() {
    // Redirect if not logged in
    if (!localStorage.getItem('loggedIn')) {
        window.location.href = 'index.html';
    }

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', function() {
        localStorage.removeItem('loggedIn');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('role');
        window.location.href = 'index.html';
    });

    // Global variables
    let reviews = JSON.parse(localStorage.getItem("reviews")) || [];
    let filteredReviews = [...reviews];
    let displayedReviews = 6;
    let ratingChart, brandChart;

    // Initialize charts
    function initCharts() {
        const ratingCtx = document.getElementById('ratingChart').getContext('2d');
        ratingChart = new Chart(ratingCtx, {
            type: 'bar',
            data: {
                labels: ['1 Star', '2 Stars', '3 Stars', '4 Stars', '5 Stars'],
                datasets: [{
                    label: 'Reviews',
                    data: [0, 0, 0, 0, 0],
                    backgroundColor: 'white',
                    borderRadius: 4,
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } }
            }
        });

        const brandCtx = document.getElementById('brandChart').getContext('2d');
        brandChart = new Chart(brandCtx, {
            type: 'pie',
            data: { labels: [], datasets: [{ data: [], backgroundColor: ['#FF6384','#36A2EB','#FFCE56','#8A2BE2','#FF7F50','#00BFFF'] }] },
            options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
        });
    }

    // Update dashboard
    function updateDisplay() {
        // Rating counts
        const ratingCounts = [1,2,3,4,5].map(r => filteredReviews.filter(review => review.rating === r).length);
        ratingChart.data.datasets[0].data = ratingCounts;
        ratingChart.update();

        // Brand counts
        const brandCounts = {};
        filteredReviews.forEach(r => brandCounts[r.brand] = (brandCounts[r.brand] || 0) + 1);
        brandChart.data.labels = Object.keys(brandCounts);
        brandChart.data.datasets[0].data = Object.values(brandCounts);
        brandChart.update();

        // Insights
        const avg = filteredReviews.length ? (filteredReviews.reduce((sum,r)=>sum+r.rating,0)/filteredReviews.length).toFixed(1) : '--';
        document.getElementById('avgRating').textContent = avg;
        const positive = filteredReviews.filter(r => r.rating >= 4).length;
        const negative = filteredReviews.filter(r => r.rating <= 2).length;
        document.getElementById('sentiment').textContent = `Positive: ${positive} | Negative: ${negative}`;
        document.getElementById('totalReviews').textContent = filteredReviews.length;

        // Render reviews
        renderReviews();
    }

    function renderReviews() {
        const list = document.getElementById('reviewsList');
        list.innerHTML = '';
        const reviewsToShow = filteredReviews.slice(0, displayedReviews);
        reviewsToShow.forEach(review => {
            const card = document.createElement('div');
            card.className = 'review-card';
            card.innerHTML = `
                <div class="review-header">
                    <div class="review-avatar"></div>
                    <div>
                        <strong>${review.reviewer || 'Anonymous'}</strong><br>
                        <small>${review.date || ''}</small>
                    </div>
                </div>
                <div class="review-product"><strong>Phone:</strong> ${review.product}</div>
                <div class="review-stars">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</div>
                <p>${review.review}</p>
                <div class="review-verified"><i class="fas fa-check-circle"></i> Verified Review</div>
            `;
            list.appendChild(card);
        });
        document.getElementById('loadMoreBtn').style.display = displayedReviews >= filteredReviews.length ? 'none' : 'block';
    }

    // Search & filter
    document.getElementById('searchBtn').addEventListener('click', async function() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const rating = document.getElementById('ratingFilter').value;
        const brand = document.getElementById('brandFilter').value;
        filteredReviews = reviews.filter(r => 
            (r.product.toLowerCase().includes(searchTerm)) &&
            (!rating || r.rating === parseInt(rating)) &&
            (!brand || r.brand === brand)
        );
        displayedReviews = 6;
        updateDisplay();
    });

    // Clear filters
    document.getElementById('clearBtn').addEventListener('click', function() {
        document.getElementById('searchInput').value = '';
        document.getElementById('ratingFilter').value = '';
        document.getElementById('brandFilter').value = '';
        filteredReviews = [...reviews];
        displayedReviews = 6;
        updateDisplay();
    });

    // Load more
    document.getElementById('loadMoreBtn').addEventListener('click', function() {
        displayedReviews += 6;
        renderReviews();
    });

    // Export CSV
    document.getElementById('exportBtn').addEventListener('click', function() {
        if (!reviews.length) return alert("No reviews to export.");
        let csv = "Product,Brand,Reviewer,Rating,Review,Date\n";
        reviews.forEach(r => csv += `${r.product},${r.brand},${r.reviewer},${r.rating},${r.review},${r.date || ''}\n`);
        const blob = new Blob([csv], {type:'text/csv'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = "reviews.csv";
        a.click();
        URL.revokeObjectURL(url);
    });

    // Initialize
    initCharts();
    updateDisplay();

    function updateTopBrands() {
    const reviews = JSON.parse(localStorage.getItem("reviews")) || [];
    
    // Map to calculate average rating per brand
    const brandMap = {};
    reviews.forEach(r => {
        if (!brandMap[r.brand]) brandMap[r.brand] = { total: 0, count: 0 };
        brandMap[r.brand].total += r.rating;
        brandMap[r.brand].count += 1;
    });

    const brandArray = Object.keys(brandMap).map(brand => ({
        name: brand,
        avgRating: brandMap[brand].total / brandMap[brand].count,
        reviewsCount: brandMap[brand].count,
        logo: `Images/${brand.toLowerCase()}.png` // Optional: make sure logo exists
    }));

    // Sort by average rating, descending
    const top5 = brandArray.sort((a,b) => b.avgRating - a.avgRating).slice(0,5);

    // Render top 5 brand cards
    const container = document.getElementById('topBrandsContainer');
    container.innerHTML = '';
    top5.forEach(brand => {
        const card = document.createElement('div');
        card.className = 'brand-card';
        card.innerHTML = `
            <img src="${brand.logo}" alt="${brand.name} Logo">
            <h3>${brand.name}</h3>
            <p>${brand.avgRating.toFixed(1)} ★ (${brand.reviewsCount} reviews)</p>
        `;
        container.appendChild(card);
    });
}

// Call after displaying dashboard
updateTopBrands();

});
