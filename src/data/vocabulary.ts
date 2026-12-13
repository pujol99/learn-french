export type DeckId =
  | "essentials"
  | "connectors"
  | "time"
  | "home"
  | "food"
  | "feelings"
  | "people"
  | "city"
  | "work"
  | "body"
  | "custom";

export interface Example {
  fr: string;
  ca: string;
  /** Exact text in `fr` that is blanked out in a fill-in-the-blank card. */
  answer: string;
}

export interface VocabularyItem {
  /** French, with article for nouns. "/" separates accepted alternatives (e.g. masculine / feminine). */
  word: string;
  /** Catalan. "/" separates accepted alternatives; "(…)" is a note, ignored when checking. */
  translation: string;
  deck: DeckId;
  /** Needed when the article doesn't show it (l', les). */
  gender?: "m" | "f";
  falseFriend?: string;
  example?: Example;
  custom?: boolean;
}

export interface DeckInfo {
  id: DeckId;
  title: string;
  description: string;
}

export const DECKS: DeckInfo[] = [
  { id: "essentials", title: "Essentials", description: "The most frequent French words, roughly in order of frequency" },
  { id: "connectors", title: "Connectors", description: "Words that link ideas: mais, donc, pourtant…" },
  { id: "time", title: "Time", description: "Days, moments and how often" },
  { id: "home", title: "Home & objects", description: "Rooms and everyday things" },
  { id: "food", title: "Food & drink", description: "Meals, the market and the restaurant" },
  { id: "feelings", title: "Feelings & states", description: "How you feel, including avoir faim, avoir peur…" },
  { id: "people", title: "People & family", description: "Family, friends and neighbours" },
  { id: "city", title: "City & travel", description: "Getting around and asking the way" },
  { id: "work", title: "Work & study", description: "The office, school and learning" },
  { id: "body", title: "Body & health", description: "Body parts and the doctor" },
  { id: "custom", title: "My words", description: "Words you added yourself" },
];

type Extra = Partial<Pick<VocabularyItem, "gender" | "falseFriend">>;
type Ex = [fr: string, ca: string, answer: string];

const deck =
  (id: DeckId) =>
  (word: string, translation: string, ex?: Ex, extra: Extra = {}): VocabularyItem => ({
    word,
    translation,
    deck: id,
    ...extra,
    ...(ex ? { example: { fr: ex[0], ca: ex[1], answer: ex[2] } } : {}),
  });

