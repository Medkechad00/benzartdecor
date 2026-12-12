import type { Language } from "./languages";
import type { GuideId } from "./guides";

export type EditorialSection = {
  id: string;
  title: string;
  paragraphs: string[];
  items?: { title: string; text: string }[];
  links?: { label: string; href: string }[];
};
export type EditorialNext = { title: string; text: string; action: string };
export type GuidePageCopy = {
  label: string;
  title: string;
  meta: string;
  intro: string;
  sections: EditorialSection[];
  comparison?: {
    title: string;
    intro: string;
    columns: [{ title: string; body: string; caption: string }, { title: string; body: string; caption: string }];
    note: string;
  };
  next: EditorialNext;
};
export type WorkshopPageCopy = Omit<GuidePageCopy, "comparison">;
type EditorialLocaleCopy = {
  guides: Record<GuideId, GuidePageCopy>;
  workshop: WorkshopPageCopy;
  collectionInvitations: Record<"dining" | "coffee", { text: string; action: string }>;
  ui: {
    comparisonDimensions: string;
    viewModel: string;
    deliveryAction: string;
    materialAction: string;
    budgetAction: string;
    diningAction: string;
    coffeeAction: string;
  };
};

export const editorialPagesCopy: Record<Language, EditorialLocaleCopy> = {
  "fr": {
    "collectionInvitations": {
      "dining": {
        "text": "Vous hésitez entre deux longueurs de table ? Voyez comment tenir compte du nombre de convives, de vos chaises et de la place pour circuler derrière elles.",
        "action": "Choisir les dimensions de ma table à manger"
      },
      "coffee": {
        "text": "Quelle taille de table basse conviendrait à votre canapé ? Repérez la longueur, la hauteur et l’espace à garder pour circuler.",
        "action": "Choisir les dimensions de ma table basse"
      }
    },
    "ui": {
      "comparisonDimensions": "Dimensions à comparer sur les fiches",
      "viewModel": "Voir le modèle",
      "deliveryAction": "Consulter les modalités de livraison",
      "materialAction": "Comparer le noyer naturel et la résine",
      "budgetAction": "Préparer mon budget",
      "diningAction": "Voir les tables à manger",
      "coffeeAction": "Voir les tables basses"
    },
    "guides": {
      "budget": {
        "label": "Guide budget",
        "title": "Quel budget prévoir pour une table à manger en noyer sur mesure au Maroc ?",
        "meta": "Comparez deux plateaux aux mêmes dimensions et comprenez ce qui entre dans le devis d’une table en noyer sur mesure, hors livraison.",
        "intro": "Le budget dépend du format, du dessin du plateau et de la finition. Pour le chiffrer, choisissez des dimensions, consultez l’estimation disponible sur la fiche puis faites confirmer le prix et la livraison dans le devis de l’atelier.",
        "comparison": {
          "title": "Deux plateaux, un même format à comparer",
          "intro": "Sur Bords naturels et Rive transparente, retenez la même longueur, la même largeur et la même hauteur. Vous pourrez alors comparer les estimations disponibles sans confondre un changement de dimensions avec un changement de finition.",
          "columns": [
            {
              "title": "Le bois jusqu’au bord",
              "body": "Sur Bords naturels, le veinage se prolonge jusqu’au contour irrégulier du noyer. Le choix du plateau et le travail de ses rives donnent à la table son dessin.",
              "caption": "Bords naturels : observez le contour du bois et la place qu’il prend dans le plateau."
            },
            {
              "title": "Une rive prolongée par la résine",
              "body": "Sur Rive transparente, la résine laisse voir les courbes du bois sous la surface. Sa place dans le plateau et la complexité du dessin font partie du travail à chiffrer.",
              "caption": "Rive transparente : suivez la jonction entre le noyer et la partie transparente."
            }
          ],
          "note": "Les photos montrent deux exemplaires du catalogue, pas deux tables photographiées à la même échelle. Les dimensions de comparaison se règlent sur leurs fiches. Un écart de prix ne se déduit pas des photos."
        },
        "sections": [
          {
            "id": "cost",
            "title": "Ce qui fait varier le devis",
            "paragraphs": [
              "Le format du plateau, la complexité de son dessin et le type de résine influencent le travail à prévoir. Précisez aussi le piètement souhaité : l’atelier confirme avec vous la configuration à chiffrer.",
              "Si vous hésitez entre deux finitions, demandez une comparaison pour le même format et la même destination. Vous saurez ce qui change dans la table et ce qui relève du transport."
            ]
          },
          {
            "id": "quote",
            "title": "De l’estimation au prix confirmé",
            "paragraphs": [
              "Lorsqu’elle est disponible, l’estimation de la fiche est exprimée en MAD pour la configuration choisie, hors livraison. Si votre combinaison n’a pas d’estimation, demandez son chiffrage à l’atelier.",
              "Le devis PDF confirme les dimensions, la finition, le prix de la table, les frais et les modalités de livraison. La fabrication commence après votre acceptation et la réception de l’acompte. Au Maroc, comptez habituellement 4 à 5 semaines à partir de cet acompte ; à l’international, le coût et le délai figurent au devis."
            ]
          },
          {
            "id": "compare-quotes",
            "title": "Comparez deux devis sur les mêmes bases",
            "paragraphs": [
              "Reprenez la même longueur, la même largeur et la même hauteur sur Bords naturels et Rive transparente. Gardez aussi le même piètement souhaité et la même adresse de livraison. Demandez que le plateau, la finition et le transport soient identifiables dans chaque proposition.",
              "Comparez ensuite ce qui change réellement : le contour du bois, la place de la résine et les choix confirmés par l’atelier. Une fourchette affichée n’est pas le prix d’une table différente, ni un tarif de livraison."
            ]
          }
        ],
        "next": {
          "title": "Comparez avec vos dimensions",
          "text": "Ouvrez le plateau qui vous plaît, renseignez le format envisagé et consultez son estimation lorsqu’elle est disponible. Votre demande de devis reprendra ces choix.",
          "action": "Voir les tables à manger"
        }
      },
      "guide": {
        "label": "Dimensions d’une table à manger",
        "title": "Table à manger pour huit personnes : quelle longueur avec vos chaises ?",
        "meta": "Mesurez vos chaises, l’emplacement du plateau et le passage derrière les assises pour choisir une table à manger adaptée à votre pièce.",
        "intro": "Pour huit personnes, une longueur seule ne suffit pas : il faut vérifier la largeur de vos chaises, l’espace entre les pieds et le recul derrière les assises. Essayez trois places de chaque côté et une à chaque extrémité, puis mesurez ce que cette disposition demande dans votre pièce.",
        "sections": [
          {
            "id": "measure",
            "title": "Commencez par vos convives et vos chaises",
            "paragraphs": [
              "Notez le nombre de personnes au quotidien et quand vous recevez. Si vous êtes quatre en semaine et huit pour les grands repas, indiquez les deux usages. Précisez si quelqu’un doit s’asseoir à chaque extrémité."
            ],
            "items": [
              {
                "title": "La largeur des chaises",
                "text": "Mesurez leur largeur extérieure, accoudoirs compris. Disposez-les côte à côte avec l’espacement dans lequel vous êtes à l’aise."
              },
              {
                "title": "L’emplacement disponible",
                "text": "Mesurez l’espace entre les murs et les meubles. Repérez les portes, les tiroirs et les passages qui doivent rester utilisables."
              },
              {
                "title": "Le piètement du modèle",
                "text": "Vérifiez l’espace entre les pieds et la place des jambes en bout de table. Deux plateaux de même longueur peuvent offrir des places différentes."
              }
            ]
          },
          {
            "id": "eight-seats",
            "title": "Testez une disposition de huit places",
            "paragraphs": [
              "Pour une disposition de trois chaises par grand côté et une à chaque bout, installez d’abord trois de vos chaises côte à côte. Exemple de calcul : trois chaises de 58 cm de large, avec deux espaces de 6 cm entre elles, occupent 186 cm. Ce sont des mesures d’essai, pas les dimensions d’un modèle Benzart ni une garantie de huit places.",
              "Comparez cette largeur à l’ouverture utile entre les pieds du modèle envisagé, puis essayez les deux places en bout de table. Vérifiez que les jambes ne rencontrent pas le piètement et que les accoudoirs passent sous le plateau. La longueur finale dépend aussi de ces points : faites valider le croquis et les mesures par l’atelier."
            ]
          },
          {
            "id": "layout",
            "title": "Tracez le plateau, puis essayez de circuler",
            "paragraphs": [
              "Marquez les quatre coins du plateau au sol avec du ruban de masquage. Placez vos chaises, asseyez-vous et reculez-les comme pour quitter la table. Demandez à quelqu’un de passer derrière vous, puis ouvrez le buffet et les portes proches.",
              "Pour une table ronde, marquez le centre et reportez la moitié du diamètre envisagé de chaque côté. Testez surtout le passage le plus étroit. La mesure à transmettre à l’atelier est le diamètre complet.",
              "Si vous hésitez entre deux longueurs, tracez les deux formats et refaites le même essai. Gardez celui qui permet réellement l’usage souhaité, pas seulement celui qui entre dans la pièce."
            ]
          },
          {
            "id": "chairs",
            "title": "Vérifiez aussi la hauteur",
            "paragraphs": [
              "Relevez la hauteur de l’assise et des accoudoirs si vos chaises en ont. L’espace sous le plateau et la position de la structure comptent pour glisser la chaise et s’installer. Transmettez ces mesures avec le modèle choisi afin de vérifier leur compatibilité avec l’atelier."
            ]
          },
          {
            "id": "checklist",
            "title": "Les mesures à garder pour votre projet",
            "paragraphs": [
              "Une photo d’ensemble ou un croquis avec les mesures aide à comprendre les passages. Conservez ces informations avant de revenir au modèle."
            ],
            "items": [
              {
                "title": "Votre usage",
                "text": "Nombre de convives habituel et occasionnel, avec ou sans places aux extrémités."
              },
              {
                "title": "Votre format",
                "text": "Longueur, largeur et hauteur souhaitées, ou diamètre pour une table ronde."
              },
              {
                "title": "Vos contraintes",
                "text": "Largeur et hauteur des chaises, recul essayé derrière elles, portes ou meubles proches."
              }
            ]
          }
        ],
        "next": {
          "title": "Essayez ce format sur une table",
          "text": "Revenez au modèle consulté pour ajuster ses dimensions, ou choisissez-en un dans la collection. Les mesures relevées vous aideront à présenter un projet précis à l’atelier.",
          "action": "Voir les tables à manger"
        }
      },
      "coffeeGuide": {
        "label": "Dimensions d’une table basse",
        "title": "Quelle table basse devant votre canapé ?",
        "meta": "Repérez la longueur, la hauteur d’assise et les passages autour du canapé pour choisir les dimensions de votre table basse.",
        "intro": "Partez de la hauteur de votre assise et de l’espace libre devant le canapé. La bonne table reste à portée de main, vous laisse vous lever et préserve les trajets du salon : un gabarit au sol et un essai de hauteur permettent de vérifier ces trois points.",
        "sections": [
          {
            "id": "measure",
            "title": "Mesurez autour du canapé",
            "paragraphs": [
              "Prenez comme point de départ la partie du canapé depuis laquelle vous utiliserez la table. Avec une méridienne, repérez aussi l’espace libre devant les jambes."
            ],
            "items": [
              {
                "title": "La longueur disponible",
                "text": "Mesurez devant les assises et entre les meubles voisins. Notez où commence le passage vers une porte ou un fauteuil."
              },
              {
                "title": "La hauteur de l’assise",
                "text": "Mesurez du sol au dessus du coussin. Cette référence vous permettra d’essayer une hauteur de plateau accessible en position assise."
              },
              {
                "title": "Les trajets dans le salon",
                "text": "Repérez le chemin que vous prenez pour vous asseoir, vous lever et traverser la pièce. Gardez-le présent pendant l’essai."
              }
            ]
          },
          {
            "id": "height",
            "title": "Essayez la hauteur depuis l’assise",
            "paragraphs": [
              "Posez un carton stable à la hauteur envisagée et essayez d’y déposer un livre en restant assis. Vérifiez la portée de la main et la place pour les genoux. Cet essai donne une référence plus utile que la seule hauteur d’un modèle photographié.",
              "Si plusieurs personnes utilisent le canapé, faites l’essai depuis leurs places habituelles. Ajustez le format au geste que vous attendez de la table : poser un verre près de soi, partager un plateau ou garder des livres à portée de main."
            ]
          },
          {
            "id": "checklist",
            "title": "Gardez vos repères pour la fiche modèle",
            "paragraphs": [
              "Notez les mesures qui ont fonctionné pendant l’essai. Une photo du canapé avec le gabarit aide l’atelier à comprendre l’emplacement."
            ],
            "items": [
              {
                "title": "Le plateau",
                "text": "Longueur et largeur, ou diamètre complet, avec la hauteur souhaitée."
              },
              {
                "title": "Le canapé",
                "text": "Hauteur de l’assise et place de la méridienne s’il y en a une."
              },
              {
                "title": "Le passage",
                "text": "Espace essayé pour se lever et circuler ; pour un duo, emplacement de chacune des tables."
              }
            ]
          },
          {
            "id": "layout",
            "title": "Dessinez la table à sa place",
            "paragraphs": [
              "Marquez la longueur et la largeur au sol avec du ruban de masquage. Pour une table ronde, préparez un gabarit en carton au diamètre envisagé. Asseyez-vous à plusieurs places, tendez la main vers le plateau, puis levez-vous et faites le tour.",
              "Un plateau rond supprime les angles, mais son diamètre doit lui aussi laisser du passage. Pour un duo, essayez les deux gabarits ensemble puis séparés, notamment près du fauteuil où la petite table sera utilisée."
            ]
          }
        ],
        "next": {
          "title": "Choisissez une table pour cet emplacement",
          "text": "Revenez à votre modèle pour renseigner les dimensions essayées, ou comparez les formes de la collection. Vous pourrez ensuite transmettre vos choix à l’atelier.",
          "action": "Voir les tables basses"
        }
      },
      "material": {
        "label": "Choix du plateau",
        "title": "Noyer naturel ou table rivière : quel plateau pour votre salle à manger ?",
        "meta": "Comparez les bords naturels du noyer et la résine transparente, puis choisissez le dessin de plateau à discuter avec l’atelier.",
        "intro": "Choisissez d’abord la place que vous souhaitez donner au bois et à la résine. Sur Bords naturels, le contour du noyer dessine la silhouette ; sur Rive transparente, il reste visible à l’intérieur d’une surface prolongée par la résine.",
        "comparison": {
          "title": "Regardez où le bois rencontre le bord",
          "intro": "Observez d’abord la silhouette de la table, puis suivez la rive du noyer. C’est là que les deux dessins se distinguent le plus clairement.",
          "columns": [
            {
              "title": "Bords naturels",
              "body": "Le contour du plateau suit celui du bois. Les veines conduisent le regard jusqu’aux rives irrégulières : leur dessin reste visible dans la silhouette de la table.",
              "caption": "Le veinage se prolonge jusqu’à la limite naturelle du noyer."
            },
            {
              "title": "Rive transparente",
              "body": "La résine prolonge le plateau autour du noyer. Le contour du bois se lit à l’intérieur de la surface, avec des zones transparentes qui laissent passer la lumière.",
              "caption": "La limite entre le bois et la résine devient un motif du plateau."
            }
          ],
          "note": "Ces photos montrent la finition des exemplaires présentés. Elles servent à choisir une direction, pas à promettre un veinage identique pour une nouvelle table."
        },
        "sections": [
          {
            "id": "grain",
            "title": "Un dessin propre à chaque plateau",
            "paragraphs": [
              "Les veines, les nuances et les contours changent d’une pièce de noyer à l’autre. Une photo de détail permet de voir ces différences ; une vue de la table entière montre la place qu’elles prennent dans l’ensemble.",
              "Une résine transparente, fumée ou colorée modifie le contraste avec le bois. Partez des finitions réellement proposées sur la fiche du modèle et précisez celle qui vous intéresse lors de l’échange avec l’atelier."
            ]
          },
          {
            "id": "choice",
            "title": "Choisissez le dessin, puis comparez le format",
            "paragraphs": [
              "Regardez les photos avec les éléments de votre pièce en tête : teinte du sol, chaises et lumière autour de la table. Vous pouvez transmettre une photo de cet emplacement pour expliquer ce que vous souhaitez associer.",
              "Pour comparer les budgets, conservez la même longueur, la même largeur et la même hauteur. Le devis PDF confirmera la finition retenue et le prix ; les photos seules ne permettent pas de déduire un supplément pour la résine."
            ]
          }
        ],
        "next": {
          "title": "Retrouvez le plateau qui vous plaît",
          "text": "Ouvrez sa fiche pour regarder les autres vues et choisir vos dimensions. Vous pourrez préciser la finition souhaitée dans votre demande à l’atelier.",
          "action": "Voir les tables à manger"
        }
      },
      "abroad": {
        "label": "Commander depuis l’étranger",
        "title": "Commander une table au Maroc depuis l’étranger",
        "meta": "Préparez une commande à distance : livraison à un proche au Maroc ou expédition internationale, mesures et informations nécessaires avant le devis.",
        "intro": "Vous pouvez choisir une table depuis l’étranger pour une adresse au Maroc, ou la faire expédier hors du Maroc. Le modèle et les dimensions se préparent à distance ; la destination détermine ensuite les informations de réception et le transport à confirmer dans le devis.",
        "sections": [
          {
            "id": "morocco",
            "title": "Faire livrer une adresse au Maroc",
            "paragraphs": [
              "Indiquez le modèle, les dimensions envisagées et la ville où la table sera installée. Si un proche la réceptionne, convenez avec l’atelier de la personne à contacter sur place et des coordonnées utiles à la remise.",
              "Préparez aussi les informations d’accès au logement. Le devis précise les frais et les modalités de livraison. Pour une destination au Maroc, le délai habituel est de 4 à 5 semaines entre la réception de l’acompte et la livraison ; le calendrier de votre projet se confirme avec l’atelier."
            ]
          },
          {
            "id": "international",
            "title": "Recevoir la table hors du Maroc",
            "paragraphs": [
              "Donnez le pays, la ville et le code postal de destination, ainsi que le format et la finition souhaités. Ces informations permettent d’étudier le transport de la table choisie.",
              "Le coût du transport et son délai se précisent selon la destination, avant votre acceptation du devis. Faites confirmer les prestations incluses et les éventuels frais à destination ; le délai habituel annoncé pour une livraison au Maroc ne s’applique pas automatiquement à une expédition internationale."
            ]
          },
          {
            "id": "checklist",
            "title": "Préparez un message qui situe votre projet",
            "paragraphs": [
              "Commencez par ces éléments. Vous pourrez compléter les détails d’accès et de réception lors de l’échange avec l’atelier."
            ],
            "items": [
              {
                "title": "La table",
                "text": "Nom du modèle ou photo d’inspiration, longueur, largeur et hauteur, ou diamètre, puis finition envisagée."
              },
              {
                "title": "La destination réelle",
                "text": "Adresse au Maroc ou pays de livraison hors Maroc. Distinguez votre lieu de résidence de l’adresse où la table sera reçue."
              },
              {
                "title": "La réception",
                "text": "Personne qui réceptionne, coordonnées à convenir avec elle et contraintes connues : étage, ascenseur, escaliers ou passage étroit."
              }
            ]
          },
          {
            "id": "confirmation",
            "title": "Ce que le devis doit vous permettre de vérifier",
            "paragraphs": [
              "Vérifiez les dimensions, la finition, le prix de la table, les frais et les modalités de livraison avant d’accepter le devis PDF. L’estimation affichée sur une fiche est en MAD, hors livraison.",
              "La fabrication commence après acceptation du devis et réception de l’acompte. Le premier échange sert à préciser le projet ; il ne déclenche pas la fabrication."
            ]
          }
        ],
        "next": {
          "title": "Commencez par la table et sa destination",
          "text": "Choisissez un modèle pour préciser ses dimensions. Lors de votre demande, indiquez si la réception aura lieu au Maroc ou à l’étranger ; l’atelier pourra préparer les modalités correspondant à votre projet.",
          "action": "Choisir ma table à manger"
        }
      }
    },
    "workshop": {
      "label": "L’atelier",
      "title": "Des tables en noyer fabriquées à Marrakech",
      "meta": "Découvrez l’atelier Benzart Decor à Marrakech, le travail du noyer et les choix à préciser pour votre table, du premier échange à la livraison.",
      "intro": "Chez Benzart Decor, nous fabriquons votre table dans notre atelier à Marrakech. Le projet commence par un modèle ou une idée, puis se précise avec vos dimensions, le dessin du plateau et la finition choisie.",
      "sections": [
        {
          "id": "identity",
          "title": "Un atelier avec qui préparer votre table",
          "paragraphs": [
            "Mohamed et Mehdi suivent les demandes et les échanges autour de votre projet. Mehdi Elmoudden exerce sous le nom Benzart Decor et vous adresse le devis qui formalise la commande.",
            "Vous pouvez préparer votre table à distance en partageant vos mesures et vos photos. Les visites de l’atelier, route de l’Ourika à Marrakech, se prévoient sur rendez-vous."
          ]
        },
        {
          "id": "wood",
          "title": "Le dessin commence avec le noyer",
          "paragraphs": [
            "Le veinage et les contours du noyer orientent la composition du plateau. Sur ce détail de Rive transparente, la résine laisse voir les courbes du bois et les différences de teinte près de sa rive.",
            "D’un modèle à l’autre, le contour reste apparent ou se prolonge dans la résine. Les veines et les nuances varient avec chaque pièce de noyer : les photos permettent de comprendre le dessin, tandis que les choix de votre table se précisent avec l’atelier."
          ]
        },
        {
          "id": "choices",
          "title": "Ce que vous pouvez choisir",
          "paragraphs": [
            "Partez d’une table du catalogue ou présentez une inspiration. Nous discutons ensemble des choix à retenir avant de préparer le devis."
          ],
          "items": [
            {
              "title": "La forme et les dimensions",
              "text": "Longueur, largeur, hauteur ou diamètre : votre pièce, vos assises et l’usage attendu orientent le format."
            },
            {
              "title": "Le plateau et sa finition",
              "text": "Bords naturels, résine transparente, fumée ou colorée : indiquez le modèle et la finition qui vous intéressent."
            },
            {
              "title": "Le piètement",
              "text": "Nous le précisons avec vous en tenant compte du dessin de la table et de l’espace nécessaire aux jambes et aux chaises."
            }
          ]
        },
        {
          "id": "finished",
          "title": "Du bois au plateau fini",
          "paragraphs": [
            "Sur Rive transparente, la vue d’ensemble montre comment le noyer et la résine composent le plateau au-dessus du piètement. Les détails permettent ensuite de suivre les courbes du bois. Les fiches du catalogue réunissent les vues disponibles et les dimensions personnalisables."
          ]
        },
        {
          "id": "order",
          "title": "Une commande définie avant la fabrication",
          "paragraphs": [],
          "items": [
            {
              "title": "Préciser le projet et le devis",
              "text": "Nous convenons des dimensions, de la finition, du piètement et de la destination. Le devis PDF envoyé sur WhatsApp détaille le prix de la table, les frais de livraison et les modalités de commande."
            },
            {
              "title": "Accepter le devis et verser l’acompte",
              "text": "Après votre acceptation du devis, la fabrication commence à réception de l’acompte de {{depositRate}} du total convenu, frais de livraison compris."
            },
            {
              "title": "Suivre la fabrication",
              "text": "Nous vous donnons des nouvelles de l’atelier chaque semaine. Les {{balanceRate}} restants sont réglés avant la livraison, organisée avec vous."
            }
          ]
        },
        {
          "id": "delivery",
          "title": "Préparer l’arrivée de la table",
          "paragraphs": [
            "{{moroccoTiming}} À Marrakech, nous pouvons assurer le montage. Dans les autres villes, nous pouvons vous guider à distance, ou vous pouvez faire appel à votre artisan.",
            "Pour une destination internationale, le devis précise le coût et le délai du transport. Indiquez la ville de livraison dès le premier échange pour préparer ces modalités avec l’atelier."
          ]
        }
      ],
      "next": {
        "title": "Présentez-nous votre projet",
        "text": "Partagez le nom d’un modèle, une photo d’inspiration ou un croquis. Ajoutez les dimensions envisagées et la ville de livraison ; si le format reste à définir, une photo de la pièce et vos premières mesures suffisent pour commencer l’échange.",
        "action": "Présenter mon projet"
      }
    }
  },
  "en": {
    "collectionInvitations": {
      "dining": {
        "text": "Choosing between two table lengths? See how to allow for your guests, your chairs and the space to walk behind them.",
        "action": "Choose my dining table dimensions"
      },
      "coffee": {
        "text": "What size coffee table would suit your sofa? Work out the length, height and space you need to move around it.",
        "action": "Choose my coffee table dimensions"
      }
    },
    "ui": {
      "comparisonDimensions": "Dimensions to compare on the model pages",
      "viewModel": "View table",
      "deliveryAction": "See delivery details",
      "materialAction": "Compare natural walnut and resin",
      "budgetAction": "Plan my budget",
      "diningAction": "Browse dining tables",
      "coffeeAction": "Browse coffee tables"
    },
    "guides": {
      "budget": {
        "label": "Budget guide",
        "title": "What should you budget for a custom walnut dining table in Morocco?",
        "meta": "Compare two tops at the same dimensions and understand what goes into a custom walnut table quote, excluding delivery.",
        "intro": "The budget depends on the size, tabletop design and finish. Choose your dimensions, check any estimate available on the model page, then have the workshop confirm the price and delivery in your quote.",
        "comparison": {
          "title": "Two tops, one size to compare",
          "intro": "Use the same length, width and height for Bords naturels and Rive transparente. You can then compare any available estimates without confusing a change in size with a change in finish.",
          "columns": [
            {
              "title": "Walnut right to the edge",
              "body": "On Bords naturels, the grain runs to the irregular outline of the walnut. The choice of slab and the work on its edges shape the design.",
              "caption": "Bords naturels: look at the wood’s outline and how much of the top it occupies."
            },
            {
              "title": "An edge extended with resin",
              "body": "On Rive transparente, clear resin reveals the curves of the wood beneath the surface. Its position within the top and the complexity of the design are part of the work to be quoted.",
              "caption": "Rive transparente: follow the join between the walnut and the clear section."
            }
          ],
          "note": "The photos show two catalogue examples, not two tables photographed to the same scale. Set matching dimensions on their model pages. A price difference cannot be inferred from the photos."
        },
        "sections": [
          {
            "id": "cost",
            "title": "What affects the quote",
            "paragraphs": [
              "The size of the top, the complexity of its design and the type of resin affect the work involved. Mention the base you have in mind too: the workshop will confirm the configuration to price with you.",
              "If you are considering two finishes, ask to compare them at the same size and for the same destination. This separates changes to the table from delivery costs."
            ]
          },
          {
            "id": "quote",
            "title": "From an estimate to a confirmed price",
            "paragraphs": [
              "Where available, the model page shows an estimate in MAD for your chosen configuration, excluding delivery. If your combination has no estimate, ask the workshop to price it.",
              "Your PDF quote confirms the dimensions, finish, table price, delivery costs and arrangements. Production starts after you accept the quote and we receive the deposit. In Morocco, allow 4 to 5 weeks from that payment to delivery; international shipping costs and timing are set out in the quote."
            ]
          },
          {
            "id": "compare-quotes",
            "title": "Compare quotes on the same basis",
            "paragraphs": [
              "Use the same length, width and height for Bords naturels and Rive transparente. Keep the requested base and delivery address the same too. Ask for the tabletop, finish and transport to be identifiable in each proposal.",
              "Then compare the actual differences: the wood’s outline, the amount of resin in the design and the choices confirmed by the workshop. A displayed estimate is not a price for a different table or a delivery tariff."
            ]
          }
        ],
        "next": {
          "title": "Compare using your dimensions",
          "text": "Open the design you prefer, enter the size you have in mind and check its estimate where available. Your quote request will include those choices.",
          "action": "Browse dining tables"
        }
      },
      "guide": {
        "label": "Dining table dimensions",
        "title": "A dining table for eight: what length works with your chairs?",
        "meta": "Measure your chairs, mark out the tabletop and test the space behind the seats to choose a dining table that fits your room.",
        "intro": "For eight people, length alone is not enough: check your chair widths, the space between the table legs and the room behind the seats. Try three places on each side and one at each end, then measure what that arrangement needs in your room.",
        "sections": [
          {
            "id": "measure",
            "title": "Start with your guests and chairs",
            "paragraphs": [
              "Note how many people sit down each day and when you have guests. If there are four of you during the week and eight for larger meals, tell us both. Include whether you need a seat at each end."
            ],
            "items": [
              {
                "title": "Chair width",
                "text": "Measure the outside width, including armrests. Arrange the chairs side by side with the spacing you find comfortable."
              },
              {
                "title": "Available space",
                "text": "Measure between walls and furniture. Note any doors, drawers and routes that need to stay clear."
              },
              {
                "title": "The table base",
                "text": "Check the distance between the legs and the legroom at each end. Two tops of equal length can offer different usable seating space."
              }
            ]
          },
          {
            "id": "eight-seats",
            "title": "Test an eight-seat arrangement",
            "paragraphs": [
              "For three chairs along each side and one at each end, first place three of your own chairs side by side. As an example, three chairs measuring 58 cm across, with two 6 cm gaps between them, take up 186 cm. These are test measurements, not the dimensions of a Benzart model or a guarantee of eight seats.",
              "Compare that width with the clear opening between the legs of the model you are considering, then try the two end seats. Check legroom and whether the armrests fit beneath the tabletop. These points also affect the final table length: ask the workshop to check your sketch and measurements."
            ]
          },
          {
            "id": "layout",
            "title": "Mark out the top and try walking around it",
            "paragraphs": [
              "Mark the four corners on the floor with masking tape. Put your chairs in place, sit down and pull them back as you would to leave the table. Ask someone to walk behind you, then open nearby cupboard doors and room doors.",
              "For a round table, mark the centre and measure half the proposed diameter in each direction. Test the narrowest passage in particular. Give the workshop the full diameter.",
              "If you are deciding between two lengths, mark both and repeat the same test. Keep the size that supports the way you use the room, as well as fitting within it."
            ]
          },
          {
            "id": "chairs",
            "title": "Check the height too",
            "paragraphs": [
              "Measure the seat height and any armrests. The clearance under the top and the position of the structure affect whether a chair slides in comfortably. Send these measurements with the model you prefer so the workshop can check the fit with you."
            ]
          },
          {
            "id": "checklist",
            "title": "Keep these measurements for your project",
            "paragraphs": [
              "A photo of the room or a sketch with measurements helps explain the routes around the table. Keep this information before returning to the model."
            ],
            "items": [
              {
                "title": "How you use the table",
                "text": "Everyday and occasional guest numbers, including any seats at the ends."
              },
              {
                "title": "Your proposed size",
                "text": "Length, width and height, or the full diameter for a round table."
              },
              {
                "title": "The surrounding space",
                "text": "Chair width and height, the space tested behind them, and nearby doors or furniture."
              }
            ]
          }
        ],
        "next": {
          "title": "Try this size on a table",
          "text": "Return to the model you were viewing to adjust its dimensions, or choose one from the collection. Your measurements will help you explain the project to the workshop.",
          "action": "Browse dining tables"
        }
      },
      "coffeeGuide": {
        "label": "Coffee table dimensions",
        "title": "Which coffee table works in front of your sofa?",
        "meta": "Check the sofa length, seat height and routes around it to choose the dimensions of your coffee table.",
        "intro": "Start with your seat height and the space in front of the sofa. The right table is within reach, lets you get up and keeps your usual paths clear. A floor template and a height test help you check all three.",
        "sections": [
          {
            "id": "measure",
            "title": "Measure around the sofa",
            "paragraphs": [
              "Start with the part of the sofa from which you will use the table. If it has a chaise section, check the space in front of your legs too."
            ],
            "items": [
              {
                "title": "Available length",
                "text": "Measure in front of the seats and between neighbouring furniture. Note where the route to a door or armchair begins."
              },
              {
                "title": "Seat height",
                "text": "Measure from the floor to the top of the cushion. Use this as a reference when testing a tabletop height you can reach while seated."
              },
              {
                "title": "Routes through the room",
                "text": "Notice the route you take to sit down, stand up and cross the room. Keep it clear during the test."
              }
            ]
          },
          {
            "id": "height",
            "title": "Test the height from your seat",
            "paragraphs": [
              "Place a stable box at the proposed height and try putting a book on it while seated. Check your reach and knee space. This is a more useful reference than the height of a table in a photograph alone.",
              "If several people use the sofa, test from their usual seats. Adjust the size for what you need the table to do: hold a drink nearby, share a tray or keep books within reach."
            ]
          },
          {
            "id": "checklist",
            "title": "Keep your measurements for the model page",
            "paragraphs": [
              "Write down the dimensions that worked in your test. A photo of the sofa with the template helps the workshop understand the setting."
            ],
            "items": [
              {
                "title": "The top",
                "text": "Length and width, or the full diameter, plus your preferred height."
              },
              {
                "title": "The sofa",
                "text": "Seat height and the position of any chaise section."
              },
              {
                "title": "The clearance",
                "text": "The space tested for standing up and walking past; for a pair, the position of each table."
              }
            ]
          },
          {
            "id": "layout",
            "title": "Mark the table in its intended position",
            "paragraphs": [
              "Mark out its length and width with masking tape. For a round top, make a cardboard template of the proposed diameter. Sit in several places, reach towards the top, then stand up and walk around it.",
              "A round top removes corners, but its diameter still needs to leave enough space. For a pair of tables, try both templates together and separately, including next to the armchair where you will use the smaller one."
            ]
          }
        ],
        "next": {
          "title": "Choose a table for this space",
          "text": "Return to your model to enter the dimensions you tested, or compare shapes in the collection. You can then send your choices to the workshop.",
          "action": "Browse coffee tables"
        }
      },
      "material": {
        "label": "Choosing a tabletop",
        "title": "Natural walnut or a river table: which top suits your dining room?",
        "meta": "Compare walnut’s natural edges with clear resin and choose the tabletop design to discuss with the workshop.",
        "intro": "Start with how much walnut and resin you want to see. On Bords naturels, the walnut edge defines the silhouette; on Rive transparente, the wood’s outline remains visible within a surface extended by clear resin.",
        "comparison": {
          "title": "Look at where the wood meets the edge",
          "intro": "Look at the table’s outline first, then follow the edge of the walnut. This is where the difference between the two designs is clearest.",
          "columns": [
            {
              "title": "Bords naturels",
              "body": "The outline of the top follows the timber. Its grain draws the eye to the irregular edges, which remain visible in the table’s silhouette.",
              "caption": "The grain runs all the way to the natural edge of the walnut."
            },
            {
              "title": "Rive transparente",
              "body": "Resin extends the top around the walnut. The wood’s outline sits within the surface, with transparent areas that let light through.",
              "caption": "The boundary between wood and resin becomes part of the tabletop’s design."
            }
          ],
          "note": "These photos show the finish of the examples pictured. They help you choose a direction; they do not promise identical grain in a new table."
        },
        "sections": [
          {
            "id": "grain",
            "title": "A pattern particular to each slab",
            "paragraphs": [
              "Grain, shades and contours vary from one piece of walnut to another. A close-up reveals those differences; a full view shows how they sit within the whole table.",
              "Clear, smoked or coloured resin changes the contrast with the wood. Start with the finishes offered on the model page and tell the workshop which one interests you."
            ]
          },
          {
            "id": "choice",
            "title": "Choose the design, then compare the size",
            "paragraphs": [
              "Look at the photos with your room in mind: the floor colour, chairs and light around the table. Share a photo of its intended position to explain what you want it to work with.",
              "To compare budgets, keep the length, width and height the same. Your PDF quote will confirm the chosen finish and price; the photos alone cannot establish an extra charge for resin."
            ]
          }
        ],
        "next": {
          "title": "Find the top you prefer",
          "text": "Open its model page to see the other views and choose your dimensions. You can specify the finish you have in mind in your request to the workshop.",
          "action": "Browse dining tables"
        }
      },
      "abroad": {
        "label": "Ordering from abroad",
        "title": "Ordering a table in Morocco from abroad",
        "meta": "Plan a remote order for delivery to someone in Morocco or international shipping. Prepare the measurements and destination details needed for your quote.",
        "intro": "You can choose a table from abroad for an address in Morocco, or have it shipped outside Morocco. The model and dimensions can be discussed remotely; the delivery destination determines the receiving arrangements and transport to confirm in your quote.",
        "sections": [
          {
            "id": "morocco",
            "title": "Delivery to an address in Morocco",
            "paragraphs": [
              "Send the model, proposed dimensions and the city where the table will be installed. If someone else will receive it, agree with the workshop on the local contact and the details needed for handover.",
              "Prepare the property access details as well. Your quote sets out delivery costs and arrangements. For a Moroccan destination, the usual timeframe is 4 to 5 weeks from receipt of the deposit to delivery; confirm your project’s schedule with the workshop."
            ]
          },
          {
            "id": "international",
            "title": "Receiving the table outside Morocco",
            "paragraphs": [
              "Give the destination country, city and postcode, along with the requested size and finish. These details allow the workshop to investigate transport for the table you have chosen.",
              "Shipping costs and timing depend on the destination and are specified before you accept the quote. Confirm which services are included and whether there are charges at destination; the usual Moroccan delivery timeframe does not automatically apply to an international shipment."
            ]
          },
          {
            "id": "checklist",
            "title": "Prepare a message that explains your project",
            "paragraphs": [
              "Start with these details. Access and receiving arrangements can be completed during your exchange with the workshop."
            ],
            "items": [
              {
                "title": "The table",
                "text": "Model name or inspiration photo, length, width and height, or diameter, and the finish you are considering."
              },
              {
                "title": "The actual destination",
                "text": "An address in Morocco or the destination country outside Morocco. Distinguish where you live from where the table will be received."
              },
              {
                "title": "Receiving the table",
                "text": "Who will receive it, contact details agreed with them and known constraints: floor level, lift, stairs or narrow access."
              }
            ]
          },
          {
            "id": "confirmation",
            "title": "What to check in your quote",
            "paragraphs": [
              "Check the dimensions, finish, table price, delivery charges and arrangements before accepting the PDF quote. Any estimate on a model page is in MAD and excludes delivery.",
              "Production starts after you accept the quote and the deposit is received. The first exchange helps define the project; it does not start production."
            ]
          }
        ],
        "next": {
          "title": "Start with the table and its destination",
          "text": "Choose a model to set its dimensions. In your enquiry, explain whether it will be received in Morocco or abroad so the workshop can prepare arrangements for your project.",
          "action": "Choose my dining table"
        }
      }
    },
    "workshop": {
      "label": "The workshop",
      "title": "Walnut tables made in Marrakech",
      "meta": "Explore the Benzart Decor workshop in Marrakech, the walnut and the choices behind your table, from the first conversation to delivery.",
      "intro": "At Benzart Decor, we make your table in our Marrakech workshop. Your project starts with a model or an idea, then takes shape through your measurements, the tabletop design and your chosen finish.",
      "sections": [
        {
          "id": "identity",
          "title": "A workshop to plan your table with",
          "paragraphs": [
            "Mohamed and Mehdi handle enquiries and the conversations around your project. Mehdi Elmoudden trades as Benzart Decor and sends the quote that sets out your order.",
            "You can plan your table remotely by sharing measurements and photos. Visits to the workshop on Route de l’Ourika in Marrakech are by appointment."
          ]
        },
        {
          "id": "wood",
          "title": "The design starts with the walnut",
          "paragraphs": [
            "The grain and contours of the walnut guide the composition of the top. In this detail of Rive transparente, resin reveals the curves of the wood and the changes in colour close to its edge.",
            "Depending on the model, the edge remains exposed or extends into resin. Grain and colour vary with each piece of walnut: the photos explain the design, while we work through the choices for your table together."
          ]
        },
        {
          "id": "choices",
          "title": "What you can choose",
          "paragraphs": [
            "Start with a catalogue model or show us an inspiration. We discuss the choices with you before preparing the quote."
          ],
          "items": [
            {
              "title": "Shape and dimensions",
              "text": "Length, width, height or diameter: your room, seating and intended use guide the size."
            },
            {
              "title": "Top and finish",
              "text": "Natural edges, clear, smoked or coloured resin: tell us which model and finish interest you."
            },
            {
              "title": "The base",
              "text": "We discuss it with you, taking the table’s design and the space for legs and chairs into account."
            }
          ]
        },
        {
          "id": "finished",
          "title": "From timber to a finished top",
          "paragraphs": [
            "The full view of Rive transparente shows how walnut and resin form the top above the base. The close-ups then let you follow the curves of the wood. The catalogue pages bring together the available views and customisable dimensions."
          ]
        },
        {
          "id": "order",
          "title": "An order agreed before production",
          "paragraphs": [],
          "items": [
            {
              "title": "Confirm the project and quote",
              "text": "We agree the dimensions, finish, base and destination. The PDF quote sent on WhatsApp sets out the table price, delivery costs and order arrangements."
            },
            {
              "title": "Accept the quote and pay the deposit",
              "text": "Once you accept the quote, we start making your table when we receive a deposit of {{depositRate}} of the agreed total, including delivery charges."
            },
            {
              "title": "Follow the making of your table",
              "text": "We send updates from the workshop each week. The remaining {{balanceRate}} is paid before delivery, which we arrange with you."
            }
          ]
        },
        {
          "id": "delivery",
          "title": "Plan for your table’s arrival",
          "paragraphs": [
            "{{moroccoTiming}} In Marrakech, we can assemble the table. Elsewhere in Morocco, we can guide you remotely, or you can use a craftsperson of your choice.",
            "For an international destination, the quote confirms the shipping cost and timeframe. Include the delivery city in your first message so we can plan the arrangements with you."
          ]
        }
      ],
      "next": {
        "title": "Tell us about your project",
        "text": "Share a model name, an inspiration photo or a sketch. Add your proposed dimensions and delivery city. If the size is still undecided, a photo of the room and your first measurements are enough to begin the conversation.",
        "action": "Introduce my project"
      }
    }
  },
  "ar": {
    "collectionInvitations": {
      "dining": {
        "text": "هل تتردّد بين طولين لطاولة الطعام؟ تعرّف على طريقة مراعاة عدد الجالسين وعرض الكراسي والمساحة اللازمة للمرور خلفها.",
        "action": "اختيار مقاسات طاولة الطعام"
      },
      "coffee": {
        "text": "ما حجم طاولة القهوة المناسب لأريكتك؟ حدّد الطول والارتفاع والمساحة التي تحتاجها للمرور حول الطاولة.",
        "action": "اختيار مقاسات طاولة القهوة"
      }
    },
    "ui": {
      "comparisonDimensions": "المقاسات التي تقارنها في صفحات الطاولات",
      "viewModel": "شاهد الطاولة",
      "deliveryAction": "اطّلع على تفاصيل التوصيل",
      "materialAction": "قارن الجوز الطبيعي والراتنج",
      "budgetAction": "حضّر ميزانيتك",
      "diningAction": "تصفّح طاولات الطعام",
      "coffeeAction": "تصفّح طاولات القهوة"
    },
    "guides": {
      "budget": {
        "label": "دليل الميزانية",
        "title": "ما ميزانية طاولة طعام من الجوز حسب الطلب في المغرب؟",
        "meta": "قارن سطحين بالمقاسات نفسها وتعرّف على ما يدخل في عرض سعر طاولة من الجوز حسب المقاس، من دون رسوم التوصيل.",
        "intro": "تتوقف الميزانية على المقاسات وتصميم السطح والتشطيب. اختر مقاساتك وراجع السعر التقديري المتاح في صفحة الموديل، ثم اطلب من الورشة تأكيد الثمن وتكلفة التوصيل في عرض السعر.",
        "comparison": {
          "title": "سطحان للمقارنة بالمقاس نفسه",
          "intro": "اختر الطول والعرض والارتفاع نفسها عند مقارنة موديل الحواف الطبيعية وموديل الحافة الشفافة. بذلك تستطيع مقارنة التقديرات المتاحة من دون الخلط بين تغيير المقاس وتغيير التشطيب.",
          "columns": [
            {
              "title": "الخشب حتى الحافة",
              "body": "في موديل الحواف الطبيعية، تمتد العروق حتى حدود الجوز غير المنتظمة. اختيار اللوح والعمل على حوافه يحدّدان رسم الطاولة.",
              "caption": "الحواف الطبيعية: لاحظ حدود الخشب والمساحة التي يشغلها في السطح."
            },
            {
              "title": "حافة يمتدّ فيها الراتنج",
              "body": "في موديل الحافة الشفافة، يكشف الراتنج عن انحناءات الخشب تحت السطح. موضعه وتعقيد الرسم جزء من العمل الذي يُحدَّد سعره.",
              "caption": "الحافة الشفافة: تتبّع الوصلة بين الجوز والجزء الشفاف."
            }
          ],
          "note": "تُظهر الصور قطعتين من الكتالوج، ولا تعرضهما بمقياس تصوير واحد. حدّد مقاسات المقارنة في صفحتي الطاولتين؛ لا يمكن استنتاج فرق السعر من الصور."
        },
        "sections": [
          {
            "id": "cost",
            "title": "ما الذي يؤثّر في عرض السعر؟",
            "paragraphs": [
              "تؤثّر مقاسات السطح وتعقيد رسمه ونوع الراتنج في العمل المطلوب. اذكر أيضًا القاعدة التي ترغب فيها، لتؤكّد الورشة معك مواصفات الطاولة التي سيُحدَّد سعرها.",
              "إذا كنت تقارن تشطيبين، اطلب مقارنتهما بالمقاس نفسه ولوجهة التوصيل نفسها. سيتّضح بذلك ما يتغيّر في الطاولة وما يتعلّق بتكلفة النقل."
            ]
          },
          {
            "id": "quote",
            "title": "من التقدير إلى السعر المؤكّد",
            "paragraphs": [
              "عند توفّره، يظهر التقدير في صفحة الموديل بالدرهم المغربي وفق اختياراتك ومن دون رسوم التوصيل. إذا لم يتوفّر تقدير لهذه المقاسات والتشطيب، اطلب تسعيرها من الورشة.",
              "يؤكّد عرض السعر بصيغة PDF المقاسات والتشطيب وثمن الطاولة ورسوم التوصيل وترتيباته. يبدأ التصنيع بعد موافقتك واستلام العربون. داخل المغرب، تصل الطاولة عادةً خلال ٤ إلى ٥ أسابيع من استلامه؛ وللشحن الدولي، يحدّد العرض التكلفة والمدة."
            ]
          },
          {
            "id": "compare-quotes",
            "title": "قارن عرضَي السعر على الأسس نفسها",
            "paragraphs": [
              "اعتمد الطول والعرض والارتفاع نفسها لموديلَي Bords naturels وRive transparente. وحافظ على القاعدة المطلوبة وعنوان التوصيل نفسيهما. اطلب توضيح السطح والتشطيب والنقل في كل عرض.",
              "بعد ذلك قارن ما يتغيّر فعلًا: محيط الخشب وحضور الراتنج والاختيارات التي تؤكدها الورشة. السعر التقديري المعروض لا يخصّ طاولة مختلفة ولا يشمل تعريفة التوصيل."
            ]
          }
        ],
        "next": {
          "title": "قارن باستعمال مقاساتك",
          "text": "افتح الموديل الذي تفضّله وحدّد المقاس المقترح، ثم اطّلع على التقدير عند توفّره. ستُرفق هذه الاختيارات بطلب عرض السعر.",
          "action": "تصفّح طاولات الطعام"
        }
      },
      "guide": {
        "label": "مقاسات طاولة الطعام",
        "title": "طاولة طعام لثمانية أشخاص: ما الطول المناسب لكراسيك؟",
        "meta": "قِس الكراسي وحدّد موضع السطح وجرّب المرور خلف المقاعد لاختيار طاولة طعام تناسب غرفتك.",
        "intro": "لا يكفي الطول وحده لجلوس ثمانية أشخاص؛ ينبغي التحقق من عرض الكراسي والمسافة بين أرجل الطاولة والمساحة خلف المقاعد. جرّب ثلاثة مقاعد على كل جانب ومقعدًا عند كل طرف، ثم قِس المساحة التي يحتاجها هذا الترتيب في غرفتك.",
        "sections": [
          {
            "id": "measure",
            "title": "ابدأ بعدد الجالسين والكراسي",
            "paragraphs": [
              "دوّن عدد الجالسين يوميًا وعند استقبال الضيوف. إذا كنتم أربعة خلال الأسبوع وثمانية في الوجبات الكبيرة، اذكر الاستعمالين. وضّح أيضًا إن كنت تريد مقعدًا عند كل طرف."
            ],
            "items": [
              {
                "title": "عرض الكراسي",
                "text": "قِس العرض الخارجي، بما فيه مساند الذراعين. رتّب الكراسي جنبًا إلى جنب بالتباعد الذي ترتاح معه."
              },
              {
                "title": "المساحة المتاحة",
                "text": "قِس المسافة بين الجدران والأثاث. حدّد الأبواب والأدراج والممرات التي يجب أن تبقى قابلة للاستعمال."
              },
              {
                "title": "قاعدة الموديل",
                "text": "تحقّق من المسافة بين الأرجل ومن مكان الساقين عند الطرفين. قد يتيح سطحان بالطول نفسه مساحة جلوس مختلفة."
              }
            ]
          },
          {
            "id": "eight-seats",
            "title": "جرّب ترتيبًا لثمانية مقاعد",
            "paragraphs": [
              "لترتيب ثلاثة كراسٍ على كل جانب طويل وكرسي عند كل طرف، ضع أولًا ثلاثة من كراسيك بجانب بعضها. مثال حسابي: ثلاثة كراسٍ عرض كل منها 58 سم، وبينها مسافتان قدر كل منهما 6 سم، تحتاج إلى 186 سم. هذه قياسات لتوضيح التجربة، وليست مقاسات موديل من بنزرت ديكور أو ضمانًا لثمانية مقاعد.",
              "قارن هذا العرض بالمسافة الصافية بين أرجل الموديل الذي تفكّر فيه، ثم جرّب مقعدَي الطرفين. تحقّق من مساحة الساقين وإمكانية إدخال المساند تحت السطح. تؤثر هذه التفاصيل أيضًا في الطول النهائي؛ اطلب من الورشة مراجعة الرسم والقياسات."
            ]
          },
          {
            "id": "layout",
            "title": "ارسم حدود السطح وجرّب المرور",
            "paragraphs": [
              "حدّد زوايا السطح الأربع على الأرض بشريط لاصق ورقي. ضع الكراسي واجلس، ثم اسحبها كما تفعل عند مغادرة الطاولة. اطلب من شخص المرور خلفك، وافتح أبواب الخزانة والأبواب القريبة.",
              "للطاولة المستديرة، حدّد المركز وقِس نصف القطر المقترح في كل اتجاه. جرّب المرور خصوصًا في أضيق نقطة. المقاس الذي ترسله إلى الورشة هو القطر الكامل.",
              "إذا كنت متردّدًا بين طولين، ارسم المقاسين وكرّر التجربة نفسها. اختر المقاس الذي يتيح الاستعمال المطلوب، وليس فقط الذي تتّسع له الغرفة."
            ]
          },
          {
            "id": "chairs",
            "title": "تحقّق من الارتفاع أيضًا",
            "paragraphs": [
              "قِس ارتفاع المقعد ومساند الذراعين إن وجدت. المسافة تحت السطح وموضع الهيكل يؤثّران في إدخال الكرسي والجلوس براحة. أرسل هذه المقاسات مع الموديل المختار لتراجع الورشة ملاءمتها معك."
            ]
          },
          {
            "id": "checklist",
            "title": "المقاسات التي تحتفظ بها لمشروعك",
            "paragraphs": [
              "تساعد صورة عامة أو رسمة عليها المقاسات في توضيح الممرات حول الطاولة. احتفظ بهذه المعلومات قبل العودة إلى الموديل."
            ],
            "items": [
              {
                "title": "طريقة الاستعمال",
                "text": "عدد الجالسين المعتاد وعند استقبال الضيوف، مع تحديد المقاعد عند الطرفين."
              },
              {
                "title": "المقاس المقترح",
                "text": "الطول والعرض والارتفاع، أو القطر الكامل للطاولة المستديرة."
              },
              {
                "title": "المساحة المحيطة",
                "text": "عرض الكراسي وارتفاعها، والمسافة التي جرّبتها خلفها، والأبواب أو الأثاث القريب."
              }
            ]
          }
        ],
        "next": {
          "title": "جرّب هذا المقاس على موديل",
          "text": "عُد إلى الطاولة التي كنت تتصفّحها لتعديل مقاساتها، أو اختر موديلًا من المجموعة. تساعدك القياسات التي سجّلتها في شرح مشروعك للورشة.",
          "action": "تصفّح طاولات الطعام"
        }
      },
      "coffeeGuide": {
        "label": "مقاسات طاولة القهوة",
        "title": "أي طاولة قهوة تناسب المساحة أمام أريكتك؟",
        "meta": "تحقّق من طول الأريكة وارتفاع المقعد والممرات حولها لتختار مقاسات طاولة القهوة.",
        "intro": "ابدأ بارتفاع المقعد والمساحة الخالية أمام الأريكة. الطاولة المناسبة تكون في متناول يدك وتسمح لك بالنهوض وتُبقي ممرات الصالون مفتوحة. يساعدك قالب على الأرض وتجربة للارتفاع على التحقق من هذه النقاط.",
        "sections": [
          {
            "id": "measure",
            "title": "قِس المساحة حول الأريكة",
            "paragraphs": [
              "ابدأ بالجزء من الأريكة الذي ستستخدم الطاولة من أمامه. إذا كانت لها جهة ممتدّة للاستلقاء، انتبه أيضًا إلى المساحة المتبقية أمام الساقين."
            ],
            "items": [
              {
                "title": "الطول المتاح",
                "text": "قِس أمام المقاعد وبين قطع الأثاث القريبة. لاحظ أين يبدأ الممر نحو الباب أو الكرسي المجاور."
              },
              {
                "title": "ارتفاع المقعد",
                "text": "قِس من الأرض إلى أعلى الوسادة. استعمل هذا المرجع لتجربة ارتفاع سطح تصل إليه وأنت جالس."
              },
              {
                "title": "مسارات الحركة",
                "text": "حدّد الطريق الذي تسلكه للجلوس والنهوض وعبور الغرفة، وراعِه أثناء التجربة."
              }
            ]
          },
          {
            "id": "height",
            "title": "جرّب الارتفاع من المقعد",
            "paragraphs": [
              "ضع صندوقًا ثابتًا بارتفاع السطح المقترح وجرّب وضع كتاب عليه وأنت جالس. تحقّق من مدى وصول اليد والمساحة أمام الركبتين. تعطي هذه التجربة مرجعًا أنفع من الاعتماد على ارتفاع طاولة في صورة فقط.",
              "إذا كان أكثر من شخص يستخدم الأريكة، جرّب من المقاعد المعتادة لكل منهم. عدّل المقاس حسب استعمالك: وضع كأس قريب، أو مشاركة صينية، أو إبقاء الكتب في متناول اليد."
            ]
          },
          {
            "id": "checklist",
            "title": "احتفظ بمقاساتك لصفحة الموديل",
            "paragraphs": [
              "دوّن المقاسات التي ناسبتك أثناء التجربة. تساعد صورة الأريكة مع النموذج الورقي الورشة على فهم المكان."
            ],
            "items": [
              {
                "title": "السطح",
                "text": "الطول والعرض أو القطر الكامل، مع الارتفاع المطلوب."
              },
              {
                "title": "الأريكة",
                "text": "ارتفاع المقعد وموضع الجهة الممتدّة للاستلقاء إن وجدت."
              },
              {
                "title": "الممر",
                "text": "المساحة التي جرّبتها للنهوض والمرور؛ وللطاولتين، مكان كل واحدة منهما."
              }
            ]
          },
          {
            "id": "layout",
            "title": "حدّد مكان الطاولة على الأرض",
            "paragraphs": [
              "ارسم الطول والعرض بشريط لاصق ورقي. للسطح المستدير، قصّ نموذجًا من الورق المقوّى بالقطر المقترح. اجلس في مواضع مختلفة ومدّ يدك نحو السطح، ثم انهض وامشِ حوله.",
              "لا يحتوي السطح الدائري على زوايا، لكن قطره يحتاج أيضًا إلى ترك ممر كافٍ. إذا اخترت طاولتين، جرّب النموذجين معًا ثم منفصلين، خصوصًا قرب الكرسي الذي ستستعمل بجانبه الطاولة الأصغر."
            ]
          }
        ],
        "next": {
          "title": "اختر طاولة لهذا المكان",
          "text": "عُد إلى الموديل لتحدّد المقاسات التي جرّبتها، أو قارن الأشكال في المجموعة. يمكنك بعد ذلك إرسال اختياراتك إلى الورشة.",
          "action": "تصفّح طاولات القهوة"
        }
      },
      "material": {
        "label": "اختيار السطح",
        "title": "جوز بحواف طبيعية أم طاولة نهرية: أي سطح يناسب غرفة طعامك؟",
        "meta": "قارن الحواف الطبيعية لخشب الجوز والراتنج الشفاف، واختر تصميم السطح الذي تناقشه مع الورشة.",
        "intro": "ابدأ بما تريد إظهاره من الخشب والراتنج. في موديل Bords naturels، ترسم حافة الجوز شكل السطح الخارجي. أما في Rive transparente، فيبقى محيط الخشب ظاهرًا داخل سطح يمتدّ بالراتنج الشفاف.",
        "comparison": {
          "title": "انظر إلى موضع التقاء الخشب بالحافة",
          "intro": "تأمّل شكل الطاولة كاملًا أولًا، ثم تتبّع حافة الجوز. هنا يظهر الفرق بين التصميمين بوضوح.",
          "columns": [
            {
              "title": "الحواف الطبيعية",
              "body": "تتبع حدود السطح حدود الخشب. تقود العروق النظر إلى الحواف غير المنتظمة التي تظلّ ظاهرة في شكل الطاولة.",
              "caption": "تمتد العروق حتى الحافة الطبيعية للجوز."
            },
            {
              "title": "الحافة الشفافة",
              "body": "يمتدّ الراتنج حول الجوز ليكمل السطح. تظهر حدود الخشب داخله، مع مساحات شفافة تسمح بمرور الضوء.",
              "caption": "تصبح الوصلة بين الخشب والراتنج جزءًا من رسم السطح."
            }
          ],
          "note": "تُظهر هذه الصور تشطيب القطع المعروضة. تساعدك على اختيار اتجاه للتصميم، ولا تعني أن عروق طاولة جديدة ستكون مطابقة لها."
        },
        "sections": [
          {
            "id": "grain",
            "title": "لكل لوح رسمه الخاص",
            "paragraphs": [
              "تختلف العروق والدرجات اللونية والحدود من قطعة جوز إلى أخرى. تُظهر اللقطة القريبة هذه الفروق، بينما توضّح الصورة الكاملة مكانها في الطاولة.",
              "يغيّر الراتنج الشفاف أو الدخاني أو الملوّن التباين مع الخشب. ابدأ بالتشطيبات المتاحة في صفحة الموديل واذكر للورشة التشطيب الذي يهمّك."
            ]
          },
          {
            "id": "choice",
            "title": "اختر الرسم ثم قارن المقاس",
            "paragraphs": [
              "تأمّل الصور مع مراعاة لون الأرضية والكراسي والضوء حول الطاولة. يمكنك إرسال صورة للمكان لتوضيح العناصر التي تريد تنسيقها معها.",
              "لمقارنة الميزانية، احتفظ بالطول والعرض والارتفاع نفسها. يؤكّد عرض السعر بصيغة PDF التشطيب المختار والثمن؛ لا تكفي الصور وحدها لتحديد مبلغ إضافي للراتنج."
            ]
          }
        ],
        "next": {
          "title": "تعرّف على السطح الذي تفضّله",
          "text": "افتح صفحة الموديل لمشاهدة الصور الأخرى واختيار المقاسات. يمكنك توضيح التشطيب المطلوب في رسالتك إلى الورشة.",
          "action": "تصفّح طاولات الطعام"
        }
      },
      "abroad": {
        "label": "الطلب من الخارج",
        "title": "طلب طاولة في المغرب من خارج البلاد",
        "meta": "حضّر طلبك عن بُعد للتوصيل إلى شخص في المغرب أو للشحن الدولي، مع المقاسات ومعلومات الوجهة اللازمة لعرض السعر.",
        "intro": "يمكنك اختيار طاولة من الخارج لتوصيلها إلى عنوان داخل المغرب، أو طلب شحنها إلى خارج المغرب. نناقش الموديل والمقاسات عن بُعد، ثم تحدّد وجهة التوصيل معلومات الاستلام والنقل التي ينبغي تأكيدها في عرض السعر.",
        "sections": [
          {
            "id": "morocco",
            "title": "التوصيل إلى عنوان داخل المغرب",
            "paragraphs": [
              "اذكر الموديل والمقاسات المقترحة والمدينة التي ستوضع فيها الطاولة. إذا كان شخص آخر سيستلمها، فاتّفق مع الورشة على الشخص الذي يمكن التواصل معه محليًا والمعلومات اللازمة للتسليم.",
              "حضّر أيضًا معلومات الوصول إلى المنزل. يوضّح عرض السعر مصاريف التوصيل وترتيباته. لوجهة داخل المغرب، المدة المعتادة هي 4 إلى 5 أسابيع بين استلام العربون والتسليم؛ ويُؤكَّد موعد مشروعك مع الورشة."
            ]
          },
          {
            "id": "international",
            "title": "استلام الطاولة خارج المغرب",
            "paragraphs": [
              "قدّم بلد الوجهة والمدينة والرمز البريدي، مع المقاسات والتشطيب المطلوبين. تتيح هذه المعلومات دراسة نقل الطاولة التي اخترتها.",
              "تُحدَّد تكلفة الشحن ومدته بحسب الوجهة قبل موافقتك على عرض السعر. تحقّق من الخدمات المشمولة والمصاريف المحتملة في بلد الوصول؛ فالمدة المعتادة للتوصيل داخل المغرب لا تنطبق تلقائيًا على الشحن الدولي."
            ]
          },
          {
            "id": "checklist",
            "title": "حضّر رسالة توضّح مشروعك",
            "paragraphs": [
              "ابدأ بهذه المعلومات. يمكنك استكمال تفاصيل الوصول والاستلام خلال تواصلك مع الورشة."
            ],
            "items": [
              {
                "title": "الطاولة",
                "text": "اسم الموديل أو صورة إلهام، والطول والعرض والارتفاع أو القطر، ثم التشطيب الذي تفكّر فيه."
              },
              {
                "title": "الوجهة الفعلية",
                "text": "عنوان داخل المغرب أو بلد التوصيل خارجه. ميّز بين بلد إقامتك والعنوان الذي ستُستلم فيه الطاولة."
              },
              {
                "title": "الاستلام",
                "text": "الشخص الذي سيستلم الطاولة، وبيانات التواصل المتفق عليها معه، والقيود المعروفة: الطابق أو المصعد أو السلالم أو الممرات الضيقة."
              }
            ]
          },
          {
            "id": "confirmation",
            "title": "ما الذي ينبغي التحقق منه في عرض السعر؟",
            "paragraphs": [
              "تحقّق من المقاسات والتشطيب وثمن الطاولة ومصاريف التوصيل وترتيباته قبل الموافقة على عرض السعر بصيغة PDF. السعر التقديري المعروض في صفحة الموديل بالدرهم المغربي ولا يشمل التوصيل.",
              "يبدأ التصنيع بعد الموافقة على عرض السعر واستلام العربون. يُخصَّص التواصل الأول لتوضيح المشروع، ولا يبدأ التصنيع بمجرد هذا التواصل."
            ]
          }
        ],
        "next": {
          "title": "ابدأ بالطاولة ووجهة توصيلها",
          "text": "اختر موديلًا لتحديد مقاساته. وضّح في طلبك إن كان الاستلام داخل المغرب أو خارجه، حتى تتمكن الورشة من تحضير الترتيبات المناسبة لمشروعك.",
          "action": "اختيار طاولة الطعام"
        }
      }
    },
    "workshop": {
      "label": "الورشة",
      "title": "طاولات من خشب الجوز تُصنع في مراكش",
      "meta": "تعرّف على ورشة بنزرت ديكور في مراكش والعمل بخشب الجوز والاختيارات المتاحة لطاولتك، من أول تواصل إلى التوصيل.",
      "intro": "في بنزرت ديكور، نصنع طاولتك في ورشتنا بمراكش. يبدأ المشروع بموديل أو فكرة، ثم تتّضح تفاصيله من خلال مقاساتك ورسم السطح والتشطيب الذي تختاره.",
      "sections": [
        {
          "id": "identity",
          "title": "ورشة تجهّز معها مشروع طاولتك",
          "paragraphs": [
            "يتابع محمد ومهدي الطلبات والتواصل حول مشروعك. يعمل مهدي المودن باسم بنزرت ديكور، ويرسل لك عرض السعر الذي يحدّد تفاصيل الطلب.",
            "يمكنك تحضير مشروعك عن بُعد بمشاركة المقاسات والصور. زيارة الورشة على طريق أوريكا بمراكش تكون بموعد مسبق."
          ]
        },
        {
          "id": "wood",
          "title": "يبدأ الرسم من خشب الجوز",
          "paragraphs": [
            "توجّه عروق الجوز وحدوده تكوين السطح. في هذه اللقطة القريبة لموديل الحافة الشفافة، يكشف الراتنج عن انحناءات الخشب واختلاف درجاته اللونية قرب الحافة.",
            "حسب الموديل، تظلّ الحافة ظاهرة أو تمتدّ داخل الراتنج. تختلف العروق والألوان مع كل قطعة جوز؛ توضّح الصور الرسم، بينما نتّفق معك على اختيارات طاولتك."
          ]
        },
        {
          "id": "choices",
          "title": "ما الذي يمكنك اختياره؟",
          "paragraphs": [
            "ابدأ بموديل من الكتالوج أو اعرض علينا فكرة تلهمك. نناقش معك الاختيارات قبل إعداد عرض السعر."
          ],
          "items": [
            {
              "title": "الشكل والمقاسات",
              "text": "الطول والعرض والارتفاع أو القطر: تحدّد الغرفة والمقاعد وطريقة الاستعمال المقاس المناسب."
            },
            {
              "title": "السطح والتشطيب",
              "text": "حواف طبيعية، أو راتنج شفاف أو دخاني أو ملوّن: حدّد الموديل والتشطيب اللذين يهمّانك."
            },
            {
              "title": "القاعدة",
              "text": "نناقشها معك مع مراعاة تصميم الطاولة والمساحة اللازمة للساقين والكراسي."
            }
          ]
        },
        {
          "id": "finished",
          "title": "من الخشب إلى السطح بعد التشطيب",
          "paragraphs": [
            "تُظهر الصورة الكاملة لموديل الحافة الشفافة كيف يشكّل الجوز والراتنج السطح فوق القاعدة. وتتيح اللقطات القريبة تتبّع انحناءات الخشب. تجمع صفحات الكتالوج الصور المتاحة والمقاسات القابلة للتخصيص."
          ]
        },
        {
          "id": "order",
          "title": "طلب واضح قبل بدء التصنيع",
          "paragraphs": [],
          "items": [
            {
              "title": "تحديد المشروع وعرض السعر",
              "text": "نتّفق على المقاسات والتشطيب والقاعدة والوجهة. يوضّح عرض السعر بصيغة PDF، المُرسل عبر واتساب، ثمن الطاولة ورسوم التوصيل وترتيبات الطلب."
            },
            {
              "title": "الموافقة وأداء العربون",
              "text": "بعد موافقتك على عرض السعر، نبدأ تصنيع طاولتك عند استلام عربون بنسبة {{depositRate}} من المبلغ الإجمالي المتفق عليه، بما فيه مصاريف التوصيل."
            },
            {
              "title": "متابعة التصنيع",
              "text": "نرسل لك أخبارًا من الورشة كل أسبوع. يُؤدّى المبلغ المتبقي، وهو {{balanceRate}}، قبل التوصيل الذي ننظّمه معك."
            }
          ]
        },
        {
          "id": "delivery",
          "title": "التحضير لوصول الطاولة",
          "paragraphs": [
            "{{moroccoTiming}} في مراكش، يمكننا تركيبها. وفي المدن الأخرى، يمكننا إرشادك عن بُعد، أو يمكنك الاستعانة بحرفي تختاره.",
            "للوجهات الدولية، يحدّد عرض السعر تكلفة النقل ومدته. اذكر مدينة التوصيل منذ أول تواصل لنحضّر هذه التفاصيل معك."
          ]
        }
      ],
      "next": {
        "title": "حدّثنا عن مشروعك",
        "text": "شارك اسم موديل أو صورة إلهام أو رسمًا. أضف المقاسات المقترحة ومدينة التوصيل. وإذا لم تحسم المقاس بعد، تكفي صورة للغرفة وأولى قياساتك لبدء الحوار.",
        "action": "تقديم مشروعي"
      }
    }
  }
};

