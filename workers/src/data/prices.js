/** Tarifs formation hors frais d'inscription. Taux fixe : 1 EUR = 655,957 FCFA. */
export const EUR_RATE = 655.957;

export const COURSE_TITLES = {
  "bur-1": "Bureautique débutant",
  "bur-2": "Bureautique intermédiaire",
  "bur-3": "Bureautique expert",
  "auto-1": "Automatisme débutant",
  "auto-2": "Automatisme intermédiaire",
  "auto-3": "Informatique industrielle expert",
  ux: "UX / UI Design avec Figma",
  "html-1": "HTML & CSS débutant",
  "html-2": "HTML & CSS intermédiaire",
  "html-3": "HTML & CSS expert",
  "js-1": "JavaScript débutant",
  "js-2": "JavaScript intermédiaire",
  "js-3": "JavaScript expert",
  "dj-1": "Django débutant",
  "dj-2": "Django intermédiaire",
  "dj-3": "Django expert",
  "py-1": "Python débutant",
  "py-2": "Python intermédiaire",
  "py-3": "Python niveau 3",
  "data-1": "Données débutant",
  "data-2": "Données intermédiaire",
  "data-3": "Big Data expert",
  "algo-1": "Bases de la programmation",
  "algo-2": "Algorithmique intermédiaire",
  "algo-3": "Algorithmique expert"
};

export const COURSE_PRICES = {
  "bur-1": { comptant: 45000, monthly: 18000 },
  "bur-2": { comptant: 65000, monthly: 18000 },
  "bur-3": { comptant: 68000, monthly: 25000 },
  "auto-1": { comptant: 110000, monthly: 30000 },
  "auto-2": { comptant: 145000, monthly: 38000 },
  "auto-3": { comptant: 175000, monthly: 45000 },
  ux: { comptant: 120000, monthly: 42000 },
  "html-1": { comptant: 85000, monthly: 30000 },
  "html-2": { comptant: 105000, monthly: 38000 },
  "html-3": { comptant: 140000, monthly: 45000 },
  "js-1": { comptant: 90000, monthly: 30000 },
  "js-2": { comptant: 145000, monthly: 38000 },
  "js-3": { comptant: 175000, monthly: 45000 },
  "dj-1": { comptant: 95000, monthly: 30000 },
  "dj-2": { comptant: 150000, monthly: 38000 },
  "dj-3": { comptant: 180000, monthly: 45000 },
  "py-1": { comptant: 110000, monthly: 30000 },
  "py-2": { comptant: 145000, monthly: 38000 },
  "py-3": { comptant: 340000, monthly: 45000 },
  "data-1": { comptant: 120000, monthly: 30000 },
  "data-2": { comptant: 155000, monthly: 40000 },
  "data-3": { comptant: 185000, monthly: 48000 },
  "algo-1": { comptant: 85000, monthly: 30000 },
  "algo-2": { comptant: 120000, monthly: 35000 },
  "algo-3": { comptant: 155000, monthly: 42000 }
};

export function formatDual(fcfa) {
  const amount = Number(fcfa) || 0;
  const eur = amount / EUR_RATE;
  const fcfaText = String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
  const eurText = eur.toFixed(2).replace(".", ",") + " EUR";
  return fcfaText + " / " + eurText;
}
