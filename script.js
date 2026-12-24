
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

let content = {};
let musicPlaying = false;

const mediaURL = filename => {
  if (!filename) return "";
  return new URL(filename, document.baseURI).href;
};

function setText(id, value) {
  const element = document.getElementById(id);
  if (element && value !== undefined && value !== null) {
    element.textContent = value;
  }
}

function showPage(number) {
  const target = document.getElementById(`page${number}`);
  if (!target) return;

  $$(".page").forEach(page => page.classList.remove("active"));
  target.classList.add("active");

  if (number === 5) {
    $("#letterPaper").hidden = true;
    $("#env").classList.remove("opened");
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function loadText() {
  const keys = [
    "name", "intro", "welcome", "closing",
    "h3", "memories", "h4", "story",
    "h6", "videoText", "h7", "always",
    "h8", "guess", "hint", "h9", "future",
    "futureCaption", "h10", "final", "love",
    "finale", "holidays", "h12", "end"
  ];

  keys.forEach(key => setText(key, content[key]));

  ["h1", "h2"].forEach(key => {
    const element = document.getElementById(key);
    if (element) {
      element.innerHTML = String(content[key] || "")
        .split("\n")
        .map(line => {
          const safe = document.createElement("span");
          safe.textContent = line;
          return safe.outerHTML;
        })
        .join("<br>");
    }
  });

  const button = $("#openButton");
  if (button) button.textContent = content.open || "Open your gift →";
}

function loadImages() {
  $$("[data-img]").forEach(img => {
    const filename = content[img.dataset.img];

    if (!filename) {
      img.hidden = true;
      return;
    }

    img.hidden = false;

    img.onerror = () => {
      img.hidden = true;
      console.error("Image not found:", filename);

      if (img.id === "cartoonImage") {
        setText("cartoonStatus", "Cartoon image could not be loaded.");
      }
    };

    img.onload = () => {
      if (img.id === "cartoonImage") setText("cartoonStatus", "");
    };

    img.src = mediaURL(filename);
  });
}

function loadGallery() {
  const gallery = $("#gallery");
  gallery.replaceChildren();

  (content.photos || []).forEach((entry, index) => {
    const [filename, caption] = entry.split("|").map(value => value.trim());

    if (!filename) return;

    const card = document.createElement("div");
    card.className = "photo-card";

    const image = document.createElement("img");
    image.src = mediaURL(filename);
    image.alt = caption || `Memory ${index + 1}`;
    image.loading = "lazy";

    image.onerror = () => {
      image.remove();
      const error = document.createElement("p");
      error.textContent = `Image not found: ${filename}`;
      card.appendChild(error);
    };

    const label = document.createElement("p");
    label.textContent = caption || `Memory ${index + 1}`;

    card.append(image, label);
    gallery.appendChild(card);
  });
}

function loadList(id, items, className) {
  const container = document.getElementById(id);
  container.replaceChildren();

  (items || []).forEach(item => {
    const element = document.createElement("div");
    element.className = className;
    element.textContent = item;
    container.appendChild(element);
  });
}

function loadLetter() {
  const letter = $("#letter");
  letter.replaceChildren();

  String(content.letter || "").split("\n\n").forEach(paragraph => {
    const p = document.createElement("p");
    p.textContent = paragraph;
    letter.appendChild(p);
  });
}

function loadGifts() {
  const container = $("#gifts");
  container.replaceChildren();

  (content.gifts || []).forEach(gift => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "gift-choice";
    button.textContent = `🎁 ${gift}`;

    button.addEventListener("click", () => {
      $$(".gift-choice").forEach(item => item.classList.remove("selected"));
      button.classList.add("selected");

      setText("giftResult", "A little gift from my heart, just for you. ❤️");
      createHeartBurst();
    });

    container.appendChild(button);
  });
}

function loadVideo() {
  const video = $("#video");

  if (!content.video) {
    setText("videoStatus", "No video selected.");
    return;
  }

  video.src = mediaURL(content.video);

  if (content.poster) {
    video.poster = mediaURL(content.poster);
  }

  video.addEventListener("loadedmetadata", () => {
    setText("videoStatus", "Your special video is ready. ❤️");
  });

  video.addEventListener("error", () => {
    setText("videoStatus", "Video could not be loaded. Check video.mp4 and its format.");
  });

  video.load();
}

function loadMusic() {
  const audio = $("#audio");

  if (!content.music) {
    setText("musicLabel", "No song selected");
    return;
  }

  audio.src = mediaURL(content.music);
  audio.load();

  audio.addEventListener("error", () => {
    setText("musicLabel", "Song file not found");
  });
}

async function toggleMusic() {
  const audio = $("#audio");

  if (!audio || !audio.src) return;

  if (musicPlaying) {
    audio.pause();
    musicPlaying = false;
    setText("musicIcon", "♫");
    setText("musicLabel", "Play music");
    return;
  }

  try {
    await audio.play();
    musicPlaying = true;
    setText("musicIcon", "❚❚");
    setText("musicLabel", "Pause music");
  } catch (error) {
    console.error(error);
    setText("musicLabel", "Tap to try again");
  }
}

function openLetter() {
  const envelope = $("#env");
  const paper = $("#letterPaper");

  envelope.classList.add("opened");
  paper.hidden = false;
  paper.classList.add("show");

  createHeartBurst();

  setTimeout(() => {
    paper.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 150);
}

function setupNavigation() {
  $$("[data-next]").forEach(button => {
    button.addEventListener("click", () => {
      const next = Number(button.dataset.next);
      if (next >= 1 && next <= 12) showPage(next);
    });
  });
}

function setupAnswers() {
  $("#yesButton").addEventListener("click", () => {
    setText("answerResult", content.yes || "Thank you. ❤️");
    createHeartBurst();
  });

  $("#maybeButton").addEventListener("click", () => {
    setText("answerResult", content.maybe || "Take all the time you need. ♡");
  });

  $("#skipButton").addEventListener("click", () => {
    setText("answerResult", content.skip || "No answer needed. ♡");
  });
}

function createHeartBurst() {
  const symbols = ["❤️", "💕", "💗", "♡", "✨"];

  for (let i = 0; i < 14; i++) {
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];

    heart.style.left = `${35 + Math.random() * 30}%`;
    heart.style.top = `${45 + Math.random() * 20}%`;

    heart.style.setProperty("--drift", `${(Math.random() - .5) * 260}px`);
    heart.style.setProperty("--duration", `${1.8 + Math.random() * 1.5}s`);

    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 3500);
  }
}

