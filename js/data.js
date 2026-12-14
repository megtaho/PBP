/*
  Paris Black Pride — contenu de l'agenda et de la page Artistes.
  C'est le SEUL fichier à modifier pour ajouter un événement ou un·e artiste.

  ÉVÉNEMENT
    date      : "AAAA-MM-JJ"            (obligatoire)
    fin       : "AAAA-MM-JJ"            (optionnel, événement sur plusieurs jours)
    debut     : "19:00"                 (optionnel, heure de début)
    heureFin  : "23:00"                 (optionnel)
    cat       : marche | culture | savoirs | sante | atelier | fete
    titre     : { fr: "…", en: "…" }
    lieu      : "Nom du lieu, Paris"  ou  { fr: "…", en: "…" }
    texte     : { fr: "…", en: "…" }
    lien      : "https://…"             (optionnel : infos, billetterie, inscription)
    prix      : { fr: "Gratuit", en: "Free" }   (optionnel — indiquer le prix réel, frais compris)
    galerie   : "index.html#…"          (optionnel, événement passé : lien « Retour en images »)
    exemple   : true                    (affiche le badge « Exemple » ; À SUPPRIMER pour un vrai événement)

  ARTISTE
    nom, handle ("@compte"), posts ["lien de publication Instagram", …] (optionnel), cat (scene | visuel | talk | atelier | createur), role {fr,en}, bio {fr,en},
    photo : "images/artistes/nom.jpg" + alt { fr, en } (optionnel), video : "images/artistes/nom.mp4" (boucle muette, optionnel), instagram : "https://…" (optionnel), exemple : true

  Les événements passés passent automatiquement dans « Archives ».
  Ne publier la photo d'une personne qu'avec son accord écrit (droit à l'image).
*/
window.PBP = {
  events: [
    {
      date: "2026-09-09", fin: "2026-09-13", cat: "marche",
      titre: { fr: "Global Black Pride Paris 2026", en: "Global Black Pride Paris 2026" },
      lieu: "Paris",
      texte: {
        fr: "Première édition européenne de Global Black Pride, avec une grande marche le 12 septembre.",
        en: "The first European edition of Global Black Pride, with a major march on 12 September."
      }
    },
    {
      date: "2026-12-02", cat: "savoirs",
      titre: { fr: "Soirée débat : repenser les imaginaires queer", en: "Debate evening: rethinking queer imaginaries" },
      lieu: "Paris",
      texte: {
        fr: "Une soirée de parole et d'écoute pour interroger nos représentations et inventer d'autres récits queer.",
        en: "An evening of speaking and listening to question how we are represented and imagine other queer stories."
      },
      galerie: "agenda.html#debat-imaginaires-queer"
    },
    {
      date: "2027-09-15", fin: "2027-09-19", cat: "marche",
      titre: { fr: "Paris Black Pride 2027", en: "Paris Black Pride 2027" },
      lieu: "Paris",
      texte: {
        fr: "Cinq journées de rencontres et de mobilisations avec militant·es, artistes, chercheur·euses et organisations du monde entier.",
        en: "Five days of meetings and mobilisation with activists, artists, researchers and organisations from around the world."
      }
    },
    {
      date: "2027-01-23", debut: "18:30", heureFin: "21:00", cat: "savoirs",
      titre: { fr: "Rencontre : savoirs situés et vécus", en: "Talk: situated and lived knowledge" },
      lieu: { fr: "Lieu à confirmer, Paris", en: "Venue to be confirmed, Paris" },
      texte: {
        fr: "Une table ronde entre militant·es, chercheur·ses et artistes sur les savoirs issus de l'expérience.",
        en: "A round table with activists, researchers and artists on knowledge born from lived experience."
      },
      prix: { fr: "Entrée libre", en: "Free entry" },
      exemple: true
    },
    {
      date: "2027-02-13", debut: "14:00", heureFin: "17:00", cat: "atelier",
      titre: { fr: "Atelier d'écriture : nos récits", en: "Writing workshop: our stories" },
      lieu: { fr: "Lieu à confirmer, Paris", en: "Venue to be confirmed, Paris" },
      texte: {
        fr: "Écrire et transmettre nos histoires, en petit groupe et en non-mixité choisie.",
        en: "Writing and sharing our stories, in a small, community-only group."
      },
      prix: { fr: "Gratuit, sur inscription", en: "Free, registration required" },
      exemple: true
    },
    {
      date: "2027-03-20", debut: "21:00", heureFin: "03:00", cat: "fete",
      titre: { fr: "Black Joy — la soirée", en: "Black Joy — the party" },
      lieu: { fr: "Lieu à confirmer, Paris", en: "Venue to be confirmed, Paris" },
      texte: {
        fr: "DJ sets, performances et ballroom : la joie comme force politique.",
        en: "DJ sets, performances and ballroom: joy as a political force."
      },
      exemple: true
    },
    {
      date: "2027-06-19", cat: "marche",
      titre: { fr: "Marche Paris Black Pride 2027", en: "Paris Black Pride March 2027" },
      lieu: { fr: "Paris — parcours à venir", en: "Paris — route to be announced" },
      texte: {
        fr: "Faire de l'espace public un lieu de mémoire, de revendication, de rencontre et de célébration.",
        en: "Making public space a place of memory, protest, encounter and celebration."
      },
      exemple: true
    }
  ],

  artists: [
    // Noms, disciplines (cat) et présentations à compléter avec les artistes.
    // Photos reprises de leurs publications Instagram, avec leur accord. "posts" = lien vers la publication.
    { nom: "Les Gawas", handle: "@les.gawas", photo: "images/artistes/les-gawas.jpg", alt: { fr: "Deux personnes visage contre visage devant le Christ Rédempteur de Rio", en: "Two people face to face in front of Christ the Redeemer in Rio" }, instagram: "https://www.instagram.com/les.gawas/", posts: ["https://www.instagram.com/p/DRz_i90DEyO/"] },
    { nom: "Mariana Benenge", handle: "@mariana_benenge", photo: "images/artistes/mariana-benenge.jpg", video: "images/artistes/mariana-benenge.mp4", alt: { fr: "Mariana Benenge dansant sur scène lors d'une battle de waacking", en: "Mariana Benenge dancing on stage at a waacking battle" }, instagram: "https://www.instagram.com/mariana_benenge/", posts: ["https://www.instagram.com/reel/DgC_ZvPNi_R/"] },
    { nom: "Vinii Revlon", handle: "@viniirevlon", photo: "images/artistes/vinii-revlon.jpg", video: "images/artistes/vinii-revlon.mp4", alt: { fr: "Vinii Revlon sur des gradins, lunettes de soleil", en: "Vinii Revlon sitting on bleachers, wearing sunglasses" }, instagram: "https://www.instagram.com/viniirevlon/", posts: ["https://www.instagram.com/reel/DNlZrp9MPeJ/"] },
    { nom: "Stencia", handle: "@stencia__", photo: "images/artistes/stencia.jpg", video: "images/artistes/stencia.mp4", alt: { fr: "Portrait en gros plan de Stencia, la tête posée au sol", en: "Close-up portrait of Stencia, head resting on the floor" }, instagram: "https://www.instagram.com/stencia__/", posts: ["https://www.instagram.com/p/CuRdH5RLF3c/"] }
  ]
};
