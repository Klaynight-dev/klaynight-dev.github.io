export interface TimelineItem {
  title: string;
  subtitle: string;
  date: string;
  description: string;
  logo?: string;
  url?: string;
  urlLabel?: string;
  /** Projets du portfolio liés à cette étape : pilules cliquables qui ouvrent leur fiche. */
  projectIds?: string[];
}

export interface SkillCategory {
  name: string;
  /** Domaine de couleur (voir domains.ts) — associe la carte à sa teinte dans la palette. */
  domain: import('./domains').Domain;
  skills: { name: string; icon?: string; type: 'img' | 'lucide' }[];
}

export interface KeyCompetence {
  title: string;
  description?: string;
  domain: import('./domains').Domain;
  icon: string;
  links: { label: string; url?: string }[];
  /** Projets du portfolio qui illustrent cette compétence. */
  projectIds?: string[];
}

export interface Project {
  id: string;
  title: string;
  category: 'Web Development' | 'Web Design' | 'Applications' | 'IA';
  /** Catégories supplémentaires où le projet apparaît dans les filtres. */
  alsoIn?: Project['category'][];
  description: string;
  url: string;
  github?: string;
  /** Nom de fichier d'un visuel reel, chaine vide si le projet n'en a pas encore. */
  image: string;
  /** Alternative textuelle du visuel, obligatoire des que `image` est renseigne. */
  imageAlt?: string;
  tags: string[];
  featured?: boolean;
  /**
   * Format de tuile dans la galerie. Decoule du contenu a montrer :
   * `wide` pour les projets qui ont une interface large a lire,
   * `tall` pour les pieces graphiques au format portrait.
   */
  tile?: 'wide' | 'tall';
  /** Role tenu sur le projet, affiche en tete de l'etude de cas. */
  role?: string;
  period?: string;
  /** Chiffres tires de l'historique git du depot. */
  stats?: { label: string; value: string }[];
  /** Recit de l'etude de cas ; les paragraphes de `body` sont separes par une ligne vide. */
  sections?: { title: string; body: string; image?: string; imageAlt?: string; caption?: string; demo?: boolean | string }[];
  /** Demo jouable embarquee dans l'etude de cas (iframe) ; `views` ouvre l'interface sur une page donnee. */
  demo?: { src: string; views: { label: string; path: string }[] };
}

// ==========================================
// CENTRAL PORTFOLIO PERSONAL CONFIGURATION
// ==========================================
export const personalInfo = {
  name: "Elouan Passereau",
  nickname: "Klaynight",
  roles: ["Dev Web", "Dev App"],
  boardSubtitle: "Tableau Blanc de Dev",
  birthDate: "2006-06-30",
  email: "elouanpassereau@gmail.com",
  phone: "+33 7 69 36 67 22",
  location: "Bretagne, France",
  // Passer à true pour réafficher le bandeau d'alternance dans la barre latérale.
  alternanceVisible: false,
  alternance: {
    title: "Alternance recherchée !",
    description: "Disponible pour un BUT Informatique en alternance dans le développement d'applications web ou mobiles."
  },
  socials: {
    github: "https://github.com/Klaynight-dev",
    linkedin: "https://www.linkedin.com/in/elouanpass/"
  }
};

export const biography = [
  "Chez ==Labocéa==, j'ai remis en état plus de 60 % du code déprécié de MyData : le site est devenu ==10 à 24 fois plus rapide==. Je suis aussi ==cofondateur de Kotbo==, un bot Discord et son tableau de bord (58 modules), et ==cofondateur et responsable numérique d'Humanitour==.",
  "Autodidacte depuis 2018 (HTML, CSS, JS), j'ai rejoint le ==BUT Informatique== de l'IUT de Lannion en 2024 pour consolider mes bases et construire des ==applications web et mobiles== complètes. Mon domaine ==klaynight.fr== me sert à déployer et tester mes projets."
];

export const services: {
  title: string;
  description: string;
  domain: import('./domains').Domain;
  /** Capture d'un vrai projet, chemin relatif dans assets/images. */
  visual: string;
  visualAlt: string;
  /** Projets qui illustrent ce savoir-faire, par id. */
  projectIds: string[];
}[] = [
  {
    title: "Développement Web",
    description: "Des applications web ==complètes==, de l'interface en ==Svelte== au back en ==Bun et PostgreSQL==, conteneurisées et déployées sur mes propres serveurs.",
    domain: "webdev",
    visual: "projects/tafac/tafac-notes.webp",
    visualAlt: "Page Mes notes de Tafac : moyenne générale, UE validées et dernières notes.",
    projectIds: ["kotbo-fr", "kotbo-ui", "humanitour", "openforms", "tafac", "aegisai", "mydata"]
  },
  {
    title: "Design Web",
    description: "Maquettes interactives, systèmes de composants et iconographie sur Figma, pensés pour être ==intégrés tels quels==.",
    domain: "design",
    visual: "projects/design/papicons-sheet.svg",
    visualAlt: "Planche d'icônes Papicons dessinées sur grille 24 px.",
    projectIds: ["kotbo-fr", "kotbo-ui", "aegisai", "papicon-design", "sae-cobrec-design", "affiches-design"]
  },
  {
    title: "Développement App",
    description: "Logiciels de bureau et outils de gestion avec interface graphique, en ==Python (PyQt5)== ou C.",
    domain: "apps",
    visual: "projects/jobi/jobi-gestion-livres.webp",
    visualAlt: "Interface de Jobi affichant la table de gestion des livres avec recherche et filtres.",
    projectIds: ["jobi"]
  }
];

export const testimonials = [
  {
    name: "Paco PICARD",
    role: "Collaborateur",
    context: "Plinkk",
    projectId: "plinkk-fr",
    avatar: "testimonials/avatar1.jpeg",
    isLogo: false,
    text: "J'ai embauché Elouan pour travailler avec moi sur mon agrégateur de liens, et j'ai pu constater son sens de l'humanisme ainsi que son esprit d'équipe. Si vous choisissez de lui confier des tâches, vous pouvez être certain que le travail sera effectué avec soin et, surtout, de manière excellente."
  },
  {
    name: "Cédric RIOU",
    role: "Ingénieur en développement LABOCEA",
    context: "LABOCEA · MyData",
    projectId: "mydata",
    avatar: "testimonials/labocea.svg",
    isLogo: true,
    text: "Elouan apporte de la fraîcheur dans nos pratiques et de l'efficacité. Il est bénéfique pour le projet MyData et plus généralement LABOCEA."
  },
  {
    name: "Fabien RAULIC",
    role: "Chef de Projet MyData · LABOCEA",
    context: "LABOCEA · MyData",
    projectId: "mydata",
    avatar: "testimonials/fabien-raulic.jpg",
    isLogo: false,
    text: "Travaillant étroitement avec Elouan sur les aspects design et parcours utilisateurs. Les compétences d'Elouan lui ont permis d'acquérir une bonne connaissance du contexte fonctionnel de My Data. Son implication a apporté un plus non négligeable au projet, à la structure et aux utilisateurs."
  }
];

export const education: TimelineItem[] = [
  {
    title: "Institut Universitaire de Technologie",
    subtitle: "BUT Informatique (Parcours A : Dével. Web/Mobile)",
    date: "2024 - Aujourd'hui",
    projectIds: ["tafac", "sae-cobrec", "sae-cobrec-design", "jo-surf"],
    description: "Bachelor Universitaire de Technologie en Informatique, axé sur l'apprentissage pratique du ==développement web et mobile==, des structures de données, et de l'architecture logicielle."
  },
  {
    title: "Lycée Général",
    subtitle: "Baccalauréat Spécialité NSI & SES",
    date: "2021 - 2024",
    projectIds: ["jobi", "hubgames"],
    description: "Baccalauréat général obtenu ==avec mention==. Options choisies : Numérique et Sciences de l'Informatique (NSI) et Sciences Économiques et Sociales (SES)."
  }
];

export const experiences: TimelineItem[] = [
  {
    title: "Ingénieur Full Stack",
    subtitle: "Labocéa · Stage puis CDD · Ploufragan",
    logo: "companies/labocea.svg",
    date: "Avr. 2026 - Août 2026",
    projectIds: ["mydata"],
    description: "Développement de MyData en ingénierie de production : remise en état de ==plus de 60 % du code déprécié==, site ==10 à 24 fois plus rapide== et base de code allégée ==de 4 Mo à 1,3 Mo==. ==Refonte complète adaptative au mobile==, création d'un ==composant de tableau sur mesure== (groupement, recherche, filtrage, clic droit), optimisation de l'application mobile, intégration de nouvelles technologies et mise en place de tests automatisés. Stage ==prolongé en CDD== à l'issue de la mission."
  },
  {
    title: "Livreur",
    subtitle: "Fidéli Express",
    logo: "companies/fideli-express.svg",
    date: "Juin 2025 - Août 2025",
    description: "Mission saisonnière de ==trois mois== en livraison de colis."
  },
  {
    title: "Responsable de labyrinthe",
    subtitle: "La ferme de Sous la Ville · CDD · Lantic",
    logo: "companies/ferme-sous-la-ville.webp",
    date: "Juin 2024 - Août 2024",
    description: "Entretien du site, vente des entrées, animation et gestion des ventes annexes. Création d'==animations ludiques== pour les visiteurs, gestion des stocks et entretien des espaces de jeu ainsi que de l'escape game."
  },
  {
    title: "kotbo.fr",
    subtitle: "Co-fondateur & Développeur · Bot Discord",
    logo: "companies/kotbo.svg",
    date: "Mars 2026 - Aujourd'hui",
    projectIds: ["kotbo-fr", "kotbo-ui", "aegisai"],
    description: "Bot de gestion de communauté Discord et son tableau de bord : ==58 modules== (modération, économie, staff, statistiques). Né pour le serveur des Nerds, rejoint par Nathan puis Victor, passé en ==freemium== en novembre 2026.",
    url: "https://kotbo.fr",
    urlLabel: "Visiter kotbo.fr"
  },
  {
    title: "plinkk.fr",
    subtitle: "Créateur & Développeur Principal",
    date: "2025 - Aujourd'hui",
    projectIds: ["plinkk-fr", "plinkk-os"],
    description: "Conception, développement et maintenance d'un service d'agrégation de liens thémable ==en temps réel==, déployé avec Bun, Svelte et TypeScript.",
    url: "https://github.com/Klaynight-dev/links_website_template",
    urlLabel: "Repository GitHub"
  },
  {
    title: "Chef de Projet HubGames",
    subtitle: "Gestion de projet & Développement",
    logo: "companies/hubgames.png",
    date: "2020 - Aujourd'hui",
    projectIds: ["hubgames"],
    description: "Regroupement et développement d'une suite de jeux web et d'applications utilitaires ==en équipe==.",
    url: "https://hubgames.klaynight.fr",
    urlLabel: "Visiter HubGames"
  },
  {
    title: "Jobi - Gestion",
    subtitle: "Développeur Application (En pause)",
    date: "2021 - 2024",
    projectIds: ["jobi"],
    description: "Développement d'un logiciel desktop en ==Python et PyQt5== de gestion de bibliothèque : catalogue des ouvrages, utilisateurs, suivi des emprunts et retours.",
    url: "https://github.com/Klaynight-dev/stock_gestion_library",
    urlLabel: "Code Source Jobi"
  }
];

