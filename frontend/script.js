$(".option").click(function(){
   $(".option").removeClass("active");
   $(this).addClass("active");
   
});


// создаем карту
const map = L.map('map').setView([55.79, 49.106], 12);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
}).addTo(map);

let heatLayer;
let currentMode = "heat";
// геокодер
async function getCityLatLng(cityName) {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cityName)}`;
    const res = await fetch(url);
    const data = await res.json();

    if (!data.length) throw new Error("Город не найден");

    return {
        lat: parseFloat(data[0].lat),
        lon: parseFloat(data[0].lon)
    };
}

// heatmap
async function loadHeatmap(lat, lon) {
    const res = await fetch(`http://localhost:8000/heatmap?lat=${lat}&lon=${lon}&mode=${currentMode}`);
    const data = await res.json();

    if (heatLayer) map.removeLayer(heatLayer);

    heatLayer = L.tileLayer(data.tile_url, {
        opacity: 0.4
    }).addTo(map);
}
function setMode(mode) {
    currentMode = mode;

    const center = map.getCenter();

    loadHeatmap(center.lat, center.lng);
}
// клик
map.on('click', async function(e) {
    const { lat, lng } = e.latlng;

    try {
        const res = await fetch(`http://127.0.0.1:8000/analyze?lat=${lat}&lon=${lng}`);
        const data = await res.json();

        if (data.error) throw new Error(data.error);

        let popupText = "";

        if (currentMode === "heat") {
            popupText = `
🌡 ${data.temperature.toFixed(1)}°C<br>
🌳 ${data.recommendation.trees_needed} деревьев<br>
🌲 ${data.recommendation.tree_type}
            `;
        } else {
            popupText = `
📊 Индекс: ${data.recommendation.score.toFixed(2)}<br>
💡 ${data.recommendation.action}
            `;
        }

        L.popup()
            .setLatLng([lat, lng])
            .setContent(popupText)
            .openOn(map);

    } catch (err) {
        console.error(err);
    }
});

// кнопка
document.getElementById("analyzeCity").onclick = async () => {
    try {
        const city = document.getElementById("cityInput").value;

        const { lat, lon } = await getCityLatLng(city);

        map.setView([lat, lon], 12);

        await loadHeatmap(lat, lon);

    } catch (err) {
        console.error(err);
        alert(err.message);
    }
};

// старт
loadHeatmap(55.79, 49.106);


// --------------------------------------------------------------------
const cards = document.querySelectorAll(".problem-card");
const nextBtn = document.querySelector(".slider-arrow.right");
const prevBtn = document.querySelector(".slider-arrow.left");

let current = 0;

function updateSlider() {
    cards.forEach(card => {
        card.classList.remove("active", "prev", "next");
    });
    let next1 = (current + 1) % cards.length;
    let next2 = (current + 2) % cards.length;

    cards[current].classList.add("active");
    cards[next1].classList.add("next");
    cards[next2].classList.add("prev");
}

nextBtn.addEventListener("click", () => {
    current = (current + 1) % cards.length;
    updateSlider();
});

prevBtn.addEventListener("click", () => {
    current = (current - 1 + cards.length) % cards.length;
    updateSlider();
});

updateSlider();

function expandCard(card) {
    if (card.classList.contains("fullscreen")) {
        card.classList.remove("fullscreen");
        document.body.style.overflow = "auto";
    } 
    else {
        card.classList.add("fullscreen");
        document.body.style.overflow = "hidden";
    }
}


document.querySelectorAll('.scroll-btn').forEach(button => {
  button.addEventListener('click', function() {
    const targetId = this.getAttribute('data-target');
    const targetBlock = document.getElementById(targetId);

    if (targetBlock) {
      targetBlock.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
      setTimeout(() => {
        targetBlock.classList.add('is-visible');
      });
    }
  });
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
    }
  });
});

const allBlocks = document.querySelectorAll('.content-block');
allBlocks.forEach((el) => observer.observe(el));

const animatedBlocks = document.querySelectorAll(
    '.fade-up, .fade-down, .fade-left, .fade-right, .zoom-in, .zoom-out, .rotate-in'
);

function checkAnimation() {
    const triggerBottom = window.innerHeight * 0.85;

    animatedBlocks.forEach(block => {
        const blockTop = block.getBoundingClientRect().top;

        if (blockTop < triggerBottom) {
            block.classList.add('show');
        } else {
            block.classList.remove('show');
        }
    });
}

window.addEventListener('scroll', checkAnimation);
checkAnimation();

const btn = document.getElementById('fullscreenBtn');
const block = document.getElementById('myBlock');

btn.addEventListener('click', () => {
  block.classList.toggle('full');
  if (block.classList.contains('full')) {
    btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shrink-icon lucide-shrink"><path d="m15 15 6 6m-6-6v4.8m0-4.8h4.8"/><path d="M9 19.8V15m0 0H4.2M9 15l-6 6"/><path d="M15 4.2V9m0 0h4.8M15 9l6-6"/><path d="M9 4.2V9m0 0H4.2M9 9 3 3"/></svg>';
  } else {
    btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-expand-icon lucide-expand"><path d="m15 15 6 6"/><path d="m15 9 6-6"/><path d="M21 16v5h-5"/><path d="M21 8V3h-5"/><path d="M3 16v5h5"/><path d="m3 21 6-6"/><path d="M3 8V3h5"/><path d="M9 9 3 3"/></svg>';
  }
});
document.querySelectorAll('.reveal-text').forEach(block => {
  const words = block.innerText.split(' ');
  block.innerHTML = words
    .map((word, index) => `<span style="transition-delay: ${index * 0.05}s">${word}</span>`)
    .join(' ');
});

const observers = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('vis');
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.reveal-text').forEach(el => observers.observe(el));




document.querySelectorAll('.scroll-trigger').forEach(button => {
    button.addEventListener('click', () => {
        const targetId = button.getAttribute('data-target');
        const container = document.getElementById(targetId);
        const speed = parseFloat(button.getAttribute('data-speed')) || 1.2;

        if (!container) return;

        function step() {
            container.scrollTop += speed;
            if (container.scrollTop + container.clientHeight < container.scrollHeight) {
                container.dataset.animationId = requestAnimationFrame(step);
            }
        }
        cancelAnimationFrame(container.dataset.animationId);
        
        requestAnimationFrame(step);
    });
});





const header = document.querySelector("header");
const darkSection = document.querySelector(".main2");

window.addEventListener("scroll", () => {
    const sectionTop = darkSection.offsetTop;
    const sectionHeight = darkSection.offsetHeight;
    const scrollY = window.scrollY;

    if (scrollY >= sectionTop - 20 && scrollY < sectionTop + sectionHeight) {
        header.classList.add("dark");
    } else {
        header.classList.remove("dark");
    }
});