const e = deck("essentials");
const essentials: VocabularyItem[] = [
  // Verbs
  e("être", "ser / estar", ["Je suis fatigué.", "Estic cansat.", "suis"]),
  e("avoir", "tenir / haver", ["J'ai deux frères.", "Tinc dos germans.", "ai"]),
  e("faire", "fer", ["Qu'est-ce que tu fais ?", "Què fas?", "fais"]),
  e("dire", "dir", ["Il dit toujours la vérité.", "Sempre diu la veritat.", "dit"]),
  e("pouvoir", "poder", ["Tu peux m'aider ?", "Em pots ajudar?", "peux"]),
  e("aller", "anar", ["Nous allons à la plage.", "Anem a la platja.", "allons"]),
  e("voir", "veure", ["Je vois la mer.", "Veig el mar.", "vois"]),
  e("savoir", "saber", ["Je ne sais pas.", "No ho sé.", "sais"]),
  e("vouloir", "voler", ["Je veux un café.", "Vull un cafè.", "veux"]),
  e("venir", "venir", ["Elle vient demain.", "Ve demà.", "vient"]),
  e("devoir", "haver de / deure", ["Je dois partir.", "He de marxar.", "dois"]),
  e("prendre", "agafar / prendre", ["Je prends le bus.", "Agafo l'autobús.", "prends"]),
  e("trouver", "trobar", ["Je ne trouve pas mes clés.", "No trobo les claus.", "trouve"]),
  e("donner", "donar", ["Donne-moi le sel.", "Dona'm la sal.", "Donne"]),
  e("parler", "parlar", ["Vous parlez catalan ?", "Parleu català?", "parlez"]),
  e("mettre", "posar", ["Je mets la table.", "Paro la taula.", "mets"]),
  e("passer", "passar", ["Le temps passe vite.", "El temps passa de pressa.", "passe"]),
  e("penser", "pensar", ["Je pense à toi.", "Penso en tu.", "pense"]),
  e("croire", "creure", ["Je te crois.", "Et crec.", "crois"]),
  e("aimer", "estimar / agradar", ["J'aime le chocolat.", "M'agrada la xocolata.", "aime"]),
  e("laisser", "deixar", ["Laisse-moi tranquille.", "Deixa'm en pau.", "Laisse"]),
  e("connaître", "conèixer", ["Tu connais Paris ?", "Coneixes París?", "connais"]),
  e("comprendre", "entendre / comprendre", ["Je ne comprends pas.", "No ho entenc.", "comprends"]),
  e("attendre", "esperar", ["J'attends le train.", "Espero el tren.", "attends"], {
    falseFriend: "Attendre = esperar. Catalan «atendre» is «s'occuper de».",
  }),
  e("rester", "quedar-se", ["Je reste à la maison.", "Em quedo a casa.", "reste"], {
    falseFriend: "Rester = quedar-se. Catalan «restar» (subtract) is «soustraire».",
  }),
  e("arriver", "arribar", ["Le train arrive à midi.", "El tren arriba a migdia.", "arrive"]),
  e("partir", "marxar / sortir", ["Nous partons demain.", "Marxem demà.", "partons"], {
    falseFriend: "Partir = marxar. Catalan «partir» (to split) is «couper / diviser».",
  }),
  e("sortir", "sortir", ["Je sors ce soir.", "Surto aquest vespre.", "sors"]),
  e("demander", "demanar / preguntar", ["Je demande le chemin.", "Pregunto el camí.", "demande"]),
  e("chercher", "buscar", ["Je cherche mon téléphone.", "Busco el meu telèfon.", "cherche"]),
  e("sembler", "semblar", ["Il semble content.", "Sembla content.", "semble"]),
  e("tenir", "aguantar / sostenir", ["Tiens mon sac, s'il te plaît.", "Aguanta'm la bossa, si us plau.", "Tiens"], {
    falseFriend: "Tenir = aguantar. Catalan «tenir» (to have) is «avoir».",
  }),
  e("appeler", "trucar / cridar", ["Je t'appelle ce soir.", "Et truco aquest vespre.", "appelle"]),
  e("commencer", "començar", ["Le film commence à huit heures.", "La pel·lícula comença a les vuit.", "commence"]),
  e("finir", "acabar", ["J'ai fini mon travail.", "He acabat la feina.", "fini"]),
  e("écrire", "escriure", ["J'écris une lettre.", "Escric una carta.", "écris"]),
  e("lire", "llegir", ["Elle lit un livre.", "Llegeix un llibre.", "lit"]),
  e("vivre", "viure", ["Je vis à Barcelone.", "Visc a Barcelona.", "vis"]),
  e("manger", "menjar", ["On mange à deux heures.", "Mengem a les dues.", "mange"]),
  e("boire", "beure", ["Je bois de l'eau.", "Bec aigua.", "bois"]),
  e("travailler", "treballar", ["Je travaille le lundi.", "Treballo els dilluns.", "travaille"]),
  e("acheter", "comprar", ["J'achète du pain.", "Compro pa.", "achète"]),
  e("payer", "pagar", ["Je paie par carte.", "Pago amb targeta.", "paie"]),
  e("ouvrir", "obrir", ["Ouvre la fenêtre.", "Obre la finestra.", "Ouvre"]),
  e("fermer", "tancar", ["Ferme la porte, s'il te plaît.", "Tanca la porta, si us plau.", "Ferme"]),
  // Nouns
  e("le temps", "el temps", ["Je n'ai pas le temps.", "No tinc temps.", "temps"]),
  e("la vie", "la vida", ["C'est la vie !", "Així és la vida!", "vie"]),
  e("le jour", "el dia", ["Un jour, je partirai.", "Un dia, marxaré.", "jour"]),
  e("l'homme", "l'home", ["Cet homme est mon voisin.", "Aquest home és el meu veí.", "homme"], { gender: "m" }),
  e("la femme", "la dona", ["Sa femme est médecin.", "La seva dona és metgessa.", "femme"]),
  e("l'enfant", "el nen / la nena", ["L'enfant dort.", "El nen dorm.", "enfant"], { gender: "m" }),
  e("le monde", "el món", ["Tout le monde est là.", "Tothom és aquí.", "monde"]),
  e("la chose", "la cosa", ["J'ai une chose à te dire.", "Tinc una cosa per dir-te.", "chose"]),
  e("le pays", "el país", ["C'est un beau pays.", "És un país bonic.", "pays"]),
  e("la main", "la mà", ["Lave-toi les mains.", "Renta't les mans.", "mains"]),
  e("la tête", "el cap", ["J'ai mal à la tête.", "Em fa mal el cap.", "tête"]),
  e("l'œil", "l'ull", ["Elle a les yeux bleus.", "Té els ulls blaus.", "yeux"], { gender: "m" }),
  e("la ville", "la ciutat", ["J'habite en ville.", "Visc a la ciutat.", "ville"], {
    falseFriend: "Ville = ciutat. Catalan «vila» (small town) is closer to «bourg».",
  }),
  e("l'année", "l'any", ["Bonne année !", "Bon any!", "année"], { gender: "f" }),
  e("la fois", "la vegada", ["Je l'ai vu une fois.", "L'he vist una vegada.", "fois"]),
  e("le moment", "el moment", ["Un moment, s'il vous plaît.", "Un moment, si us plau.", "moment"]),
  e("la question", "la pregunta", ["J'ai une question.", "Tinc una pregunta.", "question"]),
  e("l'argent", "els diners", ["Je n'ai pas d'argent.", "No tinc diners.", "argent"], {
    gender: "m",
    falseFriend: "Argent = diners (it also means silver, like Catalan «argent»).",
  }),
  e("la place", "la plaça / el lloc", ["Il n'y a plus de place.", "Ja no hi ha lloc.", "place"]),
  e("le mot", "la paraula", ["Je ne connais pas ce mot.", "No conec aquesta paraula.", "mot"]),
  e("la porte", "la porta", ["Quelqu'un frappe à la porte.", "Algú truca a la porta.", "porte"]),
  e("la raison", "la raó", ["Tu as raison.", "Tens raó.", "raison"]),
  e("le nom", "el nom", ["Quel est ton nom ?", "Quin és el teu nom?", "nom"]),
  e("la langue", "la llengua", ["Le catalan est une belle langue.", "El català és una llengua bonica.", "langue"]),
  e("l'ami / l'amie", "l'amic / l'amiga", ["C'est mon meilleur ami.", "És el meu millor amic.", "ami"]),
  e("la semaine", "la setmana", ["À la semaine prochaine !", "Fins la setmana que ve!", "semaine"]),
  e("l'heure", "l'hora", ["Quelle heure est-il ?", "Quina hora és?", "heure"], { gender: "f" }),
  e("le problème", "el problema", ["Pas de problème !", "Cap problema!", "problème"]),
  // Adjectives
  e("grand / grande", "gran / alt", ["Mon frère est très grand.", "El meu germà és molt alt.", "grand"]),
  e("petit / petite", "petit / petita", ["J'habite dans un petit appartement.", "Visc en un pis petit.", "petit"]),
  e("bon / bonne", "bo / bona", ["Ce gâteau est très bon.", "Aquest pastís és molt bo.", "bon"]),
  e("nouveau / nouvelle", "nou / nova", ["J'ai une nouvelle voiture.", "Tinc un cotxe nou.", "nouvelle"]),
  e("vieux / vieille", "vell / vella", ["C'est une vieille maison.", "És una casa vella.", "vieille"]),
  e("beau / belle", "bonic / bonica", ["Quelle belle journée !", "Quin dia més bonic!", "belle"]),
  e("jeune", "jove", ["Elle est jeune.", "És jove.", "jeune"]),
  e("premier / première", "primer / primera", ["C'est la première fois.", "És la primera vegada.", "première"]),
  e("dernier / dernière", "últim / última", ["C'est le dernier train.", "És l'últim tren.", "dernier"]),
  e("autre", "altre / altra", ["Je veux un autre café.", "Vull un altre cafè.", "autre"]),
  e("même", "mateix / mateixa", ["Nous avons le même âge.", "Tenim la mateixa edat.", "même"]),
  e("seul / seule", "sol / sola", ["Il vit seul.", "Viu sol.", "seul"]),
  e("vrai / vraie", "veritable / cert", ["C'est vrai ?", "És veritat?", "vrai"]),
  e("facile", "fàcil", ["Ce n'est pas facile.", "No és fàcil.", "facile"]),
  e("difficile", "difícil", ["L'examen était difficile.", "L'examen era difícil.", "difficile"]),
  e("long / longue", "llarg / llarga", ["Le voyage est long.", "El viatge és llarg.", "long"]),
  e("mauvais / mauvaise", "dolent / dolenta", ["Il fait mauvais aujourd'hui.", "Avui fa mal temps.", "mauvais"]),
  e("cher / chère", "car / cara", ["Ce restaurant est trop cher.", "Aquest restaurant és massa car.", "cher"]),
  e("prêt / prête", "preparat / a punt", ["Tu es prêt ?", "Estàs a punt?", "prêt"]),
  // Adverbs and small words
  e("très", "molt", ["Il fait très chaud.", "Fa molta calor.", "très"]),
  e("beaucoup", "molt", ["Merci beaucoup !", "Moltes gràcies!", "beaucoup"]),
  e("peu", "poc", ["Je mange peu le soir.", "Menjo poc al vespre.", "peu"]),
  e("trop", "massa", ["C'est trop cher.", "És massa car.", "trop"]),
  e("assez", "prou / bastant", ["J'ai assez mangé.", "Ja he menjat prou.", "assez"]),
  e("encore", "encara / més", ["Il dort encore.", "Encara dorm.", "encore"]),
  e("déjà", "ja", ["J'ai déjà mangé.", "Ja he menjat.", "déjà"]),
  e("ici", "aquí", ["Viens ici !", "Vine aquí!", "ici"]),
  e("là", "allà / aquí", ["Je suis là.", "Sóc aquí.", "là"]),
  e("bien", "bé", ["Je vais bien, merci.", "Estic bé, gràcies.", "bien"]),
  e("mal", "malament", ["J'ai mal dormi.", "He dormit malament.", "mal"]),
  e("vite", "de pressa / ràpid", ["Il parle trop vite.", "Parla massa de pressa.", "vite"]),
  e("ensemble", "junts / juntes", ["On mange ensemble ?", "Mengem junts?", "ensemble"]),
  e("rien", "res", ["Je ne vois rien.", "No veig res.", "rien"]),
  e("tout", "tot", ["Tout va bien.", "Tot va bé.", "Tout"]),
  e("quelque chose", "alguna cosa", ["Tu veux quelque chose ?", "Vols alguna cosa?", "quelque chose"]),
  e("personne", "ningú", ["Il n'y a personne.", "No hi ha ningú.", "personne"], {
    falseFriend: "«Ne… personne» = ningú. «Une personne» is «una persona».",
  }),
  e("jamais", "mai", ["Je ne fume jamais.", "No fumo mai.", "jamais"]),
  e("avec", "amb", ["Je viens avec toi.", "Vinc amb tu.", "avec"]),
  e("sans", "sense", ["Un café sans sucre.", "Un cafè sense sucre.", "sans"]),
  e("chez", "a casa de", ["On dîne chez Marie.", "Sopem a casa de la Marie.", "chez"]),
  e("pour", "per / per a", ["C'est pour toi.", "És per a tu.", "pour"]),
  e("comme", "com", ["Il parle comme son père.", "Parla com el seu pare.", "comme"]),
];

