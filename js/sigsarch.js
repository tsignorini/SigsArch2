// SigsArch — script condiviso da tutte le pagine.
// Ogni blocco parte solo se nella pagina c'e' l'elemento che gli serve.
(() => {
  const CONTACT_EMAIL = "tommaso.signorini23@gmail.com";
  const LANG = document.documentElement.lang === "en" ? "en" : "it";

  // Testi mostrati dallo script, nelle due lingue
  const TEXT = {
    it: {
      formInvalid: "Compila nome, email e messaggio per continuare.",
      formSubject: "Messaggio da SigsArch",
      formOpening: (email) => `Si sta aprendo il tuo programma di posta con il messaggio già compilato. Se non si apre, scrivimi direttamente a ${email}.`,
      progress: (done, total) => `${done} di ${total} lezioni lette`,
      start: "Inizia dalla prima lezione",
      resume: (n) => `Riprendi: lezione ${n}`,
      goTo: "Vai alle lezioni",
      markRead: "Segna come letta",
      isRead: "Letta"
    },
    en: {
      formInvalid: "Please fill in your name, email and message to continue.",
      formSubject: "Message from SigsArch",
      formOpening: (email) => `Your email app is opening with the message already filled in. If it doesn’t open, write to me directly at ${email}.`,
      progress: (done, total) => `${done} of ${total} lessons read`,
      start: "Start with lesson 1",
      resume: (n) => `Continue: lesson ${n}`,
      goTo: "Go to lessons",
      markRead: "Mark as read",
      isRead: "Read"
    }
  }[LANG];


  // ===== SELETTORE LINGUA (tutte le pagine) =====
  const langSwitcher = document.getElementById("langSwitcher");

  if (langSwitcher) {
    const langButton = document.getElementById("langButton");
    const langMenu = document.getElementById("langMenu");

    const setLangMenu = (open) => {
      langMenu.hidden = !open;
      langButton.setAttribute("aria-expanded", String(open));
    };

    langButton.addEventListener("click", () => setLangMenu(langMenu.hidden));

    document.addEventListener("click", (e) => {
      if (!langMenu.hidden && !langSwitcher.contains(e.target)) setLangMenu(false);
    });

    langSwitcher.addEventListener("focusout", (e) => {
      if (!langSwitcher.contains(e.relatedTarget)) setLangMenu(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !langMenu.hidden) {
        setLangMenu(false);
        langButton.focus();
      }
    });

    langMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setLangMenu(false));
    });
  }


  // ===== HOME: SCELTA DELL'AREA NELL'HERO =====
  const topicButtons = [...document.querySelectorAll(".topic-button")];

  if (topicButtons.length) {
    const topics = {
      it: [
        { label: "SigsArch · Matematica", glyph: "∫", title: "Il linguaggio della matematica.",
          text: "Un viaggio attraverso idee, strutture e strumenti matematici per comprendere la complessità del mondo." },
        { label: "SigsArch · Fisica", glyph: "Ψ", title: "Capire la natura della realtà.",
          text: "Dalla meccanica statistica ai fenomeni emergenti: esplorare la fisica significa comprendere le leggi fondamentali della natura." },
        { label: "SigsArch · Archivio", glyph: "∞", title: "Idee che vale la pena esplorare.",
          text: "Appunti, lezioni e approfondimenti per chi vuole coltivare la curiosità scientifica e approfondire nuove idee." }
      ],
      en: [
        { label: "SigsArch · Mathematics", glyph: "∫", title: "Explore the language of mathematics.",
          text: "A journey through mathematical ideas, structures and tools to understand the complexity of the world." },
        { label: "SigsArch · Physics", glyph: "Ψ", title: "Understand the nature of reality.",
          text: "From statistical mechanics to emergent phenomena: exploring physics means understanding the fundamental laws of nature." },
        { label: "SigsArch · Archive", glyph: "∞", title: "Ideas worth exploring.",
          text: "Notes, lessons and in-depth articles for anyone who wants to nurture their scientific curiosity and explore new ideas." }
      ]
    }[LANG];

    const heroLabel = document.getElementById("heroLabel");
    const heroTitle = document.getElementById("heroTitle");
    const heroText = document.getElementById("heroText");
    const heroGlyph = document.getElementById("heroGlyph");

    topicButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const topic = topics[Number(button.dataset.topic)];
        topicButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
        heroLabel.textContent = topic.label;
        heroTitle.textContent = topic.title;
        heroText.textContent = topic.text;
        heroGlyph.textContent = topic.glyph;
      });
    });
  }


  // ===== HOME: FORM DI CONTATTO =====
  // Senza un servizio di invio, apre il programma di posta con il messaggio compilato.
  const contactForm = document.getElementById("contactForm");

  if (contactForm) {
    const formMessage = document.getElementById("formMessage");

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!contactForm.checkValidity()) {
        formMessage.textContent = TEXT.formInvalid;
        contactForm.reportValidity();
        return;
      }

      const data = new FormData(contactForm);
      const subject = data.get("subject").trim() || TEXT.formSubject;
      const body = `${data.get("message").trim()}\n\n${data.get("name").trim()} (${data.get("email").trim()})`;

      window.location.href =
        `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      formMessage.textContent = TEXT.formOpening(CONTACT_EMAIL);
    });
  }


  // ===== PAGINA DEL CORSO: FILTRO PER PARTI =====
  const partButtons = [...document.querySelectorAll(".part-button")];

  if (partButtons.length) {
    const parts = [...document.querySelectorAll(".part")];

    partButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const chosen = button.dataset.part; // "all" oppure "1", "2", ...
        partButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
        parts.forEach((part) => {
          part.hidden = chosen !== "all" && part.dataset.part !== chosen;
        });
      });
    });
  }


  // ===== PAGINA DEL CORSO: LEZIONI LETTE E "RIPRENDI" =====
  // Salvato solo nel browser di chi legge (localStorage), nessun account necessario.
  const courseRoot = document.querySelector("[data-course]");

  if (courseRoot) {
    const storageKey = `sigsarch:${courseRoot.dataset.course}:letti`;
    const lessons = [...document.querySelectorAll(".lesson")];
    const checks = [...document.querySelectorAll(".lesson-check input")];
    const progressText = document.getElementById("progressText");
    const progressFill = document.getElementById("progressFill");
    const resumeLink = document.getElementById("resumeLink");
    const resumeText = document.getElementById("resumeText");

    let read = new Set();
    let canSave = true;

    try {
      read = new Set(JSON.parse(localStorage.getItem(storageKey) || "[]"));
    } catch (error) {
      canSave = false; // storage non disponibile: la pagina funziona lo stesso
    }

    const save = () => {
      if (!canSave) return;
      try {
        localStorage.setItem(storageKey, JSON.stringify([...read]));
      } catch (error) {
        canSave = false;
      }
    };

    const render = () => {
      const total = lessons.length;
      const done = lessons.filter((lesson) => read.has(lesson.dataset.lesson)).length;

      lessons.forEach((lesson) => {
        const isRead = read.has(lesson.dataset.lesson);
        lesson.classList.toggle("is-read", isRead);
        const badge = lesson.querySelector(".badge-done");
        if (badge) badge.hidden = !isRead;
      });

      checks.forEach((check) => {
        check.checked = read.has(check.dataset.lesson);
      });

      if (progressText) progressText.textContent = TEXT.progress(done, total);
      if (progressFill) progressFill.style.width = `${(done / total) * 100}%`;

      // "Riprendi" / "Continue": prima lezione pubblicata non ancora letta
      if (resumeLink) {
        const next = lessons.find(
          (lesson) => !lesson.classList.contains("is-soon") && !read.has(lesson.dataset.lesson)
        );
        const nextLink = next && next.querySelector("a.lesson-link");

        if (nextLink) {
          resumeLink.href = nextLink.getAttribute("href");
          resumeText.textContent = done === 0
            ? TEXT.start
            : TEXT.resume(Number(next.dataset.lesson));
        } else {
          resumeLink.href = "#lezioni";
          resumeText.textContent = TEXT.goTo;
        }
      }
    };

    checks.forEach((check) => {
      check.addEventListener("change", () => {
        if (check.checked) read.add(check.dataset.lesson);
        else read.delete(check.dataset.lesson);
        save();
        render();
      });
    });

    render();
  }

  // ===== PAGINA DI UNA LEZIONE: "SEGNA COME LETTA" =====
  // Usa lo stesso salvataggio della pagina del corso, cosi' l'avanzamento resta allineato.
  const readToggle = document.getElementById("readToggle");

  if (readToggle) {
    const key = `sigsarch:${readToggle.dataset.course}:letti`;
    const id = readToggle.dataset.lesson;
    const label = readToggle.querySelector("span");
    let read = new Set();

    try {
      read = new Set(JSON.parse(localStorage.getItem(key) || "[]"));
    } catch (error) {
      readToggle.hidden = true; // senza storage il pulsante non servirebbe
    }

    const render = () => {
      const isRead = read.has(id);
      readToggle.setAttribute("aria-pressed", String(isRead));
      label.textContent = isRead ? TEXT.isRead : TEXT.markRead;
    };

    readToggle.addEventListener("click", () => {
      if (read.has(id)) read.delete(id);
      else read.add(id);
      try {
        localStorage.setItem(key, JSON.stringify([...read]));
      } catch (error) {
        /* il cambiamento resta solo per questa visita */
      }
      render();
    });

    render();
  }
})();
