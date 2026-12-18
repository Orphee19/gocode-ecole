(function () {
  function prefix() {
    const path = String(location.pathname || "");
    return path.includes("/cours/") || /\/cours\/?$/.test(path) ? "../" : "";
  }

  function asset(rel) {
    return prefix() + rel;
  }

  window.GOCODE_VIDEOS = {
    welcome() {
      return asset("assets/videos/gocode-intro.mp4");
    },
    lessonIntro() {
      return asset("assets/videos/gocode-lesson-intro.mp4");
    },
    mascot() {
      return asset("assets/mascot/gocode-mascot.jpg");
    },
    /** Première leçon du premier module : vidéo mascotte d'intro. */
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