const c = deck("connectors");
const connectors: VocabularyItem[] = [
  c("mais", "però", ["Je suis fatigué, mais content.", "Estic cansat, però content.", "mais"]),
  c("d'abord", "primer / en primer lloc", ["D'abord, on mange.", "Primer, mengem.", "D'abord"]),
  c("ensuite", "després / seguidament", ["Ensuite, nous partons.", "Després, marxem.", "Ensuite"]),
  c("enfin", "finalment / per fi", ["Enfin, il est arrivé !", "Per fi, ha arribat!", "Enfin"]),
  c("cependant", "tanmateix / no obstant", ["Il pleut. Cependant, je sors.", "Plou. Tanmateix, surto.", "Cependant"]),
  c("donc", "doncs / per tant", ["Je pense, donc je suis.", "Penso, per tant existeixo.", "donc"]),
  c("alors", "llavors / aleshores", ["Alors, on y va ?", "Llavors, hi anem?", "Alors"]),
  c("puis", "després / llavors", ["Il mange, puis il dort.", "Menja, i després dorm.", "puis"]),
  c("parce que", "perquè (causa)", ["Je reste parce que je suis malade.", "Em quedo perquè estic malalt.", "parce que"]),
  c("car", "ja que / car (formal)", ["Je reste, car il est tard.", "Em quedo, ja que és tard.", "car"]),
  c("pourtant", "tanmateix / però", ["Il est riche, pourtant il n'est pas heureux.", "És ric, però no és feliç.", "pourtant"]),
  c("d'ailleurs", "d'altra banda / de fet", ["D'ailleurs, je n'ai pas faim.", "De fet, no tinc gana.", "D'ailleurs"]),
  c("en plus", "a més", ["En plus, c'est gratuit.", "A més, és gratuït.", "En plus"]),
  c("c'est pourquoi", "per això", ["Il pleut, c'est pourquoi je reste.", "Plou, per això em quedo.", "c'est pourquoi"]),
  c("grâce à", "gràcies a", ["Grâce à toi, j'ai compris.", "Gràcies a tu, ho he entès.", "Grâce à"]),
  c("à cause de", "a causa de", ["Le train est en retard à cause de la neige.", "El tren va tard a causa de la neu.", "à cause de"]),
  c("sinon", "si no / altrament", ["Dépêche-toi, sinon on va rater le bus.", "Afanya't, si no perdrem l'autobús.", "sinon"]),
  c("pendant que", "mentre", ["Je lis pendant que tu cuisines.", "Llegeixo mentre tu cuines.", "pendant que"]),
  c("après", "després de", ["On se voit après le travail.", "Ens veiem després de la feina.", "après"]),
  c("avant", "abans de", ["Lave-toi les mains avant le repas.", "Renta't les mans abans de dinar.", "avant"]),
  c("surtout", "sobretot", ["J'aime les fruits, surtout les fraises.", "M'agrada la fruita, sobretot les maduixes.", "surtout"]),
  c("même si", "encara que / fins i tot si", ["Je sors même si je suis fatigué.", "Surto encara que estigui cansat.", "même si"]),
  c("quand", "quan", ["Appelle-moi quand tu arrives.", "Truca'm quan arribis.", "quand"]),
  c("ou", "o", ["Tu veux du thé ou du café ?", "Vols te o cafè?", "ou"]),
];

