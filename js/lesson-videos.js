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
      welcomeBody: "Salut ! Je suis l’ourson GocodE. Ici, on apprend en faisant. D’abord la leçon, puis la pratique, ensuite le QCM, et enfin le badge.",
      welcomeLines: [
        "Salut ! Je suis l’ourson GocodE.",
        "Ici, on apprend en faisant.",
        "D’abord la leçon, puis la pratique, ensuite le QCM, et enfin le badge."
      ],
      lessonTitle: "Avant de commencer",
      lessonBody: "Lis l’objectif. Regarde l’exemple. Fais l’exercice pas à pas. Si tu bloques, note ta question pour l’école.",
      lessonLines: [
        "Lis l’objectif.",
        "Regarde l’exemple.",
        "Fais l’exercice pas à pas.",
        "Si tu bloques, note ta question pour l’école."
      ]
    },
    en: {
      welcomeTitle: "Welcome to GocodE",
      welcomeBody: "Hi! I’m your GocodE bear. Here we learn by doing. First the lesson, then practice, then the quiz, and finally the badge.",
      welcomeLines: [
        "Hi! I’m your GocodE bear.",
        "Here we learn by doing.",
        "First the lesson, then practice, then the quiz, and finally the badge."
      ],
      lessonTitle: "Before you start",
      lessonBody: "Read the goal. Study the example. Follow the guided steps. If you’re stuck, write your question for the school.",
      lessonLines: [
        "Read the goal.",
        "Study the example.",
        "Follow the guided steps.",
        "If you’re stuck, write your question for the school."
      ]
    }
  };

  window.GOCODE_VIDEOS = {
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
      // Every lesson gets the pedagogical intro player (same visual, lesson-specific text later)
      return this.lessonIntro();
    }
  };
})();
