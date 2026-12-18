(function () {
  function prefix() {
    const path = String(location.pathname || "");
    return path.includes("/cours/") || /\/cours\/?$/.test(path) ? "../" : "";
  }

  function asset(rel) {
    return prefix() + rel;
  }

  function voiceLang() {
    return window.GocodEVoice?.voiceLang?.() || "fr";
  }

  const CAPTIONS = {
    fr: {
      welcomeTitle: "Bienvenue sur GocodE",
      welcomeBody: "Salut ! Je suis l’ourson GocodE. On apprend en faisant : leçon, pratique, QCM, puis badge.",
      lessonTitle: "Démarrer ce module",
      lessonBody: "Lis l’objectif, teste l’exemple, puis fais l’exercice. Je reste avec toi si tu bloques."
    },
    en: {
      welcomeTitle: "Welcome to GocodE",
      welcomeBody: "Hi! I’m your GocodE bear. Let’s learn by building — lesson, practice, quiz, then badge.",
      lessonTitle: "Start this module",
      lessonBody: "Read the goal, try the example, then do the exercise. I’m here if you get stuck."
    }
  };

  window.GOCODE_VIDEOS = {
    // Visual clips stay French-default; spoken language is controlled by GocodEVoice
    welcome() {
      return asset("assets/videos/gocode-intro-fr.mp4");
    },
    lessonIntro() {
      return asset("assets/videos/gocode-lesson-intro-fr.mp4");
    },
    mascot() {
      return asset("assets/mascot/gocode-mascot.jpg");
    },
    captionsFor(lang) {
      return CAPTIONS[lang === "en" ? "en" : "fr"];
    },
    captions() {
      return this.captionsFor(voiceLang());
    },
    forLesson(course, moduleId, lessonId) {
      const modules = course?.modules || [];
      if (!modules.length) return "";
      const first = modules[0];
      if (first.id === moduleId && first.lessons?.[0]?.id === lessonId) {
        return this.lessonIntro();
      }
      return "";
    }
  };
})();