const t = deck("time");
const time: VocabularyItem[] = [
  t("aujourd'hui", "avui", ["Aujourd'hui, il fait beau.", "Avui fa bon temps.", "Aujourd'hui"]),
  t("demain", "demà", ["À demain !", "Fins demà!", "demain"]),
  t("hier", "ahir", ["Hier, je suis allé au cinéma.", "Ahir vaig anar al cinema.", "Hier"]),
  t("maintenant", "ara", ["Je dois partir maintenant.", "He de marxar ara.", "maintenant"]),
  t("toujours", "sempre", ["Il est toujours en retard.", "Sempre arriba tard.", "toujours"]),
  t("souvent", "sovint", ["Je vais souvent à la plage.", "Vaig sovint a la platja.", "souvent"]),
  t("parfois", "a vegades", ["Parfois, je travaille le samedi.", "A vegades, treballo el dissabte.", "Parfois"]),
  t("le matin", "el matí", ["Je bois un café le matin.", "Bec un cafè al matí.", "matin"]),
  t("l'après-midi", "la tarda", ["On se voit cet après-midi.", "Ens veiem aquesta tarda.", "après-midi"], { gender: "m" }),
  t("le soir", "el vespre", ["Je lis le soir.", "Llegeixo al vespre.", "soir"]),
  t("la nuit", "la nit", ["Bonne nuit !", "Bona nit!", "nuit"]),
  t("la journée", "el dia (sencer)", ["Bonne journée !", "Bon dia!", "journée"]),
  t("le week-end", "el cap de setmana", ["Bon week-end !", "Bon cap de setmana!", "week-end"]),
  t("le mois", "el mes", ["Le mois prochain, je pars.", "El mes que ve, marxo.", "mois"]),
  t("bientôt", "aviat", ["À bientôt !", "Fins aviat!", "bientôt"]),
  t("tard", "tard", ["Il est tard.", "És tard.", "tard"]),
  t("tôt", "d'hora", ["Je me lève tôt.", "M'aixeco d'hora.", "tôt"]),
  t("longtemps", "molt de temps", ["J'ai attendu longtemps.", "He esperat molt de temps.", "longtemps"]),
  t("le lendemain", "l'endemà", ["Le lendemain, il est parti.", "L'endemà, va marxar.", "lendemain"]),
  t("lundi", "dilluns", ["Le magasin est fermé le lundi.", "La botiga tanca els dilluns.", "lundi"]),
  t("samedi", "dissabte", ["On sort samedi soir ?", "Sortim dissabte al vespre?", "samedi"]),
  t("dimanche", "diumenge", ["Dimanche, je me repose.", "Diumenge descanso.", "Dimanche"]),
];

