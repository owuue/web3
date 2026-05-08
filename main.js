let currentState = {
  category: "Усі",
  minPrice: 0,
  maxPrice: Infinity,
  sortBy: "none",
  filteredCatalog: [...catalog],
};

let cart = [];

function initNavigation() {
  const search = document.querySelector(".search-box");
  const navbar = document.querySelector(".navbar");
  const header = document.querySelector("header");
  const searchIcon = document.querySelector("#search-icon");
  const menuIcon = document.querySelector("#menu-icon");
  const cartDropdown = document.getElementById("cart-dropdown");
  const cartIcon = document.getElementById("cart-icon");
  const cartWrapper = document.getElementById("cart-wrapper");

  searchIcon?.addEventListener("click", () => {
    search.classList.toggle("active");
    navbar?.classList.remove("active");
    cartDropdown?.classList.remove("active");
  });

  menuIcon?.addEventListener("click", () => {
    navbar.classList.toggle("active");
    search?.classList.remove("active");
    cartDropdown?.classList.remove("active");
  });

  cartIcon?.addEventListener("click", (e) => {
    e.preventDefault();
    cartDropdown.classList.toggle("active");
    search?.classList.remove("active");
    navbar?.classList.remove("active");
  });

  document.addEventListener("click", (e) => {
    if (cartWrapper && !cartWrapper.contains(e.target))
      cartDropdown?.classList.remove("active");
  });

  window.addEventListener("scroll", () => {
    header?.classList.toggle("active", window.scrollY > 0);
    cartDropdown?.classList.remove("active");
    search?.classList.remove("active");
    navbar?.classList.remove("active");
  });
}

function addToCart(productId) {
  const product = catalog.find((p) => p.id === productId);
  if (!product) return;

  const existingItem = cart.find((item) => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  updateCartUI();

  document.getElementById("cart-dropdown").classList.add("active");
}

function updateItemQuantity(event, productId, delta) {
  event.stopPropagation();

  const item = cart.find((i) => i.id === productId);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    removeFromCart(event, productId);
  } else {
    updateCartUI();
  }
}

function removeFromCart(event, productId) {
  if (event) event.stopPropagation();

  cart = cart.filter((item) => item.id !== productId);
  updateCartUI();
}

function updateCartUI() {
  const container = document.getElementById("cart-items-container");
  const totalEl = document.getElementById("cart-total");
  const iconSpan = document.querySelector("#cart-icon span");

  if (cart.length === 0) {
    container.innerHTML = "<p>Кошик поки що порожній.</p>";
    totalEl.innerText = "Разом: $0.00";
    iconSpan.innerText = "0";
    return;
  }

  let totalCost = 0;
  let totalItems = 0;

  container.innerHTML = cart
    .map((item) => {
      totalCost += item.price * item.quantity;
      totalItems += item.quantity;
      return `
        <div class="cart-item-ui">
          <div class="cart-item-info">
            <h4>${item.name}</h4>
            <span>$${item.price.toFixed(2)}</span>
          </div>
          <div class="cart-item-controls">
            <button class="qty-btn" onclick="updateItemQuantity(event, ${item.id}, -1)">-</button>
            <span>${item.quantity}</span>
            <button class="qty-btn" onclick="updateItemQuantity(event, ${item.id}, 1)">+</button>
            <i class='bx bx-trash remove-btn' onclick="removeFromCart(event, ${item.id})"></i>
          </div>
        </div>
      `;
    })
    .join("");

  totalEl.innerText = `Разом: $${totalCost.toFixed(2)}`;
  iconSpan.innerText = totalItems;
}

