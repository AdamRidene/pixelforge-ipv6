import { STUDENT_PREFIX } from './config';

export type ScreenId = 1 | 2 | 3 | 4 | 5;

export interface BaseScreenDef {
  id: ScreenId;
  shortLabel: string;
  title: string;
  artboard: string;
}

export interface QuizQuestion {
  id: number;
  prompt: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  correctFeedback: string;
  wrongFeedback: [string, string, string];
}

export const SCREENS: readonly BaseScreenDef[] = [
  {
    id: 1,
    shortLabel: 'NAT',
    title: '1. Adieu le NAT Strict',
    artboard: 'Screen1_NAT',
  },
  {
    id: 2,
    shortLabel: 'Unicast',
    title: "2. Les 3 badges d'adresses Unicast",
    artboard: 'Screen2_Unicast',
  },
  {
    id: 3,
    shortLabel: 'SLAAC & DAD',
    title: '3. Branchez et jouez : SLAAC & DAD',
    artboard: 'Screen3_SLAAC',
  },
  {
    id: 4,
    shortLabel: 'Multicast',
    title: '4. Zéro bruit sur le LAN : Multicast vs Broadcast',
    artboard: 'Screen4_Multicast',
  },
  {
    id: 5,
    shortLabel: 'Lobby',
    title: '5. Ouvrir le lobby jeu.pixelforge.local',
    artboard: 'Screen5_Lobby',
  },
] as const;

export const SCREEN1_COPY = {
  ipv4Label: 'Mode IPv4 (NAT)',
  ipv6Label: 'Mode IPv6 (Bout en bout)',
  actionLabel: 'Envoyer une invitation de partie',
  ipv4Text:
    "En IPv4, la pénurie d'adresses oblige votre box à utiliser le NAT pour partager une seule IP publique. Résultat : les connexions entrantes de vos amis sont bloquées (« NAT strict »), ce qui empêche d'héberger une partie ou de jouer en pair à pair.",
  ipv6Text:
    "En IPv6, chaque console ou PC possède sa propre adresse publique routable (GUA). La connexion redevient directe de bout en bout sans traduction NAT. Attention : le pare-feu (FW) reste bien actif pour protéger le joueur, il autorise simplement le trafic du jeu !",
} as const;

export interface BadgeDef {
  value: 1 | 2 | 3;
  label: string;
  accent: 'cyan' | 'purple' | 'emerald';
  text: string;
}

export const SCREEN2_BADGES: readonly BadgeDef[] = [
  {
    value: 1,
    label: 'LLA (fe80::/10)',
    accent: 'cyan',
    text: 'Adresse Link-Local : utilisée uniquement sur le lien local (entre PC-J1, PC-J2 et la passerelle R1). Un routeur ne la transmet jamais plus loin.',
  },
  {
    value: 2,
    label: 'ULA (fd00::/8)',
    accent: 'purple',
    text: 'Adresse Unique Local (préfixe fc00::/7) : routable en interne entre les réseaux du studio PixelForge, mais jamais routée sur Internet public.',
  },
  {
    value: 3,
    label: `GUA (${STUDENT_PREFIX}:3::/64)`,
    accent: 'emerald',
    text: "Adresse Global Unicast (préfixe 2000::/3) : unique et routable mondialement. C'est elle qui permet d'atteindre les joueurs et serveurs sur Internet.",
  },
] as const;

export const SCREEN2_IDLE_TEXT =
  "Sélectionnez un des 3 badges d'adresses Unicast ci-dessus pour observer jusqu'où un paquet IPv6 peut voyager depuis PC-J1.";

export interface SlaacStepDef {
  value: 1 | 2 | 3 | 4;
  label: string;
  accent: 'cyan' | 'purple' | 'emerald' | 'amber';
  text: string;
}