const h = deck("home");
const home: VocabularyItem[] = [
  h("la maison", "la casa", ["Ma maison est petite.", "La meva casa és petita.", "maison"]),
  h("la voiture", "el cotxe", ["Ma voiture est en panne.", "El meu cotxe està avariat.", "voiture"]),
  h("le lit", "el llit", ["Je vais au lit.", "Me'n vaig al llit.", "lit"]),
  h("la table", "la taula", ["Le dîner est sur la table.", "El sopar és a taula.", "table"]),
  h("la chaise", "la cadira", ["Prends une chaise.", "Agafa una cadira.", "chaise"]),
  h("le livre", "el llibre", ["Ce livre est génial.", "Aquest llibre és genial.", "livre"]),
  h("la fenêtre", "la finestra", ["Ouvre la fenêtre.", "Obre la finestra.", "fenêtre"]),
  h("la cuisine", "la cuina", ["Il est dans la cuisine.", "És a la cuina.", "cuisine"]),
  h("la chambre", "l'habitació / el dormitori", ["Ma chambre est au premier étage.", "La meva habitació és al primer pis.", "chambre"]),
  h("la salle de bains", "el bany", ["La salle de bains est à gauche.", "El bany és a l'esquerra.", "salle de bains"]),
  h("la clé", "la clau", ["J'ai perdu ma clé.", "He perdut la clau.", "clé"]),
  h("le téléphone", "el telèfon", ["Mon téléphone sonne.", "El meu telèfon sona.", "téléphone"]),
  h("l'ordinateur", "l'ordinador", ["Mon ordinateur est lent.", "El meu ordinador va lent.", "ordinateur"], { gender: "m" }),
  h("le sac", "la bossa / la motxilla", ["Mon sac est lourd.", "La meva bossa pesa molt.", "sac"]),
  h("la lumière", "la llum", ["Éteins la lumière.", "Apaga el llum.", "lumière"]),
  h("le miroir", "el mirall", ["Il se regarde dans le miroir.", "Es mira al mirall.", "miroir"]),
  h("l'escalier", "l'escala", ["Je prends l'escalier.", "Pujo per l'escala.", "escalier"], { gender: "m" }),
  h("le canapé", "el sofà", ["Le chat dort sur le canapé.", "El gat dorm al sofà.", "canapé"]),
  h("la douche", "la dutxa", ["Je prends une douche.", "Em dutxo.", "douche"]),
  h("le jardin", "el jardí", ["Les enfants jouent dans le jardin.", "Els nens juguen al jardí.", "jardin"]),
];