function initCatalog() {
  function renderCategoryFilters() {
    const filterContainer = document.getElementById("category-filters");
    const types = ["Усі", ...new Set(catalog.map((item) => item.type))];
    filterContainer.innerHTML = types
      .map(
        (type) =>
          `<button class="filter-btn ${type === "Усі" ? "active" : ""}" data-type="${type}">${type}</button>`,
      )
      .join("");

    document
      .querySelectorAll(".category-filters .filter-btn")
      .forEach((btn) => {
        btn.addEventListener("click", (e) => {
          document
            .querySelectorAll(".category-filters .filter-btn")
            .forEach((b) => b.classList.remove("active"));
          e.target.classList.add("active");
          currentState.category = e.target.dataset.type;
          applyFiltersAndSort();
        });
      });
  }

  function renderCatalogItems(items) {
    const container = document.getElementById("catalog-container");
    container.innerHTML = "";

    if (items.length === 0) {
      container.innerHTML =
        "<p style='grid-column: 1/-1; text-align: center;'>Товарів не знайдено.</p>";
      return;
    }

    items.forEach((item, index) => {
      const div = document.createElement("div");
      div.className = "box";
      div.innerHTML = `
        <img src="${item.image}" alt="${item.name}">
        <h2>${item.name}</h2>
        <span>$${item.price.toFixed(2)}</span>
        <div class="item-desc" id="desc-${index}">${item.description}</div>
        <div class="action-row">
            <button class="btn-toggle-desc" data-id="${index}">Детальніше</button>
            <i class="bx bxs-cart-add" onclick="addToCart(${item.id})"></i>
        </div>
      `;
      container.appendChild(div);
    });

    document.querySelectorAll(".btn-toggle-desc").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const descId = e.target.dataset.id;
        const descElement = document.getElementById(`desc-${descId}`);
        descElement.classList.toggle("show");
        e.target.innerText = descElement.classList.contains("show")
          ? "Приховати"
          : "Детальніше";
      });
    });
  }

  function applyFiltersAndSort() {
    let result = catalog.filter(
      (item) =>
        currentState.category === "Усі" || item.type === currentState.category,
    );
    result = result.filter(
      (item) =>
        item.price >= currentState.minPrice &&
        item.price <= currentState.maxPrice,
    );

    switch (currentState.sortBy) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "name-asc":
        result.sort((a, b) => a.name.localeCompare(b.name, "uk"));
        break;
      case "name-desc":
        result.sort((a, b) => b.name.localeCompare(a.name, "uk"));
        break;
    }

    currentState.filteredCatalog = result;
    renderCatalogItems(result);
    drawChart();
  }

  document.getElementById("sort-select")?.addEventListener("change", (e) => {
    currentState.sortBy = e.target.value;
    applyFiltersAndSort();
  });

  document.getElementById("apply-price-btn")?.addEventListener("click", () => {
    const minInput = document.getElementById("min-price").value;
    const maxInput = document.getElementById("max-price").value;
    currentState.minPrice = minInput ? parseFloat(minInput) : 0;
    currentState.maxPrice = maxInput ? parseFloat(maxInput) : Infinity;
    applyFiltersAndSort();
  });

  renderCategoryFilters();
  applyFiltersAndSort();
}

function initSlider() {
  const slides = document.querySelectorAll(".slide");
  const prevBtn = document.querySelector(".prev-btn");
  const nextBtn = document.querySelector(".next-btn");

  if (slides.length === 0 || !prevBtn || !nextBtn) return;

  let currentSlide = 0;

  function showSlide(index) {
    slides.forEach((slide) => slide.classList.remove("active"));
    slides[index].classList.add("active");
  }

  nextBtn.addEventListener("click", () => {
    currentSlide = (currentSlide + 1) % slides.length;
    showSlide(currentSlide);
  });

  prevBtn.addEventListener("click", () => {
    currentSlide = (currentSlide - 1 + slides.length) % slides.length;
    showSlide(currentSlide);
  });
}

let visibleNewsCount = 3;

function initNews() {
  const sidebar = document.getElementById("news-sidebar");
  const mainArea = document.getElementById("news-main");
  const loadMoreBtn = document.getElementById("load-more-news");

  let sortedNews = [...newsItems];
  if (sortedNews.length > 0 && sortedNews.datetime) {
    sortedNews.sort((a, b) => new Date(b.datetime) - new Date(a.datetime));
  }

  let visibleNewsCount = 3;
  let activeIndex = 0;

  function renderSidebar() {
    sidebar.innerHTML = "";
    const itemsToShow = sortedNews.slice(0, visibleNewsCount);

    itemsToShow.forEach((news, index) => {
      let dateString = news.date || "";
      if (news.datetime) {
        const dateObj = new Date(news.datetime);
        dateString = `${dateObj.toLocaleDateString("uk-UA")} ${dateObj.getHours()}:${String(dateObj.getMinutes()).padStart(2, "0")}`;
      }

      const div = document.createElement("div");
      const isImportant =
        news.isImportant || news.status === "status-important";
      div.className = `news-sidebar-item ${isImportant ? "important" : ""} ${index === activeIndex ? "active" : ""}`;

      div.innerHTML = `
        <div class="news-meta">${dateString}</div>
        <h3>${news.title}</h3>
      `;

      div.addEventListener("click", () => {
        activeIndex = index;
        document
          .querySelectorAll(".news-sidebar-item")
          .forEach((el) => el.classList.remove("active"));
        div.classList.add("active");
        showNewsContent(news, dateString);

        if (window.innerWidth <= 768) {
          mainArea.scrollIntoView({ behavior: "smooth" });
        }
      });

      sidebar.appendChild(div);

      if (index === activeIndex) {
        showNewsContent(news, dateString);
      }
    });

    if (visibleNewsCount >= sortedNews.length) {
      if (loadMoreBtn) loadMoreBtn.style.display = "none";
    }
  }

  function showNewsContent(news, dateString) {
    if (!mainArea) return;
    mainArea.innerHTML = `
      <h2>${news.title}</h2>
      <span class="news-date-full">Опубліковано: ${dateString}</span>
      <p>${news.content}</p>
    `;
  }

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", () => {
      visibleNewsCount += 2;
      renderSidebar();
    });
  }

  renderSidebar();
}