function setupCanvas() {
  const canvas = $("#sky");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let particles = [];
  let animationId;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    particles = Array.from({ length: 40 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2 + .5,
      speed: Math.random() * .5 + .15,
      alpha: Math.random() * .6 + .2
    }));
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach(particle => {
      particle.y -= particle.speed;

      if (particle.y < -5) {
        particle.y = height + 5;
        particle.x = Math.random() * width;
      }

      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,220,160,${particle.alpha})`;
      ctx.fill();
    });

    animationId = requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resize);
  resize();
  animate();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(animationId);
    } else {
      animate();
    }
  });
}

async function startWebsite() {
  try {
    const response = await fetch(mediaURL("content.json"), {
      cache: "no-cache"
    });

    if (!response.ok) {
      throw new Error(`Content loading error: ${response.status}`);
    }

    content = await response.json();

    loadText();
    loadImages();
    loadGallery();
    loadList("timeline", content.timeline, "timeline-item");
    loadList("fun", content.fun, "wish-item");
    loadLetter();
    loadGifts();
    loadVideo();
    loadMusic();

    setupNavigation();
    setupAnswers();

    $("#music").addEventListener("click", toggleMusic);
    $("#env").addEventListener("click", openLetter);

    showPage(1);
    setupCanvas();

  } catch (error) {
    console.error(error);

    const message = document.createElement("p");
    message.textContent = "Website content could not load. Check content.json and refresh.";
    message.style.cssText =
      "position:fixed;bottom:10px;left:10px;right:10px;background:#8c1836;padding:15px;color:white;z-index:999;border-radius:10px";

    document.body.appendChild(message);
  }
}

document.addEventListener("DOMContentLoaded", startWebsite);