export const workshopStudyCopy = {
  "fr": {
    "openingNote": "Le contour du noyer guide la découpe et le dessin du plateau. Avant de fabriquer votre table, nous convenons avec vous de la forme, des dimensions et de la finition. Le plateau gardera les veines et les nuances du bois choisi.",
    "orderAction": "Voir les étapes de commande",
    "pieceTitle": "Rive transparente, du plateau à la rive",
    "pieceObservation": "Sur la vue d’ensemble, suivez la longueur du plateau. Le gros plan montre l’endroit où les veines du noyer s’arrêtent contre la résine.",
    "pieceVariation": "Les veines, les nuances et les contours de votre table varieront avec le noyer retenu.",
    "modelAction": "Voir Rive transparente"
  },
  "en": {
    "openingNote": "The outline of the walnut guides the cut and the design of the tabletop. Before we make your table, we agree the shape, dimensions and finish with you. The top will have the grain and shades of the wood we use.",
    "orderAction": "See the ordering steps",
    "pieceTitle": "Rive transparente, from tabletop to edge",
    "pieceObservation": "Follow the length of the top in the full view. The close-up shows where the walnut grain stops at the resin.",
    "pieceVariation": "Your table’s grain, shades and contours will vary with the walnut selected.",
    "modelAction": "View Rive transparente"
  },
  "ar": {
    "openingNote": "يرشدنا محيط خشب الجوز عند قصّه ورسم السطح. نتّفق معك على الشكل والمقاسات والتشطيب قبل التصنيع، ويحتفظ السطح بعروق الخشب الذي نختاره ودرجاته اللونية.",
    "orderAction": "شاهد مراحل الطلب",
    "pieceTitle": "Rive transparente، من السطح إلى الحافة",
    "pieceObservation": "تتبّع طول السطح في الصورة الكاملة. وتُظهر اللقطة القريبة أين تنتهي عروق الجوز عند الراتنج.",
    "pieceVariation": "تختلف عروق طاولتك ودرجاتها اللونية وحدودها بحسب خشب الجوز المختار.",
    "modelAction": "شاهد Rive transparente"
  }
} satisfies Record<Language, { openingNote: string; orderAction: string; pieceTitle: string; pieceObservation: string; pieceVariation: string; modelAction: string }>;

export const guidePages = {
  fr: editorialPagesCopy.fr.guides,
  en: editorialPagesCopy.en.guides,
  ar: editorialPagesCopy.ar.guides,
};

export const collectionInvitations = Object.fromEntries(
  (["fr", "en", "ar"] as const).map((lang) => [lang, {
    guide: {
      intro: editorialPagesCopy[lang].collectionInvitations.dining.text,
      action: editorialPagesCopy[lang].collectionInvitations.dining.action,
    },
    coffeeGuide: {
      intro: editorialPagesCopy[lang].collectionInvitations.coffee.text,
      action: editorialPagesCopy[lang].collectionInvitations.coffee.action,
    },
  }]),
) as Record<Language, Record<"guide" | "coffeeGuide", { intro: string; action: string }>>;