const f = deck("food");
const food: VocabularyItem[] = [
  f("le pain", "el pa", ["Je vais acheter du pain.", "Vaig a comprar pa.", "pain"]),
  f("l'eau", "l'aigua", ["Un verre d'eau, s'il vous plaît.", "Un got d'aigua, si us plau.", "eau"], { gender: "f" }),
  f("le vin", "el vi", ["Un verre de vin rouge.", "Una copa de vi negre.", "vin"]),
  f("le lait", "la llet", ["Un café au lait.", "Un cafè amb llet.", "lait"]),
  f("le fromage", "el formatge", ["La France a beaucoup de fromages.", "França té molts formatges.", "fromages"]),
  f("la viande", "la carn", ["Je ne mange pas de viande.", "No menjo carn.", "viande"], {
    falseFriend: "Viande = carn. Catalan «vianda» is an old word for food in general.",
  }),
  f("le poisson", "el peix", ["Le poisson est frais.", "El peix és fresc.", "poisson"], {
    falseFriend: "Poisson = peix. Careful: «poison» (one s) means verí.",
  }),
  f("le poulet", "el pollastre", ["Du poulet avec des frites.", "Pollastre amb patates fregides.", "poulet"]),
  f("l'œuf", "l'ou", ["Je mange un œuf au petit-déjeuner.", "Menjo un ou per esmorzar.", "œuf"], { gender: "m" }),
  f("la pomme", "la poma", ["Une pomme par jour.", "Una poma al dia.", "pomme"]),
  f("le fruit", "la fruita", ["Je mange un fruit.", "Menjo una fruita.", "fruit"]),
  f("les légumes", "les verdures", ["Mange tes légumes !", "Menja't la verdura!", "légumes"], { gender: "m" }),
  f("la pomme de terre", "la patata", ["Une soupe de pommes de terre.", "Una sopa de patates.", "pommes de terre"]),
  f("le sel", "la sal", ["Passe-moi le sel.", "Passa'm la sal.", "sel"]),
  f("le sucre", "el sucre", ["Sans sucre, merci.", "Sense sucre, gràcies.", "sucre"]),
  f("le beurre", "la mantega", ["Du pain avec du beurre.", "Pa amb mantega.", "beurre"]),
  f("le riz", "l'arròs", ["Du riz avec des légumes.", "Arròs amb verdures.", "riz"]),
  f("le petit-déjeuner", "l'esmorzar", ["Le petit-déjeuner est prêt.", "L'esmorzar és a punt.", "petit-déjeuner"]),
  f("le déjeuner", "el dinar", ["On se voit pour le déjeuner ?", "Ens veiem per dinar?", "déjeuner"], {
    falseFriend: "Déjeuner = dinar (lunch). Catalan «dinar» is not «dîner»!",
  }),
  f("le dîner", "el sopar", ["Le dîner est à huit heures.", "El sopar és a les vuit.", "dîner"], {
    falseFriend: "Dîner = sopar (dinner). Catalan «dinar» (lunch) is «déjeuner».",
  }),
  f("le repas", "l'àpat / el menjar", ["Le repas est prêt.", "El menjar és a punt.", "repas"]),
  f("la fraise", "la maduixa", ["J'adore les fraises.", "M'encanten les maduixes.", "fraises"]),
  f("le gâteau", "el pastís", ["Un gâteau au chocolat.", "Un pastís de xocolata.", "gâteau"]),
  f("le café", "el cafè", ["Un café, s'il vous plaît.", "Un cafè, si us plau.", "café"]),
  f("la bière", "la cervesa", ["Une bière bien fraîche.", "Una cervesa ben freda.", "bière"]),
  f("l'addition", "el compte", ["L'addition, s'il vous plaît.", "El compte, si us plau.", "addition"], {
    gender: "f",
    falseFriend: "At a restaurant, l'addition = el compte (the bill).",
  }),
];

const fe = deck("feelings");
const feelings: VocabularyItem[] = [
  fe("heureux / heureuse", "feliç", ["Je suis très heureux.", "Sóc molt feliç.", "heureux"]),
  fe("triste", "trist / trista", ["Pourquoi tu es triste ?", "Per què estàs trist?", "triste"]),
  fe("fatigué / fatiguée", "cansat / cansada", ["Je suis fatiguée ce soir.", "Estic cansada aquest vespre.", "fatiguée"]),
  fe("content / contente", "content / contenta", ["Elle est contente de te voir.", "Està contenta de veure't.", "contente"]),
  fe("en colère", "enfadat / enfadada", ["Il est en colère contre moi.", "Està enfadat amb mi.", "en colère"]),
  fe("avoir peur", "tenir por", ["J'ai peur du noir.", "Tinc por de la foscor.", "peur"]),
  fe("avoir faim", "tenir gana", ["J'ai très faim.", "Tinc molta gana.", "faim"]),
  fe("avoir soif", "tenir set", ["Tu as soif ?", "Tens set?", "soif"]),
  fe("avoir froid", "tenir fred", ["J'ai froid aux mains.", "Tinc fred a les mans.", "froid"]),
  fe("avoir chaud", "tenir calor", ["J'ai chaud, ouvre la fenêtre.", "Tinc calor, obre la finestra.", "chaud"]),
  fe("malade", "malalt / malalta", ["Je suis malade aujourd'hui.", "Avui estic malalt.", "malade"]),
  fe("inquiet / inquiète", "preocupat / preocupada", ["Ta mère est inquiète.", "La teva mare està preocupada.", "inquiète"], {
    falseFriend: "Inquiet = preocupat. Catalan «inquiet» (restless) is «agité».",
  }),
  fe("nerveux / nerveuse", "nerviós / nerviosa", ["Je suis nerveux avant l'examen.", "Estic nerviós abans de l'examen.", "nerveux"]),
  fe("surpris / surprise", "sorprès / sorpresa", ["Je suis surpris de te voir ici.", "Em sorprèn veure't aquí.", "surpris"]),
  fe("s'ennuyer", "avorrir-se", ["Je m'ennuie à la maison.", "M'avorreixo a casa.", "ennuie"]),
  fe("l'amour", "l'amor", ["L'amour est aveugle.", "L'amor és cec.", "amour"], { gender: "m" }),
  fe("la joie", "l'alegria", ["Quelle joie de te revoir !", "Quina alegria tornar-te a veure!", "joie"], {
    falseFriend: "Joie = alegria. Catalan «joia» (jewel) is «bijou».",
  }),
];

