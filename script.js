
const page = document.getElementById("invitationPage");
const advance = document.getElementById("advance");
const music = document.getElementById("music");

const pages = [
  "assets/page-01.png",
  "assets/page-02.png",
  "assets/page-03.png",
  "assets/page-04.png"
];

let current = 0;
let opened = false;
let changing = false;

const SONG_START = 154; // 02:34
const FADE_DURATION = 4200;
const TARGET_VOLUME = 0.72;

// Start music when the guest opens the invitation
function startMusic() {
  if (opened) return;

  opened = true;
  music.volume = 0;
  music.currentTime = SONG_START;

  music.play()
    .then(() => fadeInMusic())
    .catch(() => {
      opened = false;
      console.log("Tap again to start the music.");
    });
}

// Smooth audio fade-in
function fadeInMusic() {
  const startTime = performance.now();

  function updateVolume(now) {
    const progress = Math.min(
      1,
      (now - startTime) / FADE_DURATION
    );

    const smooth = progress * progress * (3 - 2 * progress);

    music.volume = smooth * TARGET_VOLUME;

    if (progress < 1) {
      requestAnimationFrame(updateVolume);
    }
  }

  requestAnimationFrame(updateVolume);
}

// Move between invitation pages
function showPage(nextIndex) {
  if (
    changing ||
    nextIndex < 0 ||
    nextIndex >= pages.length
  ) return;

  changing = true;

  page.classList.add("leaving");

  setTimeout(() => {
    current = nextIndex;

    page.src = pages[current];

    page.classList.remove("leaving");
    page.classList.add("entering");

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        page.classList.remove("entering");

        setTimeout(() => {
          changing = false;
        }, 900);
      });
    });

  }, 650);
}

// First click opens invitation and starts music
advance.addEventListener("click", () => {

  if (current === 0) {
    startMusic();
    showPage(1);
  }

  else if (current < pages.length - 1) {
    showPage(current + 1);
  }

});

// Keyboard navigation
document.addEventListener("keydown", (event) => {

  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    advance.click();
  }

  if (event.key.toLowerCase() === "m" && opened) {
    if (music.paused) {
      music.play();
      music.volume = TARGET_VOLUME;
    } else {
      music.pause();
    }
  }

});

// Swipe navigation for mobile
let touchStartX = null;

advance.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });

advance.addEventListener("touchend", (event) => {

  if (touchStartX === null) return;

  const delta =
    event.changedTouches[0].clientX - touchStartX;

  touchStartX = null;

  if (
    Math.abs(delta) > 55 &&
    current > 0 &&
    current < pages.length - 1
  ) {
    showPage(current + 1);
  }

}, { passive: true });
