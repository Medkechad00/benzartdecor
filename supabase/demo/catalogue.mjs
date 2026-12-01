const rows = [
  [
    "ronde-fumee",
    "Ronde fumée",
    "tables-basses",
    "ronde",
    "Résine fumée",
    "Une bande de résine fumée traverse le plateau rond entre deux parties en noyer. Choisissez le diamètre selon l’espace disponible devant votre canapé.",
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
    "La résine transparente prolonge le plateau autour du bois. La vue de détail permet de suivre la courbe du noyer sous la surface.",
    { longueur: 220, largeur: 100, hauteur: 75 },
    17000,
    21000,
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
    "Les contours du plateau suivent ceux du bois. De près, les veines se prolongent jusqu’aux rives, dont le dessin change avec chaque pièce de noyer.",
    { longueur: 200, largeur: 95, hauteur: 75 },
    14000,
    17000,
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
// Les plages et parts variables suivantes sont réservées à la recette locale.
const sizing = {
  "ronde-fumee": [
    { diametre: 55, hauteur: 35 },
    { diametre: 105, hauteur: 50 },
    58,
  ],
  "cadre-geometrique": [
    { cote: 60, hauteur: 35 },
    { cote: 105, hauteur: 50 },
    62,
  ],
  "riviere-fumee": [
    { longueur: 85, largeur: 45, hauteur: 35 },
    { longueur: 140, largeur: 80, hauteur: 50 },
    65,
  ],
  "rive-transparente": [
    { longueur: 170, largeur: 80, hauteur: 70 },
    { longueur: 270, largeur: 120, hauteur: 80 },
    77,
  ],
  "riviere-verte": [
    { longueur: 140, largeur: 75, hauteur: 70 },
    { longueur: 230, largeur: 110, hauteur: 80 },
    72,
  ],
  "bords-naturels": [
    { longueur: 155, largeur: 75, hauteur: 70 },
    { longueur: 250, largeur: 115, hauteur: 80 },
    60,
  ],
  "ronde-en-noyer": [
    { diametre: 90, hauteur: 70 },
    { diametre: 150, hauteur: 80 },
    65,
  ],
};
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
    const [from, to, variablePercent] = sizing[slug];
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
            sizeRule: { from, to, variablePercent },
          },
        ],
        duo: null,
        related: [id(i === 0 ? 2 : i === 3 ? 4 : 3)],
      },
    };
  },
);

// Textes et tarifs fictifs réservés au catalogue de revue.
const translations = [
  [
    "Round walnut coffee table with smoky resin",
    "طاولة قهوة مستديرة من الجوز والراتنج الدخاني",
    "A band of smoky resin crosses the walnut top. Choose the diameter to suit the space in front of your sofa.",
    "يمتد شريط من الراتنج الدخاني وسط سطح الجوز المستدير. اختر القطر المناسب للمساحة أمام الأريكة.",
  ],
  [
    "Square walnut coffee table",
    "طاولة قهوة مربعة من الجوز",
    "Walnut boards frame a green resin centre in this square top.",
    "يحيط إطار هندسي من خشب الجوز بمركز من الراتنج الأخضر في هذا السطح المربّع.",
  ],
  [
    "Rectangular smoky river coffee table",
    "طاولة قهوة مستطيلة بنهر دخاني",
    "Two walnut edges frame a channel of smoky resin along a rectangular top.",
    "تحدّ حافتان من الجوز شريطاً من الراتنج الدخاني على طول السطح المستطيل.",
  ],
  [
    "Walnut dining table with clear resin",
    "طاولة طعام من الجوز والراتنج الشفاف",
    "Clear resin extends the edges of the walnut. Look through the surface to follow the curve of the wood.",
    "يمتد الراتنج الشفاف حول الجوز لتظهر انحناءات الخشب من خلال سطح الطاولة.",
  ],
  [
    "Walnut dining table with green resin",
    "طاولة طعام من الجوز والراتنج الأخضر",
    "A green resin river follows the natural edges of two walnut boards from end to end.",
    "يتبع نهر من الراتنج الأخضر حافتي لوحين من الجوز على طول الطاولة.",
  ],
  [
    "Live-edge walnut dining table",
    "طاولة طعام من خشب الجوز بحواف طبيعية",
    "The edge follows the outline of the wood. The grain and contours vary from one piece to the next.",
    "تتبع الحافة شكل الخشب، وتختلف العروق والانحناءات من قطعة إلى أخرى.",
  ],
  [
    "Round walnut dining table",
    "طاولة طعام دائرية من الجوز",
    "Dark resin contrasts with the grain on this circular dining table.",
    "تُبرز الأجزاء الداكنة من الراتنج عروق الجوز على سطح طاولة الطعام الدائرية.",
  ],
];
const finishes = {
  "Noyer seul": ["Natural walnut", "جوز طبيعي"],
  "Résine transparente": ["Clear resin", "راتنج شفاف"],
  "Résine fumée": ["Smoky resin", "راتنج دخاني"],
  "Résine verte": ["Green resin", "راتنج أخضر"],
};
const detailAlts = {
  "rive-detail.webp": [
    "Close view of the clear edge surrounding the walnut",
    "تفصيل للحافة الشفافة حول خشب الجوز",
  ],
  "rive-face.webp": [
    "Dining table, chairs and base seen from the front",
    "الطاولة مع الكراسي والقاعدة من الأمام",
  ],
  "verte-detail.webp": [
    "Green resin between the two walnut boards",
    "تفصيل للراتنج الأخضر بين لوحي الجوز",
  ],
};
models.forEach((m, i) => {
  m.config.translations = Object.fromEntries(
    ["en", "ar"].map((l, k) => [
      l,
      {
        title: translations[i][k],
        description: translations[i][k + 2],
        wood: ["Solid walnut", "خشب الجوز الصلب"][k],
        finishes: Object.fromEntries(
          m.config.finishes.map((f) => [f, finishes[f][k]]),
        ),
        alts: Object.fromEntries(
          m.config.images.map((im) => [
            im.path,
            detailAlts[im.path]?.[k] ?? translations[i][k],
          ]),
        ),
      },
    ]),
  );
  if (m.slug === "ronde-fumee")
    m.config.prices.push({
      finish: m.config.finish,
      dims: { ...m.config.reference, diametre: 85 },
      min: 290000,
      max: 350000,
      demo: true,
    });
});
