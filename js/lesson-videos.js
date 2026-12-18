(function () {
  function prefix() {
    const path = String(location.pathname || "");
    return path.includes("/cours/") || /\/cours\/?$/.test(path) ? "../" : "";
  }

  function asset(rel) {
    return prefix() + rel;
  }

  function lang() {
    return window.GocodEI18n?.lang?.() === "en" ? "en" : "fr";
  }

  window.GOCODE_VIDEOS = {
    welcome() {
      return asset(lang() === "en"
        ? "assets/videos/gocode-intro-en.mp4"
        : "assets/videos/gocode-intro-fr.mp4");
    },
    lessonIntro() {
      return asset(lang() === "en"
        ? "assets/videos/gocode-lesson-intro-en.mp4"
        : "assets/videos/gocode-lesson-intro-fr.mp4");
    },
    mascot() {
      return asset("assets/mascot/gocode-mascot.jpg");
    },
    captions() {
      return lang() === "en"
        ? {
          welcomeTitle: "Welcome to GocodE",
          welcomeBody: "Hi! I’m your GocodE bear. Let’s learn by building — lesson, practice, quiz, then badge.",
          lessonTitle: "Start this module",
          lessonBody: "Read the goal, try the example, then do the exercise. I’m here if you get stuck."
        }
        : {
          welcomeTitle: "Bienvenue sur GocodE",
          welcomeBody: "Salut ! Je suis l’ourson GocodE. On apprend en faisant : leçon, pratique, QCM, puis badge.",
          lessonTitle: "Démarrer ce module",
          lessonBody: "Lis l’objectif, teste l’exemple, puis fais l’exercice. Je reste avec toi si tu bloques."
        };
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