export const SCREEN3_STEPS: readonly SlaacStepDef[] = [
  {
    value: 1,
    label: '1. RS — Appel au routeur',
    accent: 'cyan',
    text: "Dès qu'il se connecte, PC-J2 envoie un message Router Solicitation (RS) vers l'adresse multicast de tous les routeurs (ff02::2) pour demander la configuration du réseau.",
  },
  {
    value: 2,
    label: '2. RA — Réponse de R1',
    accent: 'purple',
    text: 'Le routeur R1 répond par un Router Advertisement (RA) contenant le préfixe /64 du réseau JOUEURS et sa propre LLA (fe80::1) comme passerelle par défaut.',
  },
  {
    value: 3,
    label: '3. SLAAC — Création autonome',
    accent: 'emerald',
    text: "Sans serveur DHCP obligatoire, PC-J2 assemble le préfixe /64 reçu et son identifiant d'interface de 64 bits pour forger seul sa GUA.",
  },
  {
    value: 4,
    label: "4. DAD — Vérification d'unicité",
    accent: 'amber',
    text: "Avant d'activer son adresse, PC-J2 envoie un Neighbor Solicitation (NS) depuis l'adresse indéterminée :: (équivalent de 0.0.0.0, car il n'a pas encore d'adresse validée) vers son adresse multicast solicited-node (ff02::1:ff...). Aucune réponse (NA) reçue : l'adresse est unique et validée !",
  },
] as const;

export const SCREEN3_IDLE_TEXT =
  "PC-J2 vient d'être branché sur le switch SW. Déroulez les 4 étapes de l'autoconfiguration SLAAC & DAD dans l'ordre pour le voir obtenir sa GUA sans serveur DHCP.";

export const SCREEN4_COPY = {
  broadcastLabel: 'IPv4 Broadcast',
  multicastLabel: 'IPv6 Multicast',
  actionLabel: 'Envoyer la requête réseau',
  broadcastText:
    "En IPv4, un message Broadcast (255.255.255.255) force tous les appareils du réseau local à interrompre ce qu'ils font pour lire le paquet, même s'il ne les concerne pas.",
  multicastText:
    'IPv6 supprime totalement le Broadcast ! Il utilise le Multicast (préfixe ff02:: sur le lien local) : seuls les appareils abonnés au groupe ciblé traitent le paquet. Les autres joueurs ne sont jamais dérangés.',
} as const;

export const SCREEN5_QUIZ: readonly QuizQuestion[] = [
  {
    id: 1,
    prompt:
      'PC-J1 veut rejoindre un serveur de jeu distant sur Internet. Quelle adresse source doit-il utiliser ?',
    options: [
      'Sa LLA (fe80::...)',
      'Sa GUA (2001:db8:...)',
      "L'adresse de broadcast",
    ],
    correctIndex: 1,
    correctFeedback:
      'Exact ! La GUA (Global Unicast Address) est routable sur Internet public : LED 1 allumée et PC-D1 connecté !',
    wrongFeedback: [
      'Non : la LLA (fe80::/10) ne quitte jamais le lien local et est bloquée par le routeur R1.',
      '',
      "Non : le broadcast n'existe plus en IPv6 et ne traverse jamais un routeur vers Internet.",
    ],
  },
  {
    id: 2,
    prompt:
      "Lors du test d'unicité (DAD), quelle adresse source utilise PC-J2 dans son message NS ?",
    options: [
      ':: (adresse indéterminée, équivalent de 0.0.0.0)',
      'fe80::1',
      'ff02::2',
    ],
    correctIndex: 0,
    correctFeedback:
      "Bravo ! Tant que son adresse n'est pas encore validée, PC-J2 ne peut pas l'utiliser comme source : il envoie donc le NS depuis :: (l'équivalent IPv6 de 0.0.0.0) — LED 2 allumée et PC-J1 connecté !",
    wrongFeedback: [
      '',
      'Non : fe80::1 est la LLA de la passerelle R1, pas une adresse source utilisable par PC-J2.',
      "Non : ff02::2 est l'adresse multicast destination de tous les routeurs, jamais une adresse source.",
    ],
  },
  {
    id: 3,
    prompt:
      "Pour résoudre le nom jeu.pixelforge.local en adresse IPv6, quel type d'enregistrement DNS utilise SRV-JEU ?",
    options: ['Enregistrement A', 'Enregistrement AAAA', 'Enregistrement NAT'],
    correctIndex: 1,
    correctFeedback:
      'Parfait ! Un enregistrement DNS AAAA associe un nom de domaine à une adresse IPv6 de 128 bits : LED 3 allumée et portail PIXELFORGE activé !',
    wrongFeedback: [
      "Non : l'enregistrement A (32 bits) est réservé aux adresses IPv4. En IPv6 (128 bits = 4 × 32 bits), on utilise AAAA.",
      '',
      "Non : le NAT est un mécanisme de traduction d'adresses, pas un type d'enregistrement DNS.",
    ],
  },
] as const;

export const SCREEN5_VICTORY_BANNER =
  'Partie prête — Bienvenue sur jeu.pixelforge.local !';