const p = deck("people");
const people: VocabularyItem[] = [
  p("la famille", "la família", ["Ma famille habite à Lyon.", "La meva família viu a Lió.", "famille"]),
  p("le père", "el pare", ["Mon père est professeur.", "El meu pare és professor.", "père"]),
  p("la mère", "la mare", ["Ma mère cuisine très bien.", "La meva mare cuina molt bé.", "mère"]),
  p("le frère", "el germà", ["J'ai un frère.", "Tinc un germà.", "frère"]),
  p("la sœur", "la germana", ["Ma sœur est plus jeune que moi.", "La meva germana és més jove que jo.", "sœur"]),
  p("le fils", "el fill", ["Leur fils a cinq ans.", "El seu fill té cinc anys.", "fils"]),
  p("la fille", "la filla / la noia", ["Leur fille est étudiante.", "La seva filla és estudiant.", "fille"]),
  p("le mari", "el marit", ["Je te présente mon mari.", "Et presento el meu marit.", "mari"]),
  p("les parents", "els pares", ["Mes parents habitent à la campagne.", "Els meus pares viuen al camp.", "parents"], {
    gender: "m",
    falseFriend: "Parents = els pares. Catalan «parents» (relatives) is «la famille».",
  }),
  p("le grand-père", "l'avi", ["Mon grand-père a quatre-vingts ans.", "El meu avi té vuitanta anys.", "grand-père"]),
  p("la grand-mère", "l'àvia", ["Ma grand-mère fait des gâteaux.", "La meva àvia fa pastissos.", "grand-mère"]),
  p("l'oncle", "l'oncle", ["Mon oncle habite à Marseille.", "El meu oncle viu a Marsella.", "oncle"], { gender: "m" }),
  p("la tante", "la tia", ["Ma tante est très drôle.", "La meva tia és molt divertida.", "tante"]),
  p("le cousin / la cousine", "el cosí / la cosina", ["Mon cousin vient ce week-end.", "El meu cosí ve aquest cap de setmana.", "cousin"]),
  p("le voisin / la voisine", "el veí / la veïna", ["Notre voisin est sympa.", "El nostre veí és simpàtic.", "voisin"]),
  p("le garçon", "el noi", ["Le garçon joue au foot.", "El noi juga a futbol.", "garçon"]),
  p("les gens", "la gent", ["Les gens sont gentils ici.", "La gent és amable aquí.", "gens"], { gender: "m" }),
  p("le copain / la copine", "l'amic / la parella", ["Je sors avec des copains.", "Surto amb uns amics.", "copains"]),
  p("le bébé", "el nadó", ["Le bébé dort.", "El nadó dorm.", "bébé"]),
];

const ci = deck("city");
const city: VocabularyItem[] = [
  ci("la rue", "el carrer", ["J'habite dans cette rue.", "Visc en aquest carrer.", "rue"]),
  ci("la gare", "l'estació (de tren)", ["Où est la gare ?", "On és l'estació?", "gare"]),
  ci("le train", "el tren", ["Le train part à huit heures.", "El tren surt a les vuit.", "train"]),
  ci("l'avion", "l'avió", ["Je prends l'avion demain.", "Demà agafo l'avió.", "avion"], { gender: "m" }),
  ci("le billet", "el bitllet", ["Un billet pour Paris, s'il vous plaît.", "Un bitllet per a París, si us plau.", "billet"]),
  ci("la plage", "la platja", ["On va à la plage ?", "Anem a la platja?", "plage"]),
  ci("la mer", "el mar", ["La mer est calme.", "El mar està en calma.", "mer"]),
  ci("la montagne", "la muntanya", ["Je préfère la montagne.", "Prefereixo la muntanya.", "montagne"]),
  ci("le magasin", "la botiga", ["Le magasin ouvre à dix heures.", "La botiga obre a les deu.", "magasin"], {
    falseFriend: "Magasin = botiga. Catalan «magatzem» (warehouse) is «entrepôt».",
  }),
  ci("le marché", "el mercat", ["J'achète des fruits au marché.", "Compro fruita al mercat.", "marché"]),
  ci("l'hôtel", "l'hotel", ["L'hôtel est près de la gare.", "L'hotel és a prop de l'estació.", "hôtel"], { gender: "m" }),
  ci("à gauche", "a l'esquerra", ["Tournez à gauche.", "Gireu a l'esquerra.", "à gauche"]),
  ci("à droite", "a la dreta", ["C'est à droite.", "És a la dreta.", "à droite"]),
  ci("tout droit", "tot recte", ["Continuez tout droit.", "Continueu tot recte.", "tout droit"]),
  ci("loin", "lluny", ["C'est loin d'ici ?", "És lluny d'aquí?", "loin"]),
  ci("près", "a prop", ["La plage est tout près.", "La platja és molt a prop.", "près"]),
  ci("le voyage", "el viatge", ["Bon voyage !", "Bon viatge!", "voyage"]),
  ci("la valise", "la maleta", ["Ma valise est trop lourde.", "La meva maleta pesa massa.", "valise"]),
  ci("le quartier", "el barri", ["C'est un quartier tranquille.", "És un barri tranquil.", "quartier"]),
];