export const skillCategories: SkillCategory[] = [
  {
    name: "Frameworks & Langages Web",
    domain: "webdev",
    skills: [
      { name: "Svelte / SvelteKit", icon: "tech/si/svelte.svg", type: "img" },
      { name: "TypeScript", icon: "tech/si/typescript.svg", type: "img" },
      { name: "Angular", icon: "tech/si/angular.svg", type: "img" },
      { name: "Next.js", icon: "tech/si/nextdotjs.svg", type: "img" },
      { name: "HTML5", icon: "tech/si/html5.svg", type: "img" },
      { name: "CSS3", icon: "tech/si/css.svg", type: "img" },
      { name: "JavaScript", icon: "tech/si/javascript.svg", type: "img" },
      { name: "TailwindCSS", icon: "tech/si/tailwindcss.svg", type: "img" },
      { name: "Bootstrap", icon: "tech/si/bootstrap.svg", type: "img" }
    ]
  },
  {
    name: "Backend & Bases de Données",
    domain: "backend",
    skills: [
      { name: "Bun", icon: "tech/si/bun.svg", type: "img" },
      { name: "Prisma ORM", icon: "tech/si/prisma.svg", type: "img" },
      { name: "Drizzle ORM", icon: "tech/si/drizzle.svg", type: "img" },
      { name: "Node.js", icon: "tech/si/nodedotjs.svg", type: "img" },
      { name: "PostgreSQL", icon: "tech/si/postgresql.svg", type: "img" },
      { name: "MySQL", icon: "tech/si/mysql.svg", type: "img" },
      { name: "SQL", icon: "tech/sql.png", type: "img" },
      { name: "PHP", icon: "tech/si/php.svg", type: "img" },
      { name: "PHPMyAdmin", icon: "tech/si/phpmyadmin.svg", type: "img" }
    ]
  },
  {
    name: "Cloud, DevOps & Réseaux",
    domain: "cloud",
    skills: [
      { name: "Cloudflare", icon: "tech/si/cloudflare.svg", type: "img" },
      { name: "Docker", icon: "tech/si/docker.svg", type: "img" },
      { name: "Dokploy", icon: "rocket", type: "lucide" },
      { name: "GitHub Actions", icon: "tech/si/githubactions.svg", type: "img" },
      { name: "Gestion DNS", icon: "globe", type: "lucide" },
      { name: "GitHub", icon: "tech/si/github.svg", type: "img" },
      { name: "Réseau / Infrastructure", icon: "server", type: "lucide" },
      { name: "Cisco Packet Tracer", icon: "tech/si/cisco.svg", type: "img" }
    ]
  },
  {
    name: "Langages Applicatifs",
    domain: "apps",
    skills: [
      { name: "Java", icon: "tech/java.png", type: "img" },
      { name: "Python", icon: "tech/Python.png", type: "img" },
      { name: "C (langage)", icon: "tech/c.png", type: "img" },
      { name: "Assembleur", icon: "code", type: "lucide" }
    ]
  },
  {
    name: "Design & Outils",
    domain: "design",
    skills: [
      { name: "Figma", icon: "tech/si/figma.svg", type: "img" },
      { name: "Canva", icon: "tech/si/canva.svg", type: "img" },
      { name: "GlooMaps", icon: "map-pin", type: "lucide" },
      { name: "Suite Microsoft Office", icon: "tech/si/microsoft.svg", type: "img" },
      { name: "Scene Builder", icon: "layout", type: "lucide" },
      { name: "Visual Paradigm", icon: "layers", type: "lucide" },
      { name: "Git", icon: "tech/si/git.svg", type: "img" }
    ]
  }
];

export const keyCompetences: KeyCompetence[] = [
  {
    title: "Réaliser un développement d'application",
    description: "Conception, codage et test d'applications web et clientes répondant à un besoin précis.",
    domain: "webdev",
    icon: "Code",
    projectIds: ["kotbo-fr", "openforms", "plinkk-fr"],
    links: [
      { label: "Console Linux Web", url: "https://github.com/Klaynight-dev/links_website_template" },
      { label: "Plinkk Open Source", url: "https://github.com/Klaynight-dev/plinkk" }
    ]
  },
  {
    title: "Optimiser des applications informatiques",
    description: "Algorithmique, structures de données et amélioration des performances d'exécution.",
    domain: "apps",
    icon: "Grades",
    projectIds: ["mydata"],
    links: [
      { label: "Snake Auto", url: "https://github.com/Klaynight-dev/Snake_Auto" }
    ]
  },
  {
    title: "Administrer des systèmes complexes",
    description: "Installation de postes, virtualisation, configuration réseau et déploiement de services.",
    domain: "cloud",
    icon: "Gears",
    projectIds: ["kotbo-fr", "humanitour"],
    links: [
      { label: "Installation réseau" }
    ]
  },
  {
    title: "Gérer des données de l'information",
    description: "Modélisation relationnelle, requêtage SQL, intégrité et exploitation de bases de données.",
    domain: "backend",
    icon: "Grid",
    projectIds: ["mydata", "sae-cobrec"],
    links: [
      { label: "Création Base de Données" }
    ]
  },
  {
    title: "Conduite de projet",
    description: "Recueil du besoin, planification, suivi des livrables et organisation du travail.",
    domain: "design",
    icon: "Tasks",
    projectIds: ["hubgames", "humanitour"],
    links: [
      { label: "Projet HubGames", url: "https://github.com/TheHubGames/hub_games" }
    ]
  },
  {
    title: "Travailler dans une équipe informatique",
    description: "Collaboration sur Git, répartition des rôles, communication et revue de code.",
    domain: "webdev",
    icon: "User",
    projectIds: ["hubgames", "kotbo-fr", "tafac"],
    links: [
      { label: "Projet HubGames", url: "https://github.com/TheHubGames/hub_games" }
    ]
  }
];

