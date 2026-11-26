const rows = [
  [
    "ronde-fumee",
    "Ronde fumée",
    "tables-basses",
    "ronde",
    "Résine fumée",
    "Le plateau rond réunit deux pièces de noyer autour d’une bande de résine sombre. Les pieds en épingle dégagent le dessous de la table.",
    { diametre: 75, hauteur: 40 },
    2600,
    3200,
  ],
  [
    "cadre-geometrique",
    "Cadre géométrique",
    "tables-basses",
    "carree",
    "Résine verte",
    "Le dessin géométrique du noyer encadre un centre vert sur ce plateau carré.",
    { cote: 80, hauteur: 40 },
    3000,
    3900,
  ],
  [
    "riviere-fumee",
    "Rivière fumée",
    "tables-basses",
    "rectangulaire",
    "Résine fumée",
    "Deux rives de noyer bordent une bande de résine sur un plateau rectangulaire.",
    { longueur: 110, largeur: 60, hauteur: 42 },
    3200,
    4000,
  ],
  [
    "rive-transparente",
    "Rive transparente",
    "tables-a-manger",
    "rectangulaire",
    "Résine transparente",
    "Une large pièce de noyer se prolonge dans la transparence de la résine. La lumière révèle le contour naturel du bois sur les deux bords du plateau.",
    { longueur: 200, largeur: 95, hauteur: 75 },
    8500,
    10500,
  ],
  [
    "riviere-verte",
    "Rivière verte",
    "tables-a-manger",
    "rectangulaire",
    "Résine verte",
    "Deux pièces de noyer encadrent une rivière de résine verte. Sa ligne suit les contours du bois d’un bout à l’autre du plateau.",
    { longueur: 180, largeur: 90, hauteur: 75 },
    7200,
    8900,
  ],
  [
    "bords-naturels",
    "Bords naturels",
    "tables-a-manger",
    "rectangulaire",
    "Noyer seul",
    "Le bord du plateau conserve la silhouette irrégulière de la pièce de bois.",
    { longueur: 180, largeur: 90, hauteur: 75 },
    6500,
    8100,
  ],
  [
    "ronde-en-noyer",
    "Ronde en noyer",
    "tables-a-manger",
    "ronde",
    "Résine fumée",
    "Le plateau circulaire rapproche les convives. Ses zones sombres soulignent les veines du noyer.",
    { diametre: 120, hauteur: 75 },
    5400,
    6900,
  ],
];
const id = (i) => "bd000000-0000-4000-8000-" + String(i + 1).padStart(12, "0");
export const models = rows.map(
  (
    [slug, name, category, shape, finish, description, reference, min, max],
    i,
  ) => {
    const image = (path, alt) => ({
      path: path + ".webp",
      alt,
      finish,
      width: slug === "cadre-geometrique" ? 606 : 960,
      height: 1280,
    });
    const images = [image(slug, name + " en noyer, " + finish.toLowerCase())];
    if (i === 3)
      images.push(
        image("rive-detail", "Le bord de résine transparente autour du noyer"),
        image("rive-face", "Le plateau et son piètement vus de face"),
      );
    if (i === 4)
      images.push(
        image("verte-detail", "Détail de la rivière de résine verte"),
      );
    return {
      id: id(i),
      category,
      slug,
      name,
      status: "publie",
      config: {
        description,
        wood: "Noyer massif",
        shape,
        finish,
        reference,
        finishes: [
          finish,
          finish === "Noyer seul" ? "Résine transparente" : "Noyer seul",
        ],
        images,
        prices: [
          {
            finish,
            dims: reference,
            min: min * 100,
            max: max * 100,
            demo: true,
          },
        ],
        duo: i === 0 ? id(6) : i === 6 ? id(0) : null,
        related: [id(i === 0 ? 2 : i === 3 ? 4 : 3)],
      },
    };
  },
);