const w = deck("work");
const work: VocabularyItem[] = [
  w("le travail", "la feina / el treball", ["Je vais au travail à vélo.", "Vaig a la feina amb bicicleta.", "travail"]),
  w("le bureau", "l'oficina / el despatx", ["Je suis au bureau jusqu'à six heures.", "Sóc a l'oficina fins a les sis.", "bureau"]),
  w("la réunion", "la reunió", ["J'ai une réunion à dix heures.", "Tinc una reunió a les deu.", "réunion"]),
  w("le patron / la patronne", "el cap / la cap", ["Mon patron est en vacances.", "El meu cap és de vacances.", "patron"]),
  w("le collègue / la collègue", "el company / la companya de feina", ["Je déjeune avec mes collègues.", "Dino amb els companys de feina.", "collègues"]),
  w("le salaire", "el sou", ["Il a un bon salaire.", "Té un bon sou.", "salaire"]),
  w("l'école", "l'escola", ["Les enfants sont à l'école.", "Els nens són a l'escola.", "école"], { gender: "f" }),
  w("le professeur", "el professor / la professora", ["Le professeur explique bien.", "El professor explica bé.", "professeur"]),
  w("l'étudiant / l'étudiante", "l'estudiant / l'estudianta", ["C'est un étudiant en médecine.", "És un estudiant de medicina.", "étudiant"]),
  w("l'examen", "l'examen", ["J'ai réussi l'examen !", "He aprovat l'examen!", "examen"], { gender: "m" }),
  w("apprendre", "aprendre", ["J'apprends le français.", "Aprenc francès.", "apprends"]),
  w("oublier", "oblidar", ["J'ai oublié mon parapluie.", "M'he oblidat el paraigua.", "oublié"]),
  w("le stylo", "el bolígraf", ["Tu as un stylo ?", "Tens un bolígraf?", "stylo"]),
  w("la feuille", "el full / la fulla", ["Prenez une feuille.", "Agafeu un full.", "feuille"]),
  w("le cours", "la classe / el curs", ["Le cours commence à neuf heures.", "La classe comença a les nou.", "cours"]),
  w("l'entreprise", "l'empresa", ["Elle travaille dans une grande entreprise.", "Treballa en una gran empresa.", "entreprise"], { gender: "f" }),
];

const b = deck("body");
const body: VocabularyItem[] = [
  b("le corps", "el cos", ["Le corps humain.", "El cos humà.", "corps"]),
  b("le bras", "el braç", ["Je me suis cassé le bras.", "M'he trencat el braç.", "bras"]),
  b("la jambe", "la cama", ["J'ai mal à la jambe.", "Em fa mal la cama.", "jambe"]),
  b("le pied", "el peu", ["Je vais au travail à pied.", "Vaig a la feina a peu.", "pied"]),
  b("le dos", "l'esquena", ["J'ai mal au dos.", "Em fa mal l'esquena.", "dos"], {
    falseFriend: "Le dos = l'esquena. Catalan «dos» (two) is «deux».",
  }),
  b("le ventre", "la panxa", ["J'ai mal au ventre.", "Em fa mal la panxa.", "ventre"]),
  b("la bouche", "la boca", ["Ouvre la bouche.", "Obre la boca.", "bouche"]),
  b("le nez", "el nas", ["J'ai le nez qui coule.", "Em raja el nas.", "nez"]),
  b("l'oreille", "l'orella", ["J'ai mal à l'oreille.", "Em fa mal l'orella.", "oreille"], { gender: "f" }),
  b("la dent", "la dent", ["Je me brosse les dents.", "Em rento les dents.", "dents"]),
  b("le cœur", "el cor", ["Il a bon cœur.", "Té bon cor.", "cœur"]),
  b("le médecin", "el metge / la metgessa", ["Il faut aller chez le médecin.", "Cal anar al metge.", "médecin"]),
  b("l'hôpital", "l'hospital", ["Elle travaille à l'hôpital.", "Treballa a l'hospital.", "hôpital"], { gender: "m" }),
  b("le médicament", "el medicament", ["Prends ton médicament.", "Pren-te el medicament.", "médicament"]),
  b("avoir mal", "fer mal", ["J'ai mal aux pieds.", "Em fan mal els peus.", "mal"]),
  b("la grippe", "la grip", ["J'ai la grippe.", "Tinc la grip.", "grippe"]),
];

export const vocabulary: VocabularyItem[] = [
  ...essentials,
  ...connectors,
  ...time,
  ...home,
  ...food,
  ...feelings,
  ...people,
  ...city,
  ...work,
  ...body,
];

/** Gender from the article, or the explicit field for l' / les. */
export function genderOf(item: VocabularyItem): "m" | "f" | undefined {
  if (item.gender) return item.gender;
  if (item.word.includes("/")) return undefined; // "le cousin / la cousine": both genders
  if (/^(le|un) /i.test(item.word)) return "m";
  if (/^(la|une) /i.test(item.word)) return "f";
  return undefined;
}