export const projects: Project[] = [
  {
    id: "humanitour",
    title: "Humanitour",
    category: "Web Development",
    description: "Plateforme du premier institut de sondage citoyen : 4 000 km à vélo, 1 000 personnes interrogées en face-à-face dans les treize régions métropolitaines, et la totalité des données brutes publiée. Explorateur qui croise n'importe quelle question avec n'importe quelle autre, export CSV et JSON, médiathèque et back-office complet.",
    url: "https://humanitour.fr",
    github: "https://github.com/Klaynight-dev/Humanitour_Landing",
    image: "projects/humanitour/humanitour-accueil.webp",
    imageAlt: "Page d'accueil d'Humanitour : titre « Et si on était enfin écoutés ? », chiffres du tour et photo du vélo chargé devant un pré.",
    tags: ["SvelteKit", "Svelte 5", "Kotbo UI", "Prisma", "PostgreSQL", "ECharts", "Bun", "Docker", "Dokploy", "Polarsteps", "HelloAsso"],
    featured: true,
    tile: "wide",
    role: "Cofondateur, responsable numérique",
    period: "Depuis septembre 2026",
    stats: [
      { label: "commits", value: "155 / 157" },
      { label: "lignes ajoutées", value: "+115 665" },
      { label: "licence du code", value: "AGPL-3.0" },
      { label: "licence des données", value: "ODbL 1.0" }
    ],
    sections: [
      {
        title: "Le constat",
        body: "Les sondages d'opinion sont presque tous réalisés en ligne, auprès de volontaires rémunérés, par des instituts qui ne publient ni leurs données brutes ni leurs redressements.\n\nAvec l'association, on a pris le problème par l'autre bout : deux mois sur la route, hébergés chez les habitants, pour interroger un échantillon représentatif en face-à-face. Il fallait ensuite un site à la hauteur de cette promesse de transparence, et c'est la partie que je porte.",
        image: "projects/humanitour/humanitour-tour.webp",
        imageAlt: "Page « Le tour » : titre « Le premier sondage de terrain » et bandeau de chiffres, 4000 kilomètres, 1 000 sondés, 70 % de participation, 50 nuits.",
        caption: "La page du tour, qui raconte le terrain avant de montrer les chiffres."
      },
      {
        title: "Tout est publié",
        body: "L'explorateur de données laisse croiser n'importe quelle variable avec n'importe quelle autre, et chaque résultat se partage par un lien permanent. Les exports CSV et JSON sont accessibles sans compte.\n\nLes garanties sont écrites dans le code plutôt que dans une charte : la non-réponse est une modalité comme une autre, jamais un null filtré ; l'effectif brut accompagne chaque pourcentage ; un redressement, s'il existe, s'affiche à côté du brut ; un seuil de k-anonymat masque les croisements trop fins pour empêcher toute ré-identification.",
        image: "projects/humanitour/humanitour-donnees.webp",
        imageAlt: "Page « Les données » : titre « Tout est publié. Croisez ce que vous voulez. » et champ de recherche d'enquête.",
        caption: "Point d'entrée de l'explorateur : recherche par enquête ou par question."
      },
      {
        title: "Le back-office",
        body: "Les questionnaires sont collectés par OpenForms, l'outil de formulaires que j'ai écrit pour l'association, puis synchronisés dans la plateforme. Le back-office gère l'import en trois étapes, l'édition des questions, la consultation des réponses, le moteur de redressement (raking réécrit sur des tableaux typés, avec diagnostics de Kish), la newsletter avec double confirmation par mail et l'export des graphiques en affiche PNG.",
        image: "projects/humanitour/humanitour-backoffice.webp",
        imageAlt: "Tableau de bord du back-office Humanitour : menu latéral par domaine (site, courrier, enquêtes, association, système), compteurs de sondages, réponses, médiathèque et abonnés, liste des tâches à faire et journal des dernières actions.",
        caption: "Le tableau de bord : compteurs, tâches en attente et journal des dernières actions."
      },
      {
        title: "Un back-office refait avec Kotbo UI",
        body: "Le back-office était écrit avec ses propres boutons, tableaux et fenêtres. Je l'ai refait sur Kotbo UI, le paquet de composants que j'ai extrait de Kotbo : la coque, le thème clair et sombre, les tableaux, les champs, les fenêtres et les graphiques viennent désormais de là.\n\nTous les écrans ont suivi : sondages, redressement, courrier et notifications, édition des pages et médiathèque, tableau de bord, planning, recherche, infolettre, équipe et écrans système. En chemin, Humanitour a aussi fait remonter des correctifs dans le paquet (cibles tactiles, erreurs signalées comme telles), dont profitent maintenant les autres services."
      },
      {
        title: "Au contact de ceux qui l'utilisent",
        body: "Le back-office est utilisé tous les jours par les membres de l'association qui gèrent le site, les sondages et la newsletter. Je fais des allers-retours réguliers avec eux : ils remontent ce qui les gêne ou ce qui manque, j'ajoute la fonctionnalité ou je corrige le bug, puis je leur redemande si cela leur convient.\n\nC'est ce qui a façonné le tableau de bord, avec en tête ce qui reste à faire (brouillons en souffrance, publications en retard, synchronisations tombées) et le journal des dernières actions pour savoir qui a touché à quoi."
      },
      {
        title: "HelloAsso : financer le tour",
        body: "Le site est relié à HelloAsso, la plateforme que l'association utilise pour les dons et les adhésions. Sur la page Participer, le formulaire de la collecte est intégré directement : le visiteur voit l'avancement de la cagnotte, le nombre de participants et le temps restant, et paie sans quitter humanitour.fr, avec un paiement sécurisé par HelloAsso.",
        image: "projects/humanitour/humanitour-helloasso.webp",
        imageAlt: "Page Participer d'Humanitour : titre « Pour la démocratie ! », puis formulaire HelloAsso intégré avec jauge de progression, montant collecté sur 10 000 euros, nombre de participants et jours restants.",
        caption: "La page Participer, avec la collecte HelloAsso intégrée."
      },
      {
        title: "Polarsteps : le carnet de route",
        body: "Le tour est raconté étape par étape sur Polarsteps, et le site y renvoie depuis une carte dédiée. Polarsteps n'autorise pas l'affichage intégré dans une autre page : plutôt que de contourner la limite, la carte présente le carnet et l'ouvre directement sur leur site.",
        image: "projects/humanitour/humanitour-polarsteps.webp",
        imageAlt: "Section « Le carnet de route, étape par étape » : carte « Le tour de France étape par étape sur Polarsteps » avec un bouton Ouvrir le carnet sur Polarsteps.",
        caption: "La carte qui renvoie vers le carnet de route sur Polarsteps."
      },
      {
        title: "Le mail sur humanitour.fr",
        body: "Le domaine humanitour.fr porte deux usages du mail à la fois : la newsletter du site, avec ses enregistrements MX et DNS, et un Google Workspace qui permet à l'équipe d'écrire depuis Gmail avec une adresse en humanitour.fr.\n\nFaire cohabiter les deux demande de configurer le DNS avec soin, pour que la newsletter parte et que les mails de l'équipe arrivent, sans que l'un casse l'autre."
      },
      {
        title: "L'infrastructure avec Dokploy",
        body: "Je gère l'hébergement d'Humanitour avec Dokploy : mise en place des serveurs, conteneurs Docker, routage des différents services, DNS des domaines et configuration de tous les éléments qui font tenir l'infrastructure de bout en bout.\n\nLe site, OpenForms et leurs bases de données tournent ainsi sur la même plateforme, que je déploie et que je surveille moi-même."
      }
    ]
  },
  {
    id: "tafac",
    title: "Tafac",
    category: "Web Development",
    description: "Client web alternatif aux ENT universitaires, membre de la famille Papillon : emploi du temps, notes, messagerie, Moodle, menu du CROUS et bus dans une seule application installable. Contributeur principal du back des notes et du planning, et de l'intégration du réseau de bus TILT.",
    url: "https://tafac.fr",
    github: "https://github.com/l-ent-univ/tafac",
    image: "projects/tafac/tafac-accueil.webp",
    imageAlt: "Page d'accueil de Tafac : widgets du prochain cours, de la dernière note, des mails récents et des échéances, au-dessus du titre « Ta journée à la fac, en un coup d'œil ».",
    tags: ["React", "Express", "Node.js", "TailwindCSS", "PWA"],
    featured: true,
    tile: "wide",
    role: "Contributeur (back des notes et du planning, bus TILT)",
    period: "Depuis octobre 2026",
    stats: [
      { label: "commits", value: "92" },
      { label: "lignes ajoutées", value: "+29 856" },
      { label: "licence", value: "AGPL-3.0" }
    ],
    sections: [
      {
        title: "Le projet",
        body: "Tafac est né d'un constat partagé par tous les étudiants de l'Université de Rennes : l'emploi du temps, les notes, les mails et Moodle vivent sur quatre sites différents, aucun n'étant pensé pour le téléphone. Tom (tomthings.fr) a lancé le projet en mars 2026 et l'a porté seul pendant sept mois ; il fait partie de la famille Papillon.\n\nJe l'ai d'abord utilisé comme étudiant, parce que des camarades de MMI m'en avaient parlé. En octobre 2026, j'ai proposé de rejoindre Tom : pour l'aider sur un projet qu'il tenait seul, améliorer ce qui existait, et ajouter les fonctionnalités qui manquaient encore, en commençant par les notes."
      },
      {
        title: "Les notes",
        body: "J'ai écrit la lecture des relevés ScoDoc : relevé par semestre, UE, ressources et SAÉ, message du département, téléchargement du PDF officiel, avec un cache mémoire et un préchargement des semestres pour que la page s'ouvre sans attente.\n\nPar-dessus, un simulateur permet d'ajouter des notes fictives pour voir l'effet sur les moyennes et la validation des UE, sans jamais toucher à ScoDoc.",
        image: "projects/tafac/tafac-notes.webp",
        imageAlt: "Section « Suis tes résultats pendant le semestre » : moyenne générale 14,5 sur 20, trois UE validées sur trois et dernières notes.",
        caption: "Mes notes : moyenne, UE validées et dernières évaluations."
      },
      {
        title: "Le planning",
        body: "Côté emploi du temps, j'ai travaillé la lecture d'ADE : détection du groupe TD/TP, majeures, mineures et options ajoutées au groupe, salles libres lues dans la branche Salles, saut au prochain jour de cours.\n\nLes mails de l'université annoncent souvent un cours déplacé ou annulé : des règles locales repèrent ces annonces et marquent le cours concerné directement dans le planning.",
        image: "projects/tafac/tafac-planning.webp",
        imageAlt: "Section « Prépare ta semaine de cours » : liste des cours du lendemain avec horaires, salles et menu contextuel « Écrire au sujet de ce cours ».",
        caption: "Planning : cours du jour, salles, enseignants et mail prérempli depuis un cours."
      },
      {
        title: "Bus TILT, CROUS et Moodle",
        body: "J'ai intégré le réseau de bus TILT de Lannion : une page Bus avec les passages et le plan du réseau, les trajets de la semaine calculés à partir du planning, le bus aller et retour affiché dans la fiche d'un cours, et des rappels en notifications push qui ne gardent aucune donnée d'étudiant.\n\nJ'ai aussi proposé et développé le menu du restaurant universitaire (service en direct, une carte par repas) et l'intégration de Moodle avec ses cours, sections et échéances."
      }
    ]
  },
  {
    id: "openforms",
    title: "OpenForms",
    category: "Web Development",
    description: "Alternative open source (MIT) et auto-hébergeable à Google Forms, développée pour le tour de France d'Humanitour. Édition collaborative en direct avec les curseurs des autres, statistiques et croisements multi-sources intégrés, tableur maison pour corriger les réponses, signature, organisations et partage par rôles, consentement RGPD par finalité et chiffrement AES-256-GCM des réponses en base.",
    url: "https://forms.humanitour.fr/",
    github: "https://github.com/Klaynight-dev/Openforms",
    image: "projects/openforms/openforms-editeur.webp",
    imageAlt: "Éditeur OpenForms du questionnaire « Tour de France citoyen 2026 » : la question sur la région est encadrée en bleu au nom de Côme, son curseur nommé est visible à l'écran et son avatar apparaît dans l'en-tête.",
    tags: ["SvelteKit", "ElysiaJS", "Prisma", "PostgreSQL", "Bun", "Docker"],
    featured: true,
    tile: "wide",
    role: "Conception et développement",
    period: "Juillet – octobre 2026",
    stats: [
      { label: "commits", value: "126" },
      { label: "réponses sur un formulaire", value: "1 000+" },
      { label: "licence", value: "MIT" },
      { label: "chiffrement", value: "AES-256-GCM" }
    ],
    sections: [
      {
        title: "Pourquoi un outil maison",
        body: "Pour le tour de France d'Humanitour, il fallait collecter les réponses de citoyens interrogés en face-à-face. Google Forms posait deux problèmes : confier ces réponses à un tiers n'était pas compatible avec la promesse faite aux répondants, et l'outil s'arrêtait trop tôt, sans analyse sérieuse ni moyen propre de corriger une saisie.\n\nOpenForms s'héberge sur nos serveurs, sans tracker tiers, chiffre les réponses au repos, et le code est publié sous licence MIT.",
        image: "projects/openforms/openforms-accueil.webp",
        imageAlt: "Page d'accueil d'OpenForms : « Formulaire Humanitour », bouton Espace administration et trois cartes, builder, tableur intégré, RGPD par design.",
        caption: "L'instance de l'association, forms.humanitour.fr."
      },
      {
        title: "La première version",
        body: "Le premier commit date du 8 juillet 2026. Le jour même, l'éditeur glisser-déposer tournait avec onze types de champs, les sections multipages, l'option « Autre » et les colonnes internes au tableur. Le reste de l'été a ajouté les organisations, l'invitation par mail, la duplication de formulaires, les webhooks et la signature manuscrite.",
        image: "projects/openforms/openforms-juillet.webp",
        imageAlt: "Premier éditeur d'OpenForms, juillet 2026 : palette de onze types de champs à gauche, formulaire de démonstration au centre, configuration d'une grille d'évaluation à droite.",
        caption: "Juillet 2026 : l'éditeur des premiers jours."
      },
      {
        title: "Éprouvé sur le terrain",
        body: "Le formulaire du tour a dépassé les 1 000 réponses. Ce volume a guidé la suite : synchronisation incrémentale du tableur et cache local pour ne plus tout recharger, chargement différé des graphiques, et un formulaire public qui guide la correction et protège la saisie quand le réseau lâche.\n\nLe travail en équipe a aussi demandé des groupes : organisations dont l'appartenance ouvre les formulaires, partage explicite à trois rôles, et répartition des participants entre plusieurs variantes d'un même questionnaire.",
        image: "projects/openforms/openforms-croisement.webp",
        imageAlt: "Tableau croisé d'OpenForms : région en lignes, tranche d'âge en colonnes, chaque case colorée en vert selon l'effectif, sur 1 087 réponses.",
        caption: "Région × tranche d'âge sur 1 087 réponses (données de démonstration)."
      },
      {
        title: "Collaborer en direct",
        body: "Comme sur Google Forms, plusieurs personnes éditent le même formulaire en même temps. Les curseurs des collaborateurs sont visibles à l'écran, chacun voit la question choisie par les autres dans leur couleur, et les modifications se propagent par opérations, une couche que j'ai réécrite de zéro.\n\nLe même canal WebSocket authentifié met à jour en direct les réponses, les statistiques, les commentaires et la présence. Chaque version du formulaire reste consultable et restaurable."
      },
      {
        title: "Analyser sans exporter",
        body: "Les statistiques vivent dans l'outil : indicateurs clés, croisement de plusieurs champs et de plusieurs sources, corrélations, carte des réponses par jour et par heure, presets de croisement réutilisables et export des graphiques en image aux couleurs du formulaire.",
        image: "projects/openforms/openforms-statistiques.webp",
        imageAlt: "Onglet Statistiques d'OpenForms : filtres par question, huit indicateurs (1087 réponses, 61 jours actifs, heure de pointe 11 h-12 h), courbe d'évolution et carte de chaleur jour × heure.",
        caption: "Indicateurs et carte jour × heure (données de démonstration)."
      },
      {
        title: "Le tableur, un calque sur les réponses",
        body: "Le tableur se pose sur les réponses sans les remplacer : on corrige une cellule d'un double-clic, on ajoute des colonnes calculées par formule (SUM, AVG, MEDIAN…), on filtre chaque colonne, puis on exporte en Excel, CSV ou JSON. Un serveur MCP permet enfin de consulter et configurer OpenForms depuis Claude.",
        image: "projects/openforms/openforms-tableur.webp",
        imageAlt: "Tableur des réponses d'OpenForms : une colonne par question avec un filtre en en-tête, une ligne par répondant.",
        caption: "Les réponses en tableur, filtrables colonne par colonne (données de démonstration)."
      },
      {
        title: "Infrastructure et DNS",
        body: "J'ai aussi géré l'infrastructure d'OpenForms : déploiement en conteneurs Docker sur Dokploy et routage des services.\n\nCôté DNS, j'ai configuré klaynight.fr et humanitour.fr pour qu'ils pointent tous deux vers le même outil."
      }
    ]
  },
  {
    id: "mydata",
    title: "MyData · Labocéa",
    category: "Web Development",
    description: "Application métier de Labocéa, sur laquelle j'ai travaillé pendant mon stage puis mon CDD : refonte complète pour la rendre adaptative au mobile, et création d'un composant de tableau entièrement sur mesure (groupement, recherche, filtrage, clic droit). Application interne : pas de capture publique.",
    url: "https://www.labocea.fr",
    image: "",
    tags: ["Responsive", "Mobile", "Composant de tableau", "Tests automatisés", "Stage"],
    role: "Ingénieur Full Stack (stage puis CDD)",
    period: "Avril 2026 – août 2026",
    stats: [
      { label: "code déprécié remis en état", value: "60 %+" },
      { label: "site plus rapide", value: "10 à 24×" },
      { label: "base de code", value: "4 Mo → 1,3 Mo" }
    ],
    sections: [
      {
        title: "Le contexte",
        body: "MyData est l'application sur laquelle j'ai travaillé chez Labocéa, à Ploufragan, en ingénierie de production. La mission portait sur son état général : du code déprécié à remettre en état, des performances à regagner et une interface qui ne s'adaptait pas aux écrans de téléphone.\n\nElle est interne : je n'ai pas de capture à montrer, mais la liste de ce que j'y ai fait est précise."
      },
      {
        title: "Une refonte adaptative au mobile",
        body: "J'ai repris l'interface de bout en bout pour qu'elle s'adapte aux petits écrans, et plus seulement au poste de bureau. J'ai travaillé de près avec le chef de projet sur le design et les parcours utilisateurs, pour que la version mobile corresponde à l'usage réel des personnes qui s'en servent."
      },
      {
        title: "Un composant de tableau sur mesure",
        body: "J'ai créé un composant de tableau entièrement personnalisé, réutilisable dans l'application : groupement de lignes, recherche, filtrage, menu au clic droit, et d'autres fonctionnalités de ce genre.\n\nPlutôt que d'empiler des bibliothèques, un seul composant maîtrisé permet d'avoir le même comportement de tableau partout dans MyData."
      },
      {
        title: "Dette technique et performances",
        body: "J'ai remis en état plus de 60 % du code déprécié : le site est devenu 10 à 24 fois plus rapide et la base de code est passée de 4 Mo à 1,3 Mo. J'ai aussi optimisé l'application mobile, intégré de nouvelles technologies et mis en place des tests automatisés.\n\nÀ l'issue du stage, ma mission a été prolongée en CDD."
      },
      {
        title: "Ce qu'en disent les équipes",
        body: "Cédric Riou, ingénieur en développement, écrit que j'apporte « de la fraîcheur dans nos pratiques et de l'efficacité ». Fabien Raulic, chef de projet MyData, souligne mon implication sur les aspects design et parcours utilisateurs. Leurs recommandations figurent dans la section Recommandations."
      }
    ]
  },
  {
    id: "aellyel",
    title: "Aellyel",
    category: "Web Development",
    description: "Hub de découverte de jeux indépendants rangés par humeur plutôt que par genre : bulle cozy, récit poétique, exploration calme, pixel nostalgie. Tirage au sort d'un jeu, notes et commentaires, favoris, liste de souhaits, suggestions de joueurs modérées depuis un back-office.",
    url: "https://aellyel.klaynight.fr/",
    image: "projects/aellyel/aellyel-accueil.webp",
    imageAlt: "Accueil d'Aellyel : jeu coup de cœur à gauche, nuage d'humeurs en étiquettes colorées à droite.",
    period: "Juin – juillet 2026",
    stats: [{ label: "commits", value: "22" }],
    tags: ["SvelteKit", "ElysiaJS", "Prisma", "PostgreSQL", "Redis", "Bun"],
    role: "Conception et développement",
    sections: [
      {
        title: "Un mur de post-it pour les jeux indés",
        body: "Aellyel est le hub de Aellyel, passionnée de jeux vidéo indépendants, qui voulait un endroit où épingler ses coups de cœur plutôt qu'une liste de plus. L'interface reprend l'image d'un mur de liège : chaque jeu est une carte scotchée, légèrement penchée, et la navigation prend la forme de post-it colorés.\n\nL'accueil met un jeu en avant (le « coup de cœur ») à côté d'un nuage d'humeurs, avec un thème clair, un thème sombre et un mode à contraste élevé.",
        image: "projects/aellyel/aellyel-accueil.webp",
        imageAlt: "Accueil d'Aellyel : jeu coup de cœur à gauche, nuage d'humeurs en étiquettes colorées à droite.",
        caption: "L'accueil : un jeu mis en avant et le choix d'une humeur."
      },
      {
        title: "Ranger par humeur, pas par genre",
        body: "Les jeux ne sont pas classés par genre mais par ce qu'on a envie de ressentir : bulle cozy, histoire touchante, exploration calme, pixel nostalgie, solo contemplatif. Un clic sur une humeur ouvre les jeux qui lui correspondent, et un tirage au sort propose un jeu au hasard quand on ne sait pas quoi choisir.\n\nLe catalogue compte 22 jeux au 2 décembre 2026, avec recherche par titre, genre ou humeur, tri par récence et filtre par note moyenne.",
        image: "projects/aellyel/aellyel-catalogue.webp",
        imageAlt: "Page « Tous les jeux » d'Aellyel : barre de recherche, tri par récence, filtre par note et première rangée de jeux (Undertale, What Remains of Edith Finch, Letters to Arralla, Alba).",
        caption: "Le catalogue, avec recherche, tri et filtre par note."
      },
      {
        title: "Une communauté modérée",
        body: "Les visiteurs avec un compte notent et commentent les jeux, gardent des favoris et une liste de souhaits, et peuvent suggérer un jeu absent du hub. Les suggestions arrivent dans une file que l'équipe valide depuis le back-office.\n\nLe 8 juillet 2026, j'ai ajouté les rôles Helper et Modérateur pour que Aellyel puisse déléguer, avec une interface et des gardes d'accès distincts pour le staff, ainsi que la protection CORS et un sitemap.",
        image: "projects/aellyel/aellyel-suggestion.webp",
        imageAlt: "Page « Suggérer un jeu » d'Aellyel : message « Connexion requise » avec les boutons Se connecter et Créer un compte.",
        caption: "La suggestion de jeu est réservée aux comptes."
      },
      {
        title: "Sous le capot",
        body: "Le front est en SvelteKit, l'API en ElysiaJS avec Prisma sur PostgreSQL, et Redis sert de cache. Les deux services sont empaquetés dans des Dockerfile séparés.\n\nEn production, une panne m'a appris à rendre le client Redis « fail-fast » et à poser des délais sur les appels du front : mieux vaut une page qui répond avec une erreur claire qu'un site figé."
      },
      {
        title: "Infrastructure",
        body: "Je m'occupe aussi de l'infrastructure d'Aellyel : déploiement des conteneurs Docker, routage et configuration du DNS."
      }
    ]
  },
  {
    id: "plinkk-fr",
    title: "Plinkk.fr",
    category: "Web Development",
    description: "Plateforme d'agrégation de liens et profils personnalisables hébergée en France : d'un template statique open source à une architecture SaaS complète avec dashboard, aperçu temps réel (live view) et personnalisation modulaire.",
    url: "https://plinkk.fr",
    github: "https://github.com/Klaynight-dev/links_website_template",
    image: "projects/plinkk/plinkk-dashboard-liveview.webp",
    imageAlt: "Dashboard de Plinkk avec l'éditeur en direct et l'aperçu mobile Live View.",
    tags: ["Svelte", "Fastify", "TypeScript", "Tailwind", "Prisma", "PostgreSQL", "Redis"],
    period: "Septembre 2025 – mars 2026",
    stats: [
      { label: "commits backend", value: "664" },
      { label: "thèmes & cosmétiques", value: "Multiples" }
    ],
    sections: [
      {
        title: "Au départ : un template statique open source",
        body: "Avant de devenir un service complet avec base de données et gestion d'utilisateurs, Plinkk est né sous la forme d'un projet open source (links_website_template). L'objectif initial était de fournir une page de liens ultra-légère en HTML/CSS/JS pur, configurable via un simple fichier JavaScript, dotée d'animations fluides, d'effets néon et de thèmes personnalisables sans aucune dépendance serveur.",
        image: "projects/plinkk/plinkk-template-statique.webp",
        imageAlt: "Version originelle de Plinkk : template statique de page de profil avec effet néon et boutons animés.",
        caption: "Le template client originel en HTML/CSS/JS statique."
      },
      {
        title: "Le passage au backend et au dashboard modulaire",
        body: "Pour permettre à n'importe qui de créer et mettre à jour sa page en ligne sans toucher au code, une couche backend complète a été bâtie (Fastify, Prisma, PostgreSQL, Redis et stockage S3). Un dashboard d'administration dédié a vu le jour, articulé autour de modules clairs : gestion des liens, badges et flairs personnalisés, statistiques de visites, redirections et thèmes.",
        image: "projects/plinkk/plinkk-dashboard-modularite.webp",
        imageAlt: "Dashboard Plinkk : sélection des cosmétiques, flairs personnalisés (Admin, Developer, Founder) et personnalisation modulaire.",
        caption: "La modularité du dashboard : sélection visuelle des badges, flairs et cosmétiques."
      },
      {
        title: "L'éditeur interactif et l'arrivée de la Live View",
        body: "Une des étapes majeures du dashboard a été l'intégration de la Live View. Plus besoin d'enregistrer et de rafraîchir un onglet séparé : l'éditeur intègre un aperçu interactif direct synchronisé en temps réel, permettant de tester instantanément l'agencement, les animations, le mode sombre/clair et les thèmes graphiques exactement comme les visiteurs les verront.",
        image: "projects/plinkk/plinkk-dashboard-liveview.webp",
        imageAlt: "Éditeur Plinkk avec prévisualisation Live View synchronisée en temps réel.",
        caption: "L'éditeur avec son rendu Live View interactif et instantané."
      },
      {
        title: "Monétisation freemium et offres sur-mesure",
        body: "Le projet a évolué vers une offre freemium structurée, proposant un plan gratuit pour démarrer et des formules Premium (mensuel, annuel et licence à vie Lifetime) débloquant des pages supplémentaires, davantage de redirections, un historique étendu de statistiques et un support prioritaire.",
        image: "projects/plinkk/plinkk-dashboard-offres.webp",
        imageAlt: "Interface de configuration des offres Plinkk : Gratuit, Premium Mensuel, Premium Annuel et Lifetime.",
        caption: "La grille tarifaire et le système de formules au sein du dashboard."
      },
      {
        title: "Le rendu final pour l'utilisateur",
        body: "Grâce à cette technologie sous-jacente combinant la réactivité du moteur statique d'origine et la flexibilité de l'API moderne, chaque page générée reste ultra-rapide au chargement tout en affichant un profil vivant et soigné sur mobile comme sur desktop.",
        image: "projects/plinkk/plinkk-mobile-live.webp",
        imageAlt: "Page de profil Plinkk finalisée affichée sur mobile avec avatar circulaire, badges et boutons d'action.",
        caption: "Le résultat final : profil utilisateur optimisé et réactif."
      },
      {
        title: "La refonte en Svelte",
        body: "Plinkk est en cours de refonte complète, sur trois axes : les pages passent d'EJS à Svelte, le code de JavaScript à TypeScript, et l'interface d'une UI classique à une codebase UI, une bibliothèque de composants partagés plutôt que du balisage réécrit à chaque écran.\n\nL'idée est de remplacer un rendu côté serveur par des modèles, difficile à typer et à faire évoluer, par des composants réactifs et typés de bout en bout, qui servent aussi bien le dashboard que la Live View."
      },
      {
        title: "Infrastructure",
        body: "J'ai géré l'infrastructure de Plinkk.fr : serveurs, conteneurs Docker, DNS et routage, avec une base PostgreSQL, Redis et un stockage S3 à faire tenir ensemble."
      }
    ]
  },
  {
    id: "aegisai",
    title: "AegisAI",
    category: "IA",
    alsoIn: ["Web Development", "Web Design"],
    description: "API d'analyse de messages pour bots Discord et applications web, passée chez Kotbo : toxicité, émotion et sujets de conversation par quatre modèles (Kotoxi Fast, Kotoxi, Kotémote et Kotopic), réentraînés sur des données Discord. J'ai réécrit l'API en Rust, bâti l'infrastructure des modèles, l'espace développeur, l'outil de triage et la documentation, dessiné le logo et refait le site avec kotbo-ui.",
    url: "https://aegisai.kotbo.fr",
    github: "https://github.com/Kotbo-Bot/aegisai-api",
    image: "projects/aegisai/aegisai-espace-stats.webp",
    imageAlt: "Espace développeur d'AegisAI : vue d'ensemble avec appels API, messages enregistrés, précision de l'IA et courbe de requêtes sur 30 jours (données de démonstration).",
    tags: ["Rust", "Axum", "ONNX Runtime", "SQLite", "NLP", "Svelte 5", "Bun"],
    demo: {
      src: "demo/aegisai/index.html",
      views: [
        { label: "Mon espace", path: "/dashboard" },
        { label: "Clés API", path: "/dashboard?tab=keys" },
        { label: "Organisations", path: "/dashboard?tab=orgs" },
        { label: "Triage", path: "/admin" },
        { label: "Demandes et trieurs", path: "/admin/bots" },
        { label: "Accueil et démo IA", path: "/" }
      ]
    },
    featured: true,
    role: "Réécriture de l'API en Rust, infrastructure des modèles, espace développeur, triage, documentation, site, logo",
    period: "Octobre – décembre 2026",
    stats: [
      { label: "précision sur la toxicité", value: "{{precision}}" },
      { label: "messages analysés", value: "{{analyses}}" },
      { label: "commits", value: "86 / 131" },
      { label: "lignes de Rust", value: "8 800" }
    ],
    sections: [
      {
        title: "Un projet repris par Kotbo",
        body: "AegisAI est né comme l'API de Marvideo, qui l'a écrite en Python pour noter la toxicité des messages d'un bot Discord. Kotbo l'a ensuite reprise pour l'intégrer à son module de modération, et je m'en suis occupé dans ce cadre.\n\nLe dépôt compte 131 commits, dont 86 de moi : Marvideo reste l'auteur de l'idée et d'une partie du code, que j'ai prolongé plutôt que remplacé.",
      },
      {
        title: "Quatre modèles",
        body: "L'API propose quatre modèles, chacun pour un travail précis :\n\nKotoxi Fast est un modèle n-gram pour la toxicité. Il passe en premier et répond en environ 5 µs, hors trajet réseau. Kotoxi, un modèle NLP au format ONNX plus avancé, n'est appelé que lorsque Kotoxi Fast doute : la toxicité travaille donc en cascade, le plus rapide d'abord, le plus avancé en cas de doute, et c'est un peu plus long dans ce second cas.\n\nKotémote, un autre modèle ONNX, reconnaît l'émotion dominante d'un message. Kotopic détecte le sujet de la conversation : il n'a pas encore de route dans l'API publique.\n\nLa toxicité et l'émotion se jugent sur un seul message : l'API répond tout de suite. Les sujets n'ont de sens que sur un ensemble de messages : l'analyse se déclenche quand le lot atteint 1 500 caractères, ou 5 minutes, ou 15 messages, selon ce qui arrive en premier. Le bot Kotbo n'a pas à y penser, il envoie ses messages au fil de l'eau."
      },
      {
        title: "Réécrite en Rust, inférences optimisées",
        body: "J'ai recodé l'API en Rust (Axum, ONNX Runtime, SQLite) pour qu'elle tienne la charge d'un bot qui note chaque message d'un serveur. Les modèles tournent en ONNX avec un pool de sessions, un cache LRU sur les textes déjà vus et une quantification int8 optionnelle ; le graphe optimisé est gardé entre deux démarrages."
      },
      {
        title: "Réentraînés sur Discord : {{precision}} de précision",
        body: "Le rachat par Kotbo a changé la qualité des modèles. Avec les messages réels du bot, nous avons pu les réentraîner sur des données propres à Discord, et la précision sur la toxicité est aujourd'hui de {{precision}}, mesurée sur {{verifies}} messages vérifiés par un humain (chiffres lus en direct sur l'API publique, sur {{analyses}} messages analysés).\n\nUn entraînement est lancé chaque vendredi sur les messages triés dans la semaine, et nous ne faisons qu'augmenter la précision : chaque cycle ajoute des corrections humaines au jeu de données.",
      },
      {
        title: "Un espace développeur complet",
        body: "Chaque développeur dispose de son propre espace sur le tableau de bord. Il y demande ses clés d'API, crée sa propre organisation pour les regrouper et y invite son équipe avec des rôles (propriétaire, manager, lecteur), puis suit ses appels, la répartition sain et toxique et la précision de ses clés.\n\nLes clés sont révélées une seule fois, avec rotation et révocation instantanées, et un message privé Discord prévient quand une demande est validée.",
      },
      {
        title: "Organisations et équipes",
        body: "Une organisation rassemble les clés d'une équipe ou d'un projet : les membres s'ajoutent par identifiant Discord, accèdent aux clés de l'organisation, et chacun garde le rôle qui correspond à son travail.",
      },
      {
        title: "Un outil de triage poussé",
        body: "C'est ici que la précision se gagne. Les messages enregistrés arrivent dans une file de relecture humaine, en temps réel : on classe chacun en sain ou à signaler, au clavier, avec annulation, tri par score, messages incertains ou plus courts d'abord, et filtre par langue. Chaque verdict rejoint le jeu de données du prochain entraînement.",
      },
      {
        title: "Gérer l'équipe de trieurs",
        body: "Côté administration, on valide ou refuse les demandes de clés en fixant la limite de requêtes, puis on gère l'équipe de trieurs : qui a accès, qui peut gérer les bots ou les administrateurs, et combien de messages chacun a déjà filtrés.",
      },
      {
        title: "Essayez l'interface",
        body: "Voici la vraie interface, branchée sur de fausses données : parcourez l'espace développeur, demandez une clé, révélez-la, classez des messages dans le triage ou validez une demande côté administration. Rien n'est envoyé nulle part.",
        demo: true
      },
      {
        title: "Documentation et prompt d'intégration",
        body: "La documentation de l'API couvre l'obtention d'une clé, l'authentification, les routes, les limites de débit, les codes d'erreur et des exemples d'intégration.\n\nElle propose aussi un prompt d'intégration prêt à l'emploi : on copie sa clé, on la colle avec ce prompt dans son assistant de code, et l'IA branche AegisAI dans le projet toute seule.",
      },
      {
        title: "Le site, avec kotbo-ui",
        body: "Le site et le portail sont en Svelte 5 et réutilisent kotbo-ui, le paquet d'interface de Kotbo : coque de dashboard, cartes de graphiques et composants communs, avec la touche propre à AegisAI (rayons plus grands, palette bleu et ardoise) obtenue par de simples variables CSS.\n\nC'est aussi moi qui ai dessiné le logo, un bouclier à la lettre A."
      },
      {
        title: "Infrastructure",
        body: "J'ai géré l'infrastructure d'AegisAI : déploiement en conteneurs Docker, DNS et routage du site, de l'API et de l'espace développeur."
      }
    ]
  },
  {
    id: "kotbo-fr",
    title: "kotbo.fr",
    category: "Web Development",
    alsoIn: ["Web Design"],
    description: "Site et tableau de bord de Kotbo, un bot de gestion de communauté Discord : configuration des modules, modération, économie et statistiques de serveur depuis le navigateur.",
    url: "https://kotbo.fr",
    github: "https://github.com/Kotbo-Bot",
    image: "projects/kotbo/kotbo-accueil.webp",
    imageAlt: "Accueil de kotbo.fr : « Le bot Discord qui gère ton serveur pendant que tu dors », boutons Ajouter à Discord et Tester le dashboard.",
    tags: ["Svelte", "TailwindCSS", "Bun", "Vite"],
    featured: true,
    period: "Depuis mars 2026",
    stats: [
      { label: "serveurs", value: "200+" },
      { label: "utilisateurs", value: "30 000+" },
      { label: "commits sur le bot", value: "1 793 / 3 530" },
      { label: "modules", value: "58" }
    ],
    sections: [
      {
        title: "Un bot pour un seul serveur",
        body: "Kotbo est né en mars 2026 pour le serveur Discord des Nerds, une communauté de créateur de contenu. Le besoin était simple : gérer mon staff en quelques clics plutôt qu'à coups de tableurs et de messages épinglés.\n\nLes fonctionnalités se sont ajoutées au fil des demandes (modération, tickets, notifications YouTube, économie), puis j'ai ouvert le bot pour qu'il puisse s'installer sur d'autres serveurs."
      },
      {
        title: "Une équipe, puis une bêta",
        body: "Nathan m'a rejoint en avril 2026, puis Victor (Intercalaire) en mai. À trois, on a repris l'interface, ajouté de nouveaux écrans et fait passer le dashboard d'un outil interne à un produit.\n\nLa bêta fermée a servi à confronter les fonctionnalités Discord aux retours des premiers utilisateurs. À sa sortie, Kotbo est passé en production et les premiers clients sont arrivés courant juin 2026, en même temps que la première landing.",
        image: "projects/kotbo/kotbo-landing-juin.webp",
        imageAlt: "Première landing de Kotbo, juin 2026 : titre « Le centre de contrôle de ta communauté », post-its « Trop d'outils différents ! » et « Regrouper ça ici » posés sur des captures du dashboard.",
        caption: "Juin 2026 : la première landing, au moment de la mise en production."
      },
      {
        title: "Un dashboard qui se professionnalise",
        body: "À force d'ajouter des modules, le dashboard en affichait plus d'une soixantaine dans une barre latérale de trois menus, avec des widgets qui se disputaient l'accueil. En octobre 2026, on l'a simplifié écran par écran.",
        image: "projects/kotbo/kotbo-dashboard-avant.webp",
        imageAlt: "Accueil du dashboard Kotbo avant la refonte : barre latérale de vingt entrées réparties en Général, Modération et Sécurité, badges BETA, accueil chargé de widgets.",
        caption: "Avant : vingt entrées dans la barre latérale et des badges BETA partout."
      },
      {
        title: "Moins d'écrans, plus clairs",
        body: "La barre latérale tient en sept familles, les libellés parlent français courant (« Exclusions temporaires » plutôt que « Timeouts ») et l'accueil ne garde que ce qui demande une action.",
        image: "projects/kotbo/kotbo-dashboard-apres.webp",
        imageAlt: "Accueil du dashboard Kotbo après la refonte : barre latérale en sept familles repliables, liste « À traiter », chiffres du serveur, graphe des messages et bloc Modération.",
        caption: "Après : le même accueil, recentré sur ce qui est à traiter."
      },
      {
        title: "Un rework écran par écran, en cours",
        body: "Je reprends maintenant le dashboard écran par écran, en commençant par l'accueil et les statistiques, pour les rendre bien plus ergonomiques et agréables à utiliser. Les nouveaux écrans sont construits avec Kotbo UI, le paquet de composants que j'ai extrait du dashboard pour que Kotbo, AegisAI et Humanitour partagent le même code.\n\nL'idée reste la même : qu'on trouve l'information ou l'action voulue sans chercher. Le chantier n'est pas fini, et les écrans changent encore d'une semaine à l'autre."
      },
      {
        title: "Raconter le problème",
        body: "La landing ne liste pas des fonctionnalités : elle met en scène la nuit d'un fondateur de serveur sans Kotbo, notifications et messages de modérateurs à l'appui, puis bascule sur la même scène avec le bot.",
        image: "projects/kotbo/kotbo-staff.webp",
        imageAlt: "Section comparative de kotbo.fr : salon #staff rempli de demandes de modérateurs à 2 h du matin et écran de téléphone couvert de notifications.",
        caption: "Le comparatif « Sans Kotbo / Avec Kotbo »."
      },
      {
        title: "Une nouvelle landing",
        body: "La landing a été entièrement refaite et n'a plus rien à voir avec celle de juin : une page bien plus ergonomique, plus expressive et plus jolie, pensée pour qu'on comprenne vite ce que fait Kotbo."
      },
      {
        title: "Le passage en freemium",
        body: "Depuis le 1er novembre 2026, la modération et les essentiels sont ouverts sans abonnement : sanctions et AutoMod, anti-raid, logs, accueil, niveaux, tickets, giveaways, analytics et notifications YouTube et Twitch. L'offre complète garde la gestion du staff, l'IA de modération AegisAI, le site de communauté et le serveur MCP.\n\nL'objectif est d'attirer beaucoup plus de serveurs : un bot gratuit s'installe sans hésiter, et le staff se gère ensuite là où la communauté vit déjà.",
        image: "projects/kotbo/kotbo-freemium.webp",
        imageAlt: "Comparatif des offres Kotbo : neuf modules gratuits cochés à gauche, sept modules de l'offre complète dans un encart sombre à droite.",
        caption: "Novembre 2026 : neuf modules gratuits, sept réservés à l'offre complète."
      }
    ]
  },
  {
    id: "kotbo-ui",
    title: "Kotbo UI",
    category: "Web Development",
    alsoIn: ["Web Design"],
    description: "Le paquet Svelte 5 qui unifie l'interface des services Kotbo : composants, graphiques Analytics v3 (inspirés des analytics de Discord, Cloudflare et Google Analytics) et jetons de style, extraits du dashboard pour n'avoir qu'un seul code à maintenir. Kotbo, AegisAI et Humanitour l'utilisent déjà.",
    url: "https://www.npmjs.com/package/@kotbo/ui",
    github: "https://github.com/Kotbo-Bot/kotbo-ui",
    image: "projects/kotbo-ui/kotbo-ui-chart-card.webp",
    imageAlt: "Carte de graphique Analytics v3 de Kotbo UI : trois indicateurs (messages analysés, précision IA, taux de toxicité), sélecteurs de période, courbe sur 14 jours avec période précédente en pointillés.",
    tags: ["Svelte 5", "TypeScript", "CSS", "Accessibilité", "Bun"],
    demo: {
      src: "demo/kotbo-ui/index.html",
      views: []
    },
    featured: true,
    tile: "wide",
    role: "Extraction du paquet, composants, graphiques",
    period: "Novembre 2026",
    stats: [
      { label: "composants", value: "47" },
      { label: "commits", value: "23 / 27" },
      { label: "services qui l'utilisent", value: "3" },
      { label: "dépendance à Tailwind", value: "0" }
    ],
    sections: [
      {
        title: "Un seul code pour tous les services",
        body: "Kotbo a plusieurs interfaces : le dashboard du bot, le site, et AegisAI depuis son rachat. Chacune recopiait les mêmes boutons, modales et graphiques, et un correctif devait être refait trois fois.\n\nKotbo UI est né de ce constat, en novembre 2026 : les composants du dashboard ont été extraits dans un paquet Svelte 5 publié sous @kotbo/ui. Un composant se corrige désormais une fois, et tous les services en profitent à la prochaine mise à jour.\n\nLe paquet sert aussi hors de l'écosystème Kotbo : le back-office d'Humanitour a été entièrement refait dessus, et sert de test grandeur nature (coque, tableaux, champs, graphiques, thème sombre). Le dashboard de Kotbo, lui, est en cours de rework avec ces mêmes composants.",
      },
      {
        title: "Boutons et pastilles",
        body: "On commence par les briques les plus petites. Les boutons ont plusieurs variantes (principale, secondaire, discrète, danger), un état de chargement et un état désactivé qui explique pourquoi il l'est. Les pastilles de filtre affichent leur compteur, et les encarts d'information se déclinent en info et en avertissement.\n\nTout ce qui est ci-dessous est le vrai paquet : cliquez, ouvrez le menu d'actions, changez de filtre, et basculez le thème clair ou sombre pour voir les jetons de couleur suivre.",
        demo: "boutons"
      },
      {
        title: "Listes et libellés",
        body: "Pour afficher des éléments labellisés, comme des membres d'une équipe, il y a les tuiles de chiffres (valeur et libellé, avec une teinte selon le sens) et les listes : chaque ligne porte une icône, un titre et une description, et toute la ligne est cliquable. Un contrôle segmenté se glisse dans une ligne quand elle porte un réglage plutôt qu'un lien.",
        demo: "listes"
      },
      {
        title: "Paramètres",
        body: "Les écrans de réglages reposent sur trois composants emboîtés : un groupe avec son titre, des lignes avec libellé et description, et une bascule à droite. Le libellé est relié à la bascule : cliquer sur le texte la déclenche, et un lecteur d'écran l'annonce comme un interrupteur.",
        demo: "parametres"
      },
      {
        title: "Analytics v3 : le graphique principal",
        body: "Analytics v3 s'inspire des analytics de Discord, de Cloudflare et de Google Analytics : de l'un à l'autre, j'ai gardé ce qui se lit d'un coup d'œil (indicateurs en tête, période réglable, comparaison à la période d'avant).\n\nChoisissez un indicateur, changez la période, retirez la comparaison, ou passez de la courbe au tableau : les graphiques sont dessinés en Canvas, et chacun a son alternative en tableau pour les lecteurs d'écran.",
        demo: "analytics"
      },
      {
        title: "Analytics v3 : les formats compacts",
        body: "Autour du graphique principal, des composants plus petits servent à tout le reste : indicateurs avec variation, barres de répartition, classements, mini-courbes, tableau de rétention et squelette de chargement. Ils partagent la même palette de huit séries, pour que deux écrans différents racontent les mêmes couleurs.",
        demo: "analytics-compact"
      },
      {
        title: "Champs et sélecteurs",
        body: "Champs de texte, liste déroulante, sélecteur avec recherche, sélection multiple, couleur, fourchette de montants et zone de texte, tous avec libellé, aide et état de validation intégrés.",
        demo: "champs"
      },
      {
        title: "Fenêtres, tiroirs et notifications",
        body: "La modale piège le focus et se ferme à Échap, la confirmation de suppression liste ses conséquences, et la fiche détaillée s'ouvre en tiroir avec ses onglets. Les notifications s'empilent d'elles-mêmes : l'application qui les utilise n'a rien à gérer.",
        demo: "overlays"
      },
      {
        title: "Un agenda",
        body: "Le calendrier est un agenda de semaine : une colonne par jour, des événements placés à l'heure, un repère de l'heure courante, une navigation par flèches et au clavier. Sa logique de grille est isolée dans une fonction pure, testée sans navigateur.",
        demo: "calendrier"
      },
      {
        title: "Autant de styles que de services",
        body: "La bibliothèque n'a aucune dépendance à Tailwind : tout passe par des variables CSS. Kotbo garde son style dense, et AegisAI applique sa surcouche (rayons plus grands, palette bleu et ardoise) en redéfinissant quelques variables, sans copier un seul composant.\n\nLe texte est en français par défaut et se surcharge à chaud, et la logique sans interface (calendrier, formats, séries temporelles) est testée avec bun test."
      }
    ]
  },
  {
    id: "synapsejs",
    title: "SynapseJS",
    category: "Web Development",
    description: "Moteur de rendu sans DOM pour le web : le scene graph vit en mémoire et part directement au GPU via WebGPU, en un seul draw call pour des milliers d'éléments. Adaptateurs pour React, Svelte, Angular et Vanilla JS, et banc d'essai intégré contre le DOM.",
    url: "https://synapsejs.klaynight.fr",
    github: "https://github.com/Klaynight-dev/SynapseJS",
    image: "projects/synapsejs/synapsejs-accueil.webp",
    imageAlt: "Site de SynapseJS en post-its : « Le moteur de rendu sans DOM pour le web » et chiffres du banc d'essai, 643 FPS contre 10,4 pour le DOM.",
    tags: ["TypeScript", "WebGPU", "Bun", "Framework"],
    period: "Mai – juillet 2026",
    stats: [
      { label: "commits", value: "15" },
      { label: "plus rapide que le DOM", value: "×46" }
    ],
    role: "Conception et développement",
    sections: [
      {
        title: "Sortir du DOM",
        body: "Dans un navigateur, chaque élément passe par HTML, CSSOM, layout, paint puis composite. Avec 10 000 éléments, le calcul de mise en page seul prend plusieurs dizaines de millisecondes par image et le rendu s'effondre.\n\nSynapseJS part de l'idée inverse : l'arbre des éléments vit en mémoire, sans DOM, et le rendu part directement sur le GPU via WebGPU. Les composants déclarent des nœuds, le moteur s'occupe du reste.",
        image: "projects/synapsejs/synapsejs-parcours.webp",
        imageAlt: "Section « Le parcours d'un pixel » du site de SynapseJS : quatre post-it, le problème du DOM, le scene graph en RAM, le buffer GPU, puis un seul draw call.",
        caption: "Le parcours d'un pixel, du DOM au draw call unique."
      },
      {
        title: "Un draw call pour des milliers d'éléments",
        body: "Le scene graph est sérialisé dans un buffer GPU (24 flottants par nœud) envoyé d'un seul writeBuffer. Tout est ensuite dessiné en un seul draw call instancié, que le nombre d'éléments soit de dix ou de dix mille.\n\nDes adaptateurs relient le moteur à React, Svelte, Angular et au JavaScript sans framework, pour qu'on garde ses habitudes de composition.",
        image: "projects/synapsejs/synapsejs-accueil.webp",
        imageAlt: "Site de SynapseJS en post-its : « Le moteur de rendu sans DOM pour le web » et chiffres du banc d'essai.",
        caption: "Le site, construit en post-its sur un papier quadrillé."
      },
      {
        title: "Un banc d'essai intégré",
        body: "Le dépôt embarque son propre banc d'essai qui compare SynapseJS au DOM sur le même scénario : FPS moyen, durée d'image médiane, travail CPU et budget d'image. Un rapport s'exporte en JSON et les paramètres se règlent par l'adresse de la page.\n\nLes chiffres affichés (jusqu'à ×46 sur 10 000 rectangles) dépendent de la machine et du navigateur : je les mesure et les republie plutôt que de les figer.",
        image: "projects/synapsejs/synapsejs-benchmarks.webp",
        imageAlt: "Rapport de banc d'essai : tableau comparant SynapseJS et le DOM (FPS moyen, durée d'image, travail CPU) et barres de comparaison.",
        caption: "Le rapport de bench : SynapseJS contre le DOM."
      },
      {
        title: "Démarrer en quelques commandes",
        body: "La section Quickstart tient en cinq étapes : cloner, installer avec Bun, lancer le serveur de développement, puis le banc d'essai. Un runtime JS récent et un navigateur compatible WebGPU (Chrome 113+, Edge 113+ ou Firefox Nightly) suffisent.\n\nSans WebGPU, la démonstration en direct le signale au lieu de planter, ce qui est le comportement attendu d'un moteur qui dépend de cette API.",
        image: "projects/synapsejs/synapsejs-quickstart.webp",
        imageAlt: "Section Quickstart de SynapseJS : terminal avec les commandes git clone, bun install, bun run dev et bun run bench, et guide pas à pas à droite.",
        caption: "Le Quickstart : du clone au premier benchmark."
      }
    ]
  },
  {
    id: "sae-cobrec",
    title: "SAE Cobrec",
    category: "Web Development",
    description: "Projet universitaire en équipe : Alizon, une marketplace qui met en relation des producteurs locaux bretons et des consommateurs. Développement du front office et du back office, modélisation de la base de données et restitution des données de vente.",
    url: "https://github.com/SAE-COBREC/main",
    github: "https://github.com/SAE-COBREC/main",
    image: "",
    tags: ["PHP", "JavaScript", "SQL", "BUT Informatique"],
    role: "Développeur (front office, espace vendeur, base de données)",
    period: "Novembre 2025 – mars 2026",
    stats: [
      { label: "commits", value: "418 / 2 457" },
      { label: "équipe", value: "6" },
      { label: "base de données", value: "PostgreSQL" }
    ],
    sections: [
      {
        title: "Une marketplace de producteurs bretons",
        body: "Alizon met en relation des producteurs locaux bretons et des consommateurs. Le projet est une SAE (situation d'apprentissage et d'évaluation) du BUT Informatique, menée à six : le dépôt compte 2 457 commits, dont 418 de moi.\n\nLe produit a trois espaces : le catalogue et le panier côté client, un espace vendeur pour gérer ses produits et son profil, et l'administration. Le code est en PHP, avec des styles SCSS, JavaScript et une base PostgreSQL."
      },
      {
        title: "Panier et profil client",
        body: "J'ai travaillé le panier, de la mise en page de son récapitulatif à l'adaptation aux petits écrans, et l'état du panier vide. Dans le carrousel de produits, ceux en rupture de stock sont gérés à part plutôt que cachés.\n\nLa page de profil est passée d'une longue page à une disposition avec barre latérale et onglets (informations, préférences), avec un bouton retour et un espacement revu pour le mobile."
      },
      {
        title: "Espace vendeur et avis",
        body: "Un clic sur le nom d'un vendeur ouvre sa page, et son espace permet de gérer le catalogue et de répondre aux avis des clients : chaque avis est rattaché à un compte pour que les réponses du vendeur restent cohérentes.\n\nQuand un client supprime son compte, ses avis ne disparaissent pas : ils sont rattachés à un compte « fantôme » au pseudonyme fixe, pour garder l'historique des notes d'un produit sans conserver de donnée personnelle."
      },
      {
        title: "Un code qui reste lisible",
        body: "Les styles ont été migrés vers la syntaxe @use de Sass, avec des variables CSS pour les couleurs et un box-sizing commun, pour que six personnes touchent aux mêmes feuilles sans se marcher dessus. Une page 404 illustrée et la suppression des pages inutilisées (assistance, état) ont fini le nettoyage."
      }
    ]
  },
  {
    id: "sae-cobrec-design",
    title: "SAE Cobrec (design UI/UX)",
    category: "Web Design",
    description: "Direction artistique de la marketplace Alizon sur Figma : charte graphique, composants réutilisables et maquettes interactives pour les trois espaces du produit (client, producteur, administrateur).",
    url: "https://www.figma.com/design/oRhwvXX8hZrHIdutk3YQZt/MarketPlace?node-id=0-1&t=0vrF8PrjS2lurRae-1",
    image: "",
    tags: ["Figma", "UI/UX", "Design System", "SAE Cobrec"],
    role: "Direction artistique et maquettes",
    period: "SAE Cobrec, 2025 – 2026",
    sections: [
      {
        title: "Une identité pour un marché local",
        body: "Avant de coder Alizon, il fallait lui donner un visage : une marketplace de producteurs bretons doit inspirer confiance et proximité, sans ressembler à une grande plateforme anonyme. J'ai posé la charte graphique sur Figma et construit à partir d'elle un jeu de composants réutilisables."
      },
      {
        title: "Trois espaces, une seule cohérence",
        body: "Le produit s'adresse à trois publics : le client qui parcourt le catalogue et commande, le producteur qui gère ses produits, et l'administrateur. Les maquettes interactives couvrent chacun de ces espaces avec les mêmes composants, pour que l'équipe de développement n'ait qu'un seul vocabulaire visuel à intégrer.\n\nLe fichier Figma est consultable depuis le lien du projet."
      }
    ]
  },
  {
    id: "papicon-design",
    title: "Icônes Papicons",
    category: "Web Design",
    description: "Dessin d'icônes pour Papicons, la bibliothèque d'icônes de l'application Papillon : construction sur grille 24 px, contours pleins, et déclinaison des variantes d'un même signe (panneau ouvert ou fermé, horloge simple ou historique).",
    url: "https://www.figma.com/design/xjPgRmLmqtR16vWkyuXaon/Untitled?node-id=0-1&p=f&t=AeEWavMzmH3kWmqO-0",
    image: "projects/design/papicons-sheet.svg",
    imageAlt: "Planche de douze icônes Papicons : panneaux latéraux, horloge d'historique, bulle de texte, ajout, utilisateur, réglages, document, tâches, flèche, étoile.",
    tags: ["Figma", "Iconographie", "Design System", "Papillon"],
    role: "Dessin des icônes, contributeur",
    period: "Avril 2026",
    stats: [
      { label: "icônes ajoutées", value: "5" },
      { label: "grille", value: "24 px" }
    ],
    sections: [
      {
        title: "La bibliothèque d'icônes de Papillon",
        body: "Papicons est la bibliothèque d'icônes de l'application Papillon, publiée pour le web et pour React Native. Le projet est open source, et j'y ai ajouté des icônes.\n\nLe 26 avril 2026, j'ai livré cinq icônes : un panneau latéral ouvert et fermé, une horloge d'historique simple et pleine, et une bulle de texte de forum."
      },
      {
        title: "Une grille, des contours pleins",
        body: "Chaque icône se construit sur une grille de 24 px, avec des contours pleins, comme le reste de la bibliothèque. Un même signe existe en deux variantes, vide ou pleine, pour exprimer un état (panneau ouvert ou fermé, historique actif ou non) sans changer de forme.\n\nLe fichier est exporté en SVG, optimisé par les scripts du dépôt, puis décliné en composants.",
        image: "projects/design/papicons-sheet.svg",
        imageAlt: "Planche de douze icônes Papicons : panneaux latéraux, horloge d'historique, bulle de texte, ajout, utilisateur, réglages, document, tâches, flèche, étoile.",
        caption: "Planche des icônes dessinées, sur la grille 24 px."
      }
    ]
  },
  {
    id: "affiches-design",
    title: "Affiche « C'est quoi un OS ? »",
    category: "Web Design",
    description: "Affiche pédagogique co-signée avec Guéwen Maréchal : le système d'exploitation expliqué comme un chef d'orchestre, où les programmes sont les musiciens, le matériel les instruments et vos clics la partition.",
    url: "https://www.figma.com/design/8Ssy1x4r895uqdRB88IJgQ/C-est-quoi-un-os-affiche?node-id=0-1&t=Us7LhQsjuHm2UcWO-1",
    image: "projects/design/affiche-os.webp",
    imageAlt: "Affiche « C'est quoi un OS ? » : un chef d'orchestre au centre, entouré des blocs Les Musiciens, La Partition, Les Instruments et Le Public, et en bas les quatre rôles de l'OS, interpréter les gestes, éviter les fausses notes, gérer les ressources, donner le tempo.",
    tags: ["Figma", "Affiche", "Vulgarisation", "Typographie"],
    tile: "tall",
    role: "Conception de l'affiche, avec Guéwen Maréchal",
    sections: [
      {
        title: "Une métaphore pour un concept abstrait",
        body: "Un système d'exploitation est invisible : on ne le voit que quand il manque. Pour l'expliquer sans jargon, l'affiche le compare à un chef d'orchestre. Les programmes sont les musiciens, le matériel les instruments, vos clics la partition, et vous le public.\n\nChaque bloc de l'affiche reprend un de ces termes, autour du chef placé au centre.",
        image: "projects/design/affiche-os.webp",
        imageAlt: "Affiche « C'est quoi un OS ? » : un chef d'orchestre au centre, entouré des blocs Les Musiciens, La Partition, Les Instruments et Le Public.",
        caption: "L'affiche complète."
      },
      {
        title: "Quatre rôles à retenir",
        body: "Le bas de l'affiche résume ce que fait réellement l'OS : interpréter les gestes, éviter les fausses notes, gérer les ressources et donner le tempo. Quatre phrases courtes, lisibles de loin, que l'image du chef permet de retenir.\n\nL'affiche a été dessinée sur Figma, à deux avec Guéwen Maréchal."
      }
    ]
  },
  {
    id: "jo-surf",
    title: "Site JO de surf",
    category: "Web Design",
    description: "Maquettage sur Figma puis intégration d'un site consacré aux épreuves de surf des Jeux Olympiques de Paris, du choix typographique jusqu'au responsive.",
    url: "https://klaynight.fr/JO_Website_project/",
    github: "https://github.com/klaynight-dev/JO_Website_project/",
    image: "projects/jo-surf/jo-surf-pages.png",
    imageAlt: "Deux pages finies du site JO de surf : la fiche du champion français et l'épreuve de Teahupo'o.",
    tags: ["HTML", "CSS", "JavaScript", "Figma", "Responsive"],
    role: "Maquettes Figma et intégration",
    sections: [
      {
        title: "Une direction artistique sur Figma",
        body: "Avant la moindre ligne de code, le site existe sur Figma : une charte graphique avec le logo, une palette de bleu nuit, de turquoise et de rose, deux familles de polices, puis toutes les pages en version bureau et mobile. Le fichier sert de référence pour l'intégration.",
        image: "projects/jo-surf/jo-surf-maquettes.webp",
        imageAlt: "Planche Figma du site JO de surf : charte graphique (logo, couleurs, typographies) et maquettes des pages en versions bureau et mobile.",
        caption: "La planche Figma : charte et maquettes."
      },
      {
        title: "Le site intégré",
        body: "L'accueil rassemble l'actualité des Jeux de Paris 2024, un tableau des médailles et la fiche de l'épreuve de surf à Teahupo'o, à Tahiti. Un menu en pastilles roses mène aux rubriques médailles, disciplines, épreuve, sportifs et paralympisme.",
        image: "projects/jo-surf/jo-surf-accueil.webp",
        imageAlt: "Accueil du site JO de surf : article « Grands moments des JO », tableau des médailles par pays et section « Épreuve : Teahupo'o, Tahiti ».",
        caption: "L'accueil intégré : actualité, médailles et épreuve."
      },
      {
        title: "Des pages pensées pour le mobile",
        body: "Chaque page est intégrée en HTML et CSS, avec un peu de JavaScript, et adaptée aux petits écrans : le menu se replie, les grilles passent en colonne unique. Les fiches, comme celle du champion français ou les règles techniques du surf, gardent la même structure que dans les maquettes.",
        image: "projects/jo-surf/jo-surf-pages.png",
        imageAlt: "Deux pages finies du site JO de surf : la fiche du champion français et l'épreuve de Teahupo'o.",
        caption: "Deux pages terminées."
      }
    ]
  },
  {
    id: "hubgames",
    title: "HubGames",
    category: "Web Development",
    description: "Portail qui regroupe les mini-jeux et les petits outils web développés en équipe depuis 2020, avec une base commune de comptes et de scores.",
    url: "https://hubgames.klaynight.fr",
    github: "https://github.com/TheHubGames/hub_games",
    image: "projects/hubgames/HubGames.jpeg",
    imageAlt: "Page d'accueil de HubGames listant les mini-jeux disponibles.",
    tags: ["JavaScript", "HTML5", "CSS3"],
    role: "Développeur, en équipe",
    period: "Depuis septembre 2023",
    sections: [
      {
        title: "Un portail pour nos petits jeux",
        body: "HubGames est né en septembre 2023 d'une idée simple : un seul endroit où regrouper les mini-jeux et les petits outils web que l'on code en équipe. Chaque jeu vit dans son propre dossier, et le portail les présente sous forme de cartes avec une description et un bouton pour jouer.",
        image: "projects/hubgames/hubgames-accueil.webp",
        imageAlt: "En-tête de HubGames : notes de mise à jour de la version 1.4.6, menu et bouton GitHub.",
        caption: "L'accueil, avec les notes de la version 1.4.6."
      },
      {
        title: "Une bibliothèque qui s'agrandit",
        body: "La bibliothèque compte aujourd'hui des classiques (morpion, Tetris, Pong, Flappy-Bird, Trouver le nombre) et des outils plus pratiques : une météo par ville, un compteur de clics par seconde, un jeu de clic multicolore. Chaque carte peut être mise en favori, et un interrupteur n'affiche que ses favoris.",
        image: "projects/hubgames/hubgames-jeux.webp",
        imageAlt: "Grille de jeux de HubGames : Morpion, Weather, Clicker Game, Test de CPS, Tetris, Trouver le Nombre, Pong et Flappy-Bird.",
        caption: "La grille des jeux, avec favoris."
      },
      {
        title: "Des versions publiées",
        body: "Le portail suit des numéros de version avec des notes de mise à jour affichées dès l'accueil (on en est à la 1.4.6) et un sélecteur de thème. Une page de recrutement invite d'autres développeurs à ajouter leur jeu, ce qui est la vocation d'un projet commun."
      }
    ]
  },
  {
    id: "jobi",
    title: "Jobi",
    category: "Applications",
    description: "Logiciel desktop de gestion de bibliothèque complet conçu en Python et PyQt5 : inventaire et catalogue des ouvrages, gestion des utilisateurs, suivi dynamique des emprunts et retours, moteur de recherche avec filtres, import/export CSV et génération de fiches en PDF avec ReportLab.",
    url: "https://github.com/Klaynight-dev/stock_gestion_library",
    github: "https://github.com/Klaynight-dev/stock_gestion_library",
    image: "projects/jobi/jobi-gestion-livres.webp",
    imageAlt: "Fenêtre principale de Jobi : onglet Gestion des Livres avec tableau interactif et moteur de recherche.",
    tags: ["Python", "PyQt5", "ReportLab", "CSV", "Desktop App"],
    period: "2021 – 2024",
    stats: [
      { label: "commits", value: "71" },
      { label: "interface", value: "PyQt5" },
      { label: "licence", value: "GPL-3.0" }
    ],
    sections: [
      {
        title: "Le projet et ses objectifs",
        body: "Jobi est né du besoin de disposer d'un outil desktop simple, rapide et autonome pour gérer le catalogue d'une bibliothèque sans lourde infrastructure serveur. Développé en Python avec l'interface graphique PyQt5, le logiciel permet de cataloguer les livres, d'enregistrer les adhérents et de tracer les exemplaires empruntés et disponibles en temps réel.",
        image: "projects/jobi/jobi-gestion-livres.webp",
        imageAlt: "Tableau de bord de gestion des livres dans Jobi.",
        caption: "Interface principale : catalogue des livres avec recherche multi-critères et indicateurs d'exemplaires disponibles."
      },
      {
        title: "Gestion des utilisateurs et des emprunts",
        body: "Un deuxième onglet est dédié à la gestion des utilisateurs et au suivi de leurs emprunts en cours. L'application permet d'importer et d'exporter la base sous forme de fichiers CSV, facilitant les sauvegardes régulières et la compatibilité avec des tableurs externes.",
        image: "projects/jobi/jobi-gestion-utilisateurs.webp",
        imageAlt: "Interface de gestion des utilisateurs dans Jobi.",
        caption: "Onglet Gestion des Utilisateurs : liste des adhérents et suivi du nombre d'emprunts actifs."
      },
      {
        title: "Formulaires de saisie et génération de documents",
        body: "Pour simplifier les opérations courantes, des boîtes de dialogue personnalisées encadrent l'ajout et la modification des ouvrages (titre, auteur, éditeur, code ISBN, nombre total d'exemplaires). L'application intègre également la bibliothèque ReportLab pour exporter et imprimer des fiches récapitulatives au format PDF.",
        image: "projects/jobi/jobi-ajout-livre.webp",
        imageAlt: "Boîte de dialogue d'ajout d'un livre dans Jobi.",
        caption: "Fenêtre modale d'ajout d'un livre avec validation des champs."
      }
    ]
  },
  {
    id: "plinkk-os",
    title: "Plinkk (open source)",
    category: "Web Development",
    description: "Modèle de page de profil à personnaliser puis héberger soi-même, point de départ open source qui a donné naissance à plinkk.fr.",
    url: "https://github.com/Klaynight-dev/links_website_template",
    github: "https://github.com/Klaynight-dev/links_website_template",
    image: "projects/plinkk/plinkk.png",
    imageAlt: "Page de profil générée à partir du modèle open source Plinkk.",
    tags: ["HTML", "CSS", "JavaScript"],
    role: "Conception et développement",
    period: "Depuis février 2025",
    stats: [{ label: "licence", value: "Open source" }],
    sections: [
      {
        title: "Une page de profil sans serveur",
        body: "Le modèle est une page de liens en HTML, CSS et JavaScript pur : on édite un fichier de configuration, on publie les fichiers où l'on veut, et la page est en ligne. Aucune base de données, aucun compte, aucune dépendance côté serveur.",
        image: "projects/plinkk/plinkk-template-demo.webp",
        imageAlt: "Page de profil Plinkk de démonstration : avatar, étiquettes Developer, Designer et Engineer UI/UX, réseaux sociaux, bouton de copie de l'e-mail et cinq liens colorés.",
        caption: "La page de démonstration du modèle."
      },
      {
        title: "Tout se règle dans un fichier",
        body: "Le profil complet se décrit dans la configuration : nom, étiquettes, réseaux, bloc de contact, liens avec leur icône et leur couleur, certains en menus déroulants. Un interrupteur bascule entre thème clair et sombre, et le fond animé, les néons et les animations des boutons se changent sans toucher au code.\n\nLe modèle est libre de réutilisation : le dépôt invite à le copier et à l'adapter."
      },
      {
        title: "Le point de départ de plinkk.fr",
        body: "Ce modèle a donné naissance à plinkk.fr : quand on a voulu que n'importe qui puisse créer sa page sans éditer de fichier, la même base a été prolongée par un backend, un tableau de bord et un aperçu en direct. La version statique reste disponible pour qui préfère tout héberger soi-même."
      }
    ]
  }
];

