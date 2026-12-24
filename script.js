const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

let content = {};
let currentPage = 1;
let musicPlaying = false;
let wishIndex = 0;

const totalPages = 12;

// Load the website content
async function loadContent() {
  try {
    const response = await fetch("content.json");

    if (!response.ok) {
      throw new Error("Could not load content.json");
    }

    content = await response.json();
    applyContent();
  } catch (error) {
    console.error("Content loading error:", error);
    alert("Could not load content.json. Please check the file name and location.");
  }
}

// Apply text from content.json
function applyContent() {
  $$("[data-content]").forEach((element) => {
    const key = element.dataset.content;

    if (content[key]) {
      element.textContent = content[key];
    }
  });

  $("#letterText").textContent = content.letter || "";

  createGallery();
  createStory();
}

// Create gallery
function createGallery() {
  const gallery = $("#gallery");

  if (!gallery || !Array.isArray(content.gallery)) return;

  gallery.innerHTML = "";

  content.gallery.forEach((item) => {
    const card = document.createElement("div");
    card.className = "photo-card";

    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.caption || "Christmas memory";
    image.loading = "lazy";

    image.onerror = () => {
      image.alt = "Image not found: " + item.image;
    };

    const caption = document.createElement("span");
    caption.textContent = item.caption || "";

    card.append(image, caption);
    gallery.appendChild(card);
  });
}

// Create story timeline
function createStory() {
  const storyList = $("#storyList");

  if (!storyList || !Array.isArray(content.story)) return;

  storyList.innerHTML = "";

  content.story.forEach((item) => {
    const wrapper = document.createElement("div");
    wrapper.className = "story-item";

    const title = document.createElement("strong");
    title.textContent = item.title;

    const text = document.createElement("p");
    text.textContent = item.text;

    wrapper.append(title, text);
    storyList.appendChild(wrapper);
  });
}

// Page navigation
function showPage(pageNumber) {
  currentPage = Math.max(1, Math.min(totalPages, pageNumber));

  $$(".page").forEach((page) => {
    page.classList.remove("active");
  });

  const selectedPage = $("#page" + currentPage);

  if (selectedPage) {
    selectedPage.classList.add("active");
  }

  $("#pageCount").textContent =
    String(currentPage).padStart(2, "0") + " / " + totalPages;

  $("#backButton").style.visibility =
    currentPage === 1 ? "hidden" : "visible";

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

  // Pause video when leaving its page
  if (currentPage !== 6) {
    $("#memoryVideo").pause();
  }
}

$$("[data-next]").forEach((button) => {
  button.addEventListener("click", () => {
    showPage(currentPage + 1);
  });
});

$("#backButton").addEventListener("click", () => {
  showPage(currentPage - 1);
});

$("#restartButton").addEventListener("click", () => {
  showPage(1);
});

// Letter reveal
$("#letterButton").addEventListener("click", () => {
  $("#letterText").classList.add("revealed");
  $("#letterButton").textContent = "Letter opened ❤️";
});

// Christmas wishes
$("#wishButton").addEventListener("click", () => {
  const wishes = content.wishes || [];

  if (!wishes.length) return;

  $("#wishBox").textContent = wishes[wishIndex % wishes.length];
  wishIndex++;
});

// Gift game
$$("[data-gift]").forEach((button) => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.gift);
    const gifts = content.gifts || [];

    $("#giftResult").textContent =
      gifts[index] || "A little Christmas surprise for you! ❤️";

    $$(".gift").forEach((gift) => {
      gift.style.opacity = ".55";
    });

    button.style.opacity = "1";
    button.style.transform = "scale(1.08)";
  });
});

// Music controls
const music = $("#backgroundMusic");

$("#musicButton").addEventListener("click", async () => {
  try {
    if (musicPlaying) {
      music.pause();
      musicPlaying = false;
      $("#musicButton").textContent = "♫ Play music";
    } else {
      await music.play();
      musicPlaying = true;
      $("#musicButton").textContent = "♫ Pause music";
    }
  } catch (error) {
    console.error("Music playback error:", error);
    alert("Music could not play. Check that music.mp3 exists in your repository.");
  }
});

// Snowfall
function createSnow() {
  const layer = $("#snowLayer");
  const symbols = ["❄", "❅", "❆", "•"];

  for (let i = 0; i < 55; i++) {
    const snow = document.createElement("span");

    snow.className = "snowflake";
    snow.textContent = symbols[Math.floor(Math.random() * symbols.length)];

    snow.style.left = Math.random() * 100 + "%";
    snow.style.fontSize = 8 + Math.random() * 13 + "px";
    snow.style.animationDuration = 7 + Math.random() * 12 + "s";
    snow.style.animationDelay = Math.random() * -15 + "s";

    layer.appendChild(snow);
  }
}

// Cartoon image error check
$("#cartoonImage").addEventListener("error", () => {
  console.error("cartoon-couple.png could not be found.");
});

// Video error check
$("#memoryVideo").addEventListener("error", () => {
  console.error("video.mp4 could not be played. Check the video format and filename.");
});

// Start
createSnow();
loadContent();
showPage(1);
