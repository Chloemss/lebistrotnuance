/* ══════════════════════════════════════════════════════════════
   Le Bistrot des Nuances — données du site
   Source : carte officielle, fiche Google (avis, infos), horaires.
══════════════════════════════════════════════════════════════ */

export const CONTACT = {
  adresse: '1 Avenue de la Libération',
  ville: '06270 Villeneuve-Loubet',
  tel: [
    { label: '04 97 27 56 04', href: 'tel:+33497275604' },
    { label: '06 33 80 98 40', href: 'tel:+33633809840' },
  ],
  instagram: 'https://instagram.com/lebistrotdesnuances2026',
  facebook: 'https://www.facebook.com/share/18S5W54DGv/?mibextid=wwXIfr',
  maps: 'https://www.google.com/maps/dir/?api=1&destination=Le+bistrot+des+nuances+Villeneuve-Loubet',
  avisGoogle: 'https://www.google.com/maps/place/Le+bistrot+des+nuances/@43.6572597,7.1219525,17z',
}

export const NOTE = { valeur: '4,6', total: 52 }

/* Horaires en minutes depuis minuit. Une fermeture > 1440 déborde sur le lendemain.
   Index : 0 = lundi … 6 = dimanche */
export const HORAIRES: [number, number][][] = [
  [[450, 900]],
  [[450, 900]],
  [[450, 900]],
  [[450, 900], [1080, 1470]],
  [[450, 900], [1080, 1470]],
  [[600, 900], [1080, 1470]],
  [[600, 1020]],
]

export const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']

/* Affichage groupé (identique à la carte papier) */
export const HORAIRES_AFFICHAGE = [
  { jours: 'Lundi — Mercredi', idx: [0, 1, 2], services: ['7h30 – 15h'] },
  { jours: 'Jeudi — Vendredi', idx: [3, 4],    services: ['7h30 – 15h', '18h – 00h30'] },
  { jours: 'Samedi',           idx: [5],       services: ['10h – 15h', '18h – 00h30'] },
  { jours: 'Dimanche',         idx: [6],       services: ['10h – 17h'] },
]

export const AVIS = [
  {
    nom: 'Gaelle T.', quand: 'il y a 4 mois',
    texte: "Endroit très cosy et convivial, facile d’accès pour se garer avec un grand parking, proche du Loup, le cadre est magnifique et super agréable. Les plats sont très copieux avec une très belle présentation. Le personnel est très professionnel et d’une grande gentillesse.",
  },
  {
    nom: 'Alexandra H.', quand: 'il y a 4 mois',
    texte: "Je recommande vraiment ce restaurant ! Depuis son ouverture, j’ai eu l’occasion d’y retourner plusieurs fois et c’est toujours un plaisir. On est toujours super bien accueillis, les plats sont généreux, délicieux et très frais. […]",
  },
  {
    nom: 'Juliette', quand: 'il y a un mois',
    texte: "Délicieux, repas très copieux et goûtus. J’ai pris le saumon, il était excellent et les accompagnements aussi.",
  },
  {
    nom: 'Jérémie B.', quand: 'il y a 4 mois',
    texte: "Nous avons passé une très bonne soirée chez vous. Nouvelles ambitions, nouvelles cartes. On s’est régalé. Je recommande.",
  },
  {
    nom: 'Yves M.', quand: 'il y a un mois',
    texte: "Très bon repas pris entre amis. Les plats étaient très bons. Le personnel au top. À faire et à refaire sans hésitation.",
  },
]

/* ── La carte ── */
export interface Plat { nom: string; desc?: string; prix?: string; img?: string }
export interface Categorie { id: string; titre: string; note?: string; plats: Plat[] }

