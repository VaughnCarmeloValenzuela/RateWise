const brands = ["Apple", "Samsung", "Xiaomi", "Oppo", "Vivo", "Realme", "Google"];
const phones = {
  "Apple": ["iPhone 15 Pro", "iPhone 15", "iPhone 14", "iPhone SE", "iPhone 12", "iPhone 13", "iPhone 4"],
  "Samsung": ["Galaxy S23", "Galaxy S22", "Galaxy A53", "Galaxy Z Flip 5"],
  "Xiaomi": ["Redmi Note 13", "Redmi 12C", "Redmi Note 12"],
  "Oppo": ["Oppo Reno 10", "Oppo A77", "Oppo F21 Pro"],
  "Vivo": ["Vivo V27", "Vivo Y36"],
  "Realme": ["Realme 11", "Realme 10"],
  "Google": ["Pixel 8", "Pixel 7a"]
};

const reviewers = ["Darylle", "Emma", "Olivia", "Jane", "Liam", "Noah", "Alex", "Sophia", "Mason", "Isabella",
                   "Ethan", "Ava", "Lucas", "Mia", "Benjamin", "Charlotte", "Daniel", "Amelia", "Henry", "Harper"];

function randomDate(start, end) {
  const date = new Date(+start + Math.random() * (end - start));
  return date.toISOString().split('T')[0];
}

let existing = localStorage.getItem("reviews");

if (!existing) {
    let reviews = [];

    for (let i = 0; i < 1167; i++) {
        const brand = brands[Math.floor(Math.random() * brands.length)];
        const phoneList = phones[brand];
        const phone = phoneList[Math.floor(Math.random() * phoneList.length)];
        const rating = Math.floor(Math.random() * 5) + 1;
        const review = `This is a review for ${phone} with rating ${rating}.`;
        const reviewer = reviewers[Math.floor(Math.random() * reviewers.length)] + " " + Math.floor(Math.random()*1000);
        const date = randomDate(new Date(2023,0,1), new Date());

        reviews.push({ product: phone, brand, rating, review, reviewer, date });
    }

    localStorage.setItem("reviews", JSON.stringify(reviews));
}
