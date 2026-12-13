/**
 * Main Interactive Controller for Madam Ji's Proposal Experience
 */
(function () {
  const config = window.PROPOSAL_CONFIG;
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // DOM References
  const body = document.body;
  const openHeartBtn = document.getElementById("open-heart-btn");
  const musicToggleBtn = document.getElementById("music-toggle");
  const musicLabel = musicToggleBtn.querySelector(".music-label");

  const polaroidGrid = document.getElementById("polaroid-grid");
  const photoModal = document.getElementById("photo-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalImg = document.getElementById("modal-img");
  const modalDate = document.getElementById("modal-date");
  const modalCaption = document.getElementById("modal-caption");
  const modalNote = document.getElementById("modal-note");

  const envelopeTrigger = document.getElementById("envelope-trigger");
  const letterPaper = document.getElementById("love-letter-paper");
  const closeLetterBtn = document.getElementById("close-letter-btn");

  const promiseCounter = document.getElementById("promise-counter");
  const promiseDotsWrap = document.getElementById("promise-dots");
  const promiseActiveCard = document.getElementById("promise-active-card");
  const promiseBadge = document.getElementById("promise-number-badge");
  const promiseText = document.getElementById("promise-text");
  const promisePrevBtn = document.getElementById("promise-prev-btn");
  const promiseNextBtn = document.getElementById("promise-next-btn");
  const allPromisesToggleWrap = document.getElementById("all-promises-toggle-wrap");
  const toggleAllPromisesBtn = document.getElementById("toggle-all-promises-btn");
  const allPromisesGrid = document.getElementById("all-promises-grid");

  const typewriterTextEl = document.getElementById("typewriter-text");
  const typewriterCursorEl = document.querySelector(".typewriter-cursor");
  const proposalActions = document.getElementById("proposal-actions");
  const btnYes = document.getElementById("btn-yes");
  const btnThink = document.getElementById("btn-think");
  const proposalResponse = document.getElementById("proposal-response");
  const proposalResponseInner = document.getElementById("proposal-response-inner");
  const proposalResetBtn = document.getElementById("proposal-reset-btn");

  const chapterDots = Array.from(document.querySelectorAll(".chapter-dot"));
  const sections = Array.from(document.querySelectorAll(".section"));

  let currentPromiseIndex = 0;
  let maxUnlockedPromise = 0;
  let typewriterStarted = false;
  let typewriterTimer = null;

  /* ------------------------------------------------------------------------
     1. Music Auto-Play & Subtle Mute Toggle
  ------------------------------------------------------------------------ */
  let userManuallyMuted = false;

  function syncMusicUI(isPlaying) {
    musicToggleBtn.classList.toggle("is-playing", isPlaying);
    musicToggleBtn.setAttribute("aria-pressed", String(isPlaying));
    musicLabel.textContent = isPlaying ? "Playing" : "Muted";
  }

  async function tryAutoStartMusic() {
    if (userManuallyMuted || window.RomanticAudio.isPlaying) return;
    const started = await window.RomanticAudio.start();
    if (started) {
      syncMusicUI(true);
    }
  }

  async function handleMusicToggle(event) {
    event.stopPropagation();
    const playing = await window.RomanticAudio.toggle();
    userManuallyMuted = !playing;
    syncMusicUI(playing);
  }

  musicToggleBtn.addEventListener("click", handleMusicToggle);

  // Start automatically on first user gesture anywhere if browser blocked initial load autoplay
  ["pointerdown", "touchstart", "click", "keydown"].forEach((evt) => {
    document.addEventListener(
      evt,
      (event) => {
        if (event.target && event.target.closest && event.target.closest("#music-toggle")) {
          return;
        }
        tryAutoStartMusic();
      },
      { passive: true }
    );
  });

  /* ------------------------------------------------------------------------
     2. Opening Screen Transition
  ------------------------------------------------------------------------ */
  function unlockStoryExperience() {
    tryAutoStartMusic();

    if (!body.classList.contains("is-locked")) {
      document.getElementById("story").scrollIntoView({ behavior: "smooth" });
      return;
    }

    body.classList.remove("is-locked");
    document.querySelectorAll(".reveal-section").forEach((sec) => {
      sec.classList.add("is-visible");
    });

    // Smooth scroll into Our Little Story
    window.setTimeout(() => {
      document.getElementById("story").scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    }, 120);
  }

  openHeartBtn.addEventListener("click", unlockStoryExperience);

  /* ------------------------------------------------------------------------
     3. Polaroid Memories & Lightbox Modal
  ------------------------------------------------------------------------ */
  function renderMemories() {
    if (!config || !Array.isArray(config.memories)) return;
    polaroidGrid.innerHTML = "";

    config.memories.forEach((memory) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "polaroid-card";
      card.setAttribute("aria-label", `Open memory: ${memory.caption}`);

      const tape = document.createElement("span");
      tape.className = "polaroid-tape";
      tape.setAttribute("aria-hidden", "true");

      const frame = document.createElement("div");
      frame.className = "polaroid-frame";

      const img = document.createElement("img");
      img.src = memory.src;
      img.alt = memory.caption;
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => {
        if (memory.fallbackSrc && img.src !== memory.fallbackSrc) {
          img.src = memory.fallbackSrc;
        }
      });

      const captionWrap = document.createElement("div");
      captionWrap.className = "polaroid-caption-wrap";

      const dateEl = document.createElement("span");
      dateEl.className = "polaroid-date";
      dateEl.textContent = memory.date;

      const capEl = document.createElement("span");
      capEl.className = "polaroid-caption";
      capEl.textContent = memory.caption;

      frame.appendChild(img);
      captionWrap.appendChild(dateEl);
      captionWrap.appendChild(capEl);
      card.appendChild(tape);
      card.appendChild(frame);
      card.appendChild(captionWrap);

      card.addEventListener("click", () => openPhotoModal(memory, img.currentSrc || memory.src));
      polaroidGrid.appendChild(card);
    });
  }

  function openPhotoModal(memory, resolvedSrc) {
    modalImg.src = resolvedSrc;
    modalImg.alt = memory.caption;
    modalDate.textContent = memory.date;
    modalCaption.textContent = memory.caption;
    modalNote.textContent = memory.note;
    photoModal.hidden = false;
    modalCloseBtn.focus();
  }

  function closePhotoModal() {
    photoModal.hidden = true;
  }

  modalCloseBtn.addEventListener("click", closePhotoModal);
  photoModal.addEventListener("click", (event) => {
    if (event.target.dataset.closeModal === "true") {
      closePhotoModal();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !photoModal.hidden) {
      closePhotoModal();
    }
  });

  /* ------------------------------------------------------------------------
     4. Animated Handwritten Love Letter
  ------------------------------------------------------------------------ */
  function openEnvelope() {
    if (envelopeTrigger.classList.contains("is-opening")) return;
    envelopeTrigger.classList.add("is-opening");
    envelopeTrigger.setAttribute("aria-expanded", "true");

    window.setTimeout(() => {
      envelopeTrigger.classList.add("is-opened");
      letterPaper.classList.add("is-visible");
      letterPaper.setAttribute("aria-hidden", "false");
    }, prefersReducedMotion ? 50 : 620);
  }

  function closeEnvelope() {
    letterPaper.classList.remove("is-visible");
    letterPaper.setAttribute("aria-hidden", "true");
    envelopeTrigger.classList.remove("is-opened", "is-opening");
    envelopeTrigger.setAttribute("aria-expanded", "false");
    envelopeTrigger.focus();
  }

  envelopeTrigger.addEventListener("click", openEnvelope);
  closeLetterBtn.addEventListener("click", closeEnvelope);

  /* ------------------------------------------------------------------------
     5. My Promises To You (One-at-a-time Interactive Reveal)
  ------------------------------------------------------------------------ */
  function formatTwoDigits(num) {
    return String(num).padStart(2, "0");
  }

  function renderPromiseDots() {
    const total = config.promises.length;
    promiseDotsWrap.innerHTML = "";

    for (let i = 0; i < total; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "promise-dot";
      if (i <= maxUnlockedPromise) dot.classList.add("is-unlocked");
      if (i === currentPromiseIndex) dot.classList.add("is-active");
      dot.disabled = i > maxUnlockedPromise;
      dot.setAttribute("aria-label", `Promise ${i + 1}`);
      dot.addEventListener("click", () => goToPromise(i));
      promiseDotsWrap.appendChild(dot);
    }
  }

  function renderAllPromisesGrid() {
    allPromisesGrid.innerHTML = "";
    config.promises.forEach((text, index) => {
      const card = document.createElement("div");
      card.className = "mini-promise-card glass-card";
      card.innerHTML = `
        <span class="mini-promise-num">PROMISE ${formatTwoDigits(index + 1)}</span>
        <p class="mini-promise-copy"></p>
      `;
      card.querySelector(".mini-promise-copy").textContent = text;
      allPromisesGrid.appendChild(card);
    });
  }

  function goToPromise(targetIndex) {
    const total = config.promises.length;
    if (targetIndex < 0 || targetIndex >= total) return;

    currentPromiseIndex = targetIndex;
    if (currentPromiseIndex > maxUnlockedPromise) {
      maxUnlockedPromise = currentPromiseIndex;
    }

    promiseActiveCard.classList.add("is-switching");
    window.setTimeout(() => {
      promiseCounter.textContent = `Promise ${formatTwoDigits(currentPromiseIndex + 1)} of ${formatTwoDigits(total)}`;
      promiseBadge.textContent = formatTwoDigits(currentPromiseIndex + 1);
      promiseText.textContent = config.promises[currentPromiseIndex];

      promisePrevBtn.disabled = currentPromiseIndex === 0;

      if (currentPromiseIndex === total - 1) {
        promiseNextBtn.querySelector(".btn-text").textContent = "All Promises Held ❤️";
        promiseNextBtn.disabled = true;
        allPromisesToggleWrap.hidden = false;
      } else {
        promiseNextBtn.querySelector(".btn-text").textContent = "Reveal Next Promise ✨";
        promiseNextBtn.disabled = false;
      }

      renderPromiseDots();
      promiseActiveCard.classList.remove("is-switching");
    }, prefersReducedMotion ? 0 : 180);
  }

  promisePrevBtn.addEventListener("click", () => goToPromise(currentPromiseIndex - 1));
  promiseNextBtn.addEventListener("click", () => goToPromise(currentPromiseIndex + 1));

  toggleAllPromisesBtn.addEventListener("click", () => {
    const willShow = allPromisesGrid.hidden;
    if (willShow && allPromisesGrid.children.length === 0) {
      renderAllPromisesGrid();
    }
    allPromisesGrid.hidden = !willShow;
    toggleAllPromisesBtn.textContent = willShow
      ? "Hide promise overview"
      : "View all 6 promises together";
  });

  /* ------------------------------------------------------------------------
     6. Final Proposal Typewriter & Heartfelt Responses
  ------------------------------------------------------------------------ */
  function startTypewriter() {
    if (typewriterStarted) return;
    typewriterStarted = true;

    const fullText = config.proposalQuestion;
    if (prefersReducedMotion) {
      typewriterTextEl.textContent = fullText;
      typewriterCursorEl.classList.add("is-done");
      return;
    }

    typewriterTextEl.textContent = "";
    let charIndex = 0;

    function tick() {
      if (charIndex <= fullText.length) {
        typewriterTextEl.textContent = fullText.slice(0, charIndex);
        charIndex += 1;
        const pause = fullText[charIndex - 1] === "." ? 210 : 62;
        typewriterTimer = window.setTimeout(tick, pause);
      } else {
        typewriterCursorEl.classList.add("is-done");
      }
    }

    tick();
  }

  function showYesResponse() {
    window.MidnightCanvas.triggerCelebrationBurst();
    proposalActions.hidden = true;
    proposalResponse.hidden = false;

    proposalResponseInner.innerHTML = `
      <h3 class="response-heading">YOU JUST MADE MY WORLD A LITTLE MORE BEAUTIFUL! ❤️</h3>
      <p class="response-copy">I don't know what tomorrow holds, but I would love to discover it with you.</p>
      <p class="response-copy">Here's to us, our memories and hopefully... our forever. 🫂</p>
    `;
  }

  function showThinkResponse() {
    proposalActions.hidden = true;
    proposalResponse.hidden = false;

    proposalResponseInner.innerHTML = `
      <p class="response-copy">
        Take your time, Madam Ji. Some answers deserve to come from the heart. Your feelings matter to me, always. ❤️
      </p>
    `;
  }

  function resetProposalState() {
    proposalResponse.hidden = true;
    proposalActions.hidden = false;
    window.MidnightCanvas.setPetalDensity("high");
  }

  btnYes.addEventListener("click", showYesResponse);
  btnThink.addEventListener("click", showThinkResponse);
  proposalResetBtn.addEventListener("click", resetProposalState);

  /* ------------------------------------------------------------------------
     7. Section Observer (Chapter Dots, Petals Mood & Typewriter Trigger)
  ------------------------------------------------------------------------ */
  function initObservers() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;

          chapterDots.forEach((dot) => {
            dot.classList.toggle("is-active", dot.dataset.section === id);
          });

          if (id === "forever" || id === "proposal") {
            window.MidnightCanvas.setPetalDensity("high");
          } else {
            window.MidnightCanvas.setPetalDensity("gentle");
          }

          if (id === "proposal") {
            startTypewriter();
          }
        });
      },
      { threshold: 0.42 }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  /* ------------------------------------------------------------------------
     8. Initialize Everything Cleanly
  ------------------------------------------------------------------------ */
  function init() {
    window.MidnightCanvas.init();
    renderMemories();
    renderPromiseDots();
    initObservers();
    tryAutoStartMusic();

    // Ensure keyboard accessibility if page reloads at an anchor
    if (window.location.hash && window.location.hash !== "#opening") {
      body.classList.remove("is-locked");
      document.querySelectorAll(".reveal-section").forEach((sec) => sec.classList.add("is-visible"));
    }

    window.addEventListener("beforeunload", () => {
      if (typewriterTimer) clearTimeout(typewriterTimer);
    });
  }

  init();
})();
