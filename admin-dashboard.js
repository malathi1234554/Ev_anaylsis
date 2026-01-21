console.log("Admin Dashboard JS Loaded");

let evData = [];
let charts = {};

const powerBIColors = [
  "#118DFF", "#12239E", "#E66C37",
  "#6B007B", "#E044A7", "#744EC2"
];

// 🔓 Logout
function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}

// 📂 Load data
fetch("EV_Dataset_Cleaned.json")
  .then(res => res.json())
  .then(data => {
    evData = Array.isArray(data) ? data : data.data;
    loadBrandFilter();
    loadCategoryFilter();
    updateDashboard();
  });

// 🔽 Brand filter
function loadBrandFilter() {
  const select = document.getElementById("brandFilter");
  const brands = [...new Set(evData.map(d => d.Brand))];

  brands.forEach(b => {
    const o = document.createElement("option");
    o.value = b;
    o.textContent = b;
    select.appendChild(o);
  });

  select.addEventListener("change", updateDashboard);
}

// 🔽 Category filter (Industry)
function loadCategoryFilter() {
  const select = document.getElementById("categoryFilter");
  const categories = [...new Set(evData.map(d => d.Vehicle_Category))];

  categories.forEach(c => {
    const o = document.createElement("option");
    o.value = c;
    o.textContent = c;
    select.appendChild(o);
  });

  select.addEventListener("change", updateDashboard);
}

// 🔄 Main Dashboard Update
function updateDashboard() {
  const brandVal = document.getElementById("brandFilter").value;
  const catVal = document.getElementById("categoryFilter").value;

  const rows = evData.filter(d => {
    const matchBrand = (brandVal === "All" || d.Brand === brandVal);
    const matchCat = (catVal === "All" || d.Vehicle_Category === catVal);
    return matchBrand && matchCat;
  });

  // ================= KPIs =================
  let distance = 0, co2 = 0, battery = 0;

  rows.forEach(r => {
    distance += (Number(r.Daily_Driving_Distance_km) || 0) * 30;
    co2 += Number(r.CO2_Emissions_Saved_kg) || 0;
    battery += Number(r.Resale_Value_Percentage) || 0;
  });

  document.getElementById("users").innerText = rows.length;
  document.getElementById("distance").innerText = distance.toLocaleString();
  document.getElementById("savings").innerText = (distance * 2).toLocaleString();
  document.getElementById("co2").innerText = Math.round(co2);
  document.getElementById("battery").innerText =
    rows.length ? Math.round(battery / rows.length) : 0;

  Object.values(charts).forEach(c => c.destroy());

  // ================= Units by Year =================
  const yearMap = {};
  rows.forEach(r => {
    yearMap[r.Purchase_Year] =
      (yearMap[r.Purchase_Year] || 0) + (Number(r.Units_Sold_Per_Year) || 1);
  });

  charts.unitsYear = new Chart(distanceChart, {
    type: "line",
    data: {
      labels: Object.keys(yearMap),
      datasets: [{
        label: "Units Sold",
        data: Object.values(yearMap),
        borderColor: powerBIColors[0],
        borderWidth: 2,
        tension: 0.4
      }]
    },
    options: chartOptions()
  });

  // ================= Category =================
  const catMap = {};
  rows.forEach(r => {
    catMap[r.Vehicle_Category] =
      (catMap[r.Vehicle_Category] || 0) + 1;
  });

  charts.category = new Chart(categoryChart, {
    type: "doughnut",
    data: {
      labels: Object.keys(catMap),
      datasets: [{
        data: Object.values(catMap),
        backgroundColor: powerBIColors
      }]
    },
    options: chartOptions(true)
  });

  // ================= State =================
  const stateMap = {};
  rows.forEach(r => {
    stateMap[r.State] = (stateMap[r.State] || 0) + 1;
  });

  charts.state = new Chart(stateChart, {
    type: "bar",
    data: {
      labels: Object.keys(stateMap),
      datasets: [{
        label: "Units Sold",
        data: Object.values(stateMap),
        backgroundColor: powerBIColors[0]
      }]
    },
    options: chartOptions()
  });

  // ================= NEW 1️⃣ Units Sold per Year by State =================
  const stateYearMap = {};
  rows.forEach(r => {
    const key = `${r.State}-${r.Purchase_Year}`;
    stateYearMap[key] = (stateYearMap[key] || 0) + 1;
  });

  charts.stateYear = new Chart(stateYearChart, {
    type: "bar",
    data: {
      labels: Object.keys(stateYearMap),
      datasets: [{
        label: "Units Sold",
        data: Object.values(stateYearMap),
        backgroundColor: powerBIColors[1]
      }]
    },
    options: chartOptions()
  });

  // ================= NEW 2️⃣ Vehicle Price by Year =================
  const priceYearMap = {};
  rows.forEach(r => {
    priceYearMap[r.Purchase_Year] =
      (priceYearMap[r.Purchase_Year] || 0) + (Number(r.Vehicle_Price) || 0);
  });

  charts.priceYear = new Chart(priceYearChart, {
    type: "line",
    data: {
      labels: Object.keys(priceYearMap),
      datasets: [{
        label: "Total Vehicle Price",
        data: Object.values(priceYearMap),
        borderColor: powerBIColors[2],
        borderWidth: 3,
        tension: 0.4
      }]
    },
    options: chartOptions()
  });

  // ================= NEW 3️⃣ Revenue by Brand =================
  // Aggregation
  const revMap = {};
  const salesMap = {};

  rows.forEach(r => {
    const b = r.Brand;
    const revenue = (Number(r.Vehicle_Price) || 0) * (Number(r.Units_Sold_Per_Year) || 1);
    const units = Number(r.Units_Sold_Per_Year) || 1;

    revMap[b] = (revMap[b] || 0) + revenue;
    salesMap[b] = (salesMap[b] || 0) + units;
  });

  // Sort by revenue desc for better viz
  const sortedBrands = Object.keys(revMap).sort((a, b) => revMap[b] - revMap[a]);

  charts.revenue = new Chart(document.getElementById("revenueByBrandChart"), {
    type: "bar",
    data: {
      labels: sortedBrands,
      datasets: [{
        label: "Total Revenue (₹)",
        data: sortedBrands.map(b => revMap[b]),
        backgroundColor: powerBIColors[3]
      }]
    },
    options: chartOptions()
  });

  charts.sales = new Chart(document.getElementById("salesByBrandChart"), {
    type: "bar",
    data: {
      labels: sortedBrands,
      datasets: [{
        label: "Units Sold (Customer Interest)",
        data: sortedBrands.map(b => salesMap[b]),
        backgroundColor: powerBIColors[4]
      }]
    },
    options: chartOptions()
  });
}

// ⚙️ Common options
function chartOptions(isPie = false) {
  return {
    responsive: true,
    plugins: {
      legend: { position: isPie ? "right" : "top" }
    },
    scales: isPie ? {} : {
      y: { beginAtZero: true }
    }
  };
}