function drawChart() {
  const canvas = document.getElementById("myCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const chartType = document.getElementById("chart-type").value;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const dataMap = {};
  currentState.filteredCatalog.forEach((item) => {
    dataMap[item.type] = (dataMap[item.type] || 0) + item.sales;
  });

  const labels = Object.keys(dataMap);
  const data = Object.values(dataMap);
  const colors = ["#ff6d46", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6"];

  if (data.length === 0) {
    ctx.font = "16px Poppins";
    ctx.fillStyle = "#555";
    ctx.fillText(
      "Немає даних для відображення",
      canvas.width / 2 - 100,
      canvas.height / 2,
    );
    return;
  }

  const maxVal = Math.max(...data);
  const totalVal = data.reduce((a, b) => a + b, 0);

  if (chartType === "bar") {
    const padding = 50;
    const barWidth = (canvas.width - padding * 2) / data.length - 20;
    const chartHeight = canvas.height - padding * 2;

    data.forEach((val, i) => {
      const barHeight = (val / maxVal) * chartHeight;
      const x = padding + i * (barWidth + 20);
      const y = canvas.height - padding - barHeight;

      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(x, y, barWidth, barHeight);

      ctx.fillStyle = "#333";
      ctx.font = "14px Poppins";
      ctx.textAlign = "center";
      ctx.fillText(labels[i], x + barWidth / 2, canvas.height - padding + 20);

      ctx.fillText(val, x + barWidth / 2, y - 10);
    });
  } else if (chartType === "pie") {
    let startAngle = 0;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 40;

    data.forEach((val, i) => {
      const sliceAngle = (val / totalVal) * 2 * Math.PI;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();

      ctx.fillRect(20, 20 + i * 25, 15, 15);
      ctx.fillStyle = "#333";
      ctx.textAlign = "left";
      ctx.fillText(`${labels[i]} (${val})`, 45, 32 + i * 25);

      startAngle += sliceAngle;
    });
  } else if (chartType === "line") {
    const padding = 50;
    const stepX = (canvas.width - padding * 2) / Math.max(1, data.length - 1);
    const chartHeight = canvas.height - padding * 2;

    ctx.beginPath();
    ctx.strokeStyle = "#ff6d46";
    ctx.lineWidth = 3;

    data.forEach((val, i) => {
      const x = padding + i * stepX;
      const y = canvas.height - padding - (val / maxVal) * chartHeight;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    data.forEach((val, i) => {
      const x = padding + i * stepX;
      const y = canvas.height - padding - (val / maxVal) * chartHeight;

      ctx.beginPath();
      ctx.fillStyle = "#ff6d46";
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#333";
      ctx.font = "14px Poppins";
      ctx.textAlign = "center";

      ctx.fillText(labels[i], x, canvas.height - padding + 25);
      ctx.fillText(val, x, y - 15);
    });
  }
}

function initAuthModal() {
  const authModal = document.getElementById("auth-modal");
  const userIcon = document.getElementById("user-icon");
  const closeModal = document.getElementById("close-modal");
  const search = document.querySelector(".search-box");
  const cartDropdown = document.getElementById("cart-dropdown");

  userIcon?.addEventListener("click", () => {
    authModal.classList.add("active");
    search?.classList.remove("active");
    cartDropdown?.classList.remove("active");
  });

  closeModal?.addEventListener("click", () => {
    authModal.classList.remove("active");
  });

  window.addEventListener("click", (e) => {
    if (e.target === authModal) {
      authModal.classList.remove("active");
    }
  });
}

document.getElementById("chart-type")?.addEventListener("change", drawChart);

function initApp() {
  initNavigation();
  initAuthModal();
  initCatalog();
  initNews();
  initSlider();

  const scrollTopBtn = document.getElementById("scroll-top-btn");
  scrollTopBtn?.addEventListener("click", () => window.scrollTo(0, 0));
  window.addEventListener("scroll", () => {
    if (scrollTopBtn)
      scrollTopBtn.style.display = window.scrollY > 300 ? "block" : "none";
  });
}

document.addEventListener("DOMContentLoaded", initApp);