export const CARTE: Categorie[] = [
  {
    id: 'entrees', titre: 'Entrées maison',
    plats: [
      { nom: 'Assiette de panisses ×6', desc: 'Sauce tomate relevée', prix: '8' },
      { nom: 'Notre pissaladière ×4', prix: '8' },
      { nom: 'Beignets de fleurs de courgettes', prix: '14' },
      { nom: 'Trilogie de tapenades', desc: 'Olives noires, poivrons à l’huile, caviar d’aubergines, croûtons', prix: '12' },
      { nom: 'Camembert rôti', desc: 'Lard et oignons confits', prix: '16' },
    ],
  },
  {
    id: 'planches', titre: 'Planches gourmandes',
    plats: [
      { nom: 'La planche niçoise', desc: 'Panisses, fleur de courgettes, trilogie et croûtons', prix: '24' },
      { nom: 'La charcuterie', prix: '21' },
      { nom: 'La fromage', prix: '21' },
      { nom: 'La mixte', prix: '25' },
      { nom: 'Le croque signature', prix: '18' },
    ],
  },
  {
    id: 'salades', titre: 'Salades gourmandes',
    plats: [
      { nom: 'La César du Bistrot', desc: 'Iceberg, tomates, croûtons, poulet croustillant, œuf, sauce César, lard grillé, champignons, copeaux de parmesan', prix: '17', img: 'cesar-soleil' },
      { nom: 'La biquette du berger', desc: 'Salade mélangée, noix, toasts de chèvre, lardons, oignons et miel', prix: '18' },
      { nom: 'La Dolce Vita', desc: 'Jambon cru, tomates, œuf, mozzarella, basilic', prix: '18,50' },
    ],
  },
  {
    id: 'pates', titre: 'Les pâtes',
    plats: [
      { nom: 'Papardelles au pistou', desc: 'Burrata, pignons de pin', prix: '21' },
      { nom: 'Papardelles carbonara', prix: '18' },
      { nom: 'Papardelles truffes', desc: 'Crème, brisures de truffe et pignons', prix: '24' },
    ],
  },
  {
    id: 'mer', titre: 'La mer',
    plats: [
      { nom: 'Fricassée de poulpes à la provençale', desc: 'Poulpes, courgettes, champignons, oignons, tomates, pommes de terre rôties, ail', prix: '25', img: 'poulpe' },
      { nom: 'Notre saumon tressé rôti', desc: '2 garnitures au choix', prix: '23', img: 'saumon-tresse' },
      { nom: 'Camerons persillées', desc: '2 à 3 pièces selon arrivage — 2 garnitures au choix', prix: '45' },
    ],
  },
  {
    id: 'terre', titre: 'La terre',
    plats: [
      { nom: 'Tartare de bœuf au couteau', prix: '17', img: 'tartare' },
      { nom: 'Pluma de porc', desc: 'Sauce barbecue', prix: '25' },
      { nom: 'Magret de canard rôti aux noix et miel', desc: '350 – 400 g', prix: '28' },
      { nom: 'Notre entrecôte', desc: '300 – 350 g · beurre maître d’hôtel et sauce selon l’humeur du chef', prix: '28' },
      { nom: 'Côte de bœuf', desc: '500 g', prix: '45', img: 'cote-boeuf' },
    ],
  },
  {
    id: 'plats', titre: 'Burgers & plats',
    note: 'Garnitures au choix : ratatouille, frites, salade, gratin dauphinois, risotto',
    plats: [
      { nom: 'Bistrotier de bœuf', prix: '22', img: 'bistrotier' },
      { nom: 'Bistrotier de poulet', prix: '22' },
      { nom: 'Cordon bleu maison', prix: '21', img: 'cordon-bleu' },
      { nom: 'Supplément lard', prix: '2' },
    ],
  },
  {
    id: 'douceurs', titre: 'Douceurs',
    plats: [
      { nom: 'Tiramisu', prix: '8' },
      { nom: 'Crème brûlée', prix: '8' },
      { nom: 'Panna cotta', prix: '8' },
      { nom: 'Mousse au chocolat', prix: '8' },
      { nom: 'Tarte aux pommes', prix: '8' },
      { nom: 'Café gourmand', prix: '12' },
      { nom: 'Glaces', desc: '1 boule 2,50 · 2 boules 4,50 · 3 boules 6', prix: 'dès 2,50' },
      { nom: 'Coupe Colonel', desc: 'Glace citron, vodka', prix: '10' },
    ],
  },
]

export const FAQ = [
  { q: "Faut-il réserver pour venir ?", a: "Nous accueillons les clients avec ou sans réservation. Pour les tables de plus de 6 personnes et les périodes de forte affluence, nous vous conseillons toutefois de réserver." },
  { q: "Peut-on privatiser le lieu pour un événement ?", a: "Absolument. Le Bistrot des Nuances se privatise entièrement pour vos anniversaires, afterworks et événements d'entreprise. Contactez-nous pour un devis personnalisé." },
  { q: "Y a-t-il un parking à proximité ?", a: "Plusieurs parkings gratuits sont accessibles à moins de 5 minutes à pied : Parking des Bugadières et Parking Place de Gaulle." },
  { q: "Les enfants sont-ils les bienvenus ?", a: "Le Bistrot des Nuances est un lieu familial et convivial. Nous accueillons les familles avec plaisir, surtout en journée et en début de soirée." },
  { q: "Proposez-vous des options végétariennes ?", a: "Oui, notre carte propose plusieurs plats végétariens." },
  { q: "Quels modes de paiement acceptez-vous ?", a: "Espèces, cartes bancaires (Visa, Mastercard) et tickets restaurant." },
]
