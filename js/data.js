/* Données du site, en français — à modifier ici.
 * Version anglaise des textes : js/data.en.js, à compléter en même temps (un texte absent s'affiche en français).
 *
 * IMAGES : déposer les fichiers dans /img en respectant ces noms (format réglable via IMG.ext) :
 *   img/hero/hero.webp           image du hero (large, ~2400 px de large)
 *   img/chapitres/ch1.webp … ch5.webp   une image par chapitre (16:9, ~1280x720)
 *   img/missions/1.webp … 91.webp  une image par mission, numéro = ordre dans l'histoire (16:9, ~960x540)
 *     -> générées par tools/images.mjs (déposer 1.jpg … 5.jpg dans img/chapitres/ ; missions téléchargées depuis gta.wiki)
 * Une image absente est remplacée automatiquement : mission -> image du chapitre -> illustration dessinée.
 *
 * MISSIONS : [numéro, nom, perso ("J", "L", "JL" ou ""), résumé, musiques?]
 *   musique : [titre, artiste, note?, signalé (1 si non confirmé)?]
 * Les chapitres sont déduits du numéro de mission via CH[].last.
 *
 * PERSOS : [id, nom, rang (2 jouable, 1 principal, 0 secondaire), rôle, missions]
 *   missions : numéros (de M ci-dessous) des missions principales où le perso apparaît, dans l'ordre.
 *   La première donne son chapitre d'apparition : le perso reste caché tant que ce chapitre n'est pas atteint.
 *   Les apparitions dans le générique du Prologue ne comptent pas (elles montrent des persos bien plus tardifs).
 *   Les jouables n'ont que [1] : ils sont dans toute l'histoire.
 *   Rôle : tel qu'à sa première apparition, sans rien révéler de la suite.
 *   Image : img/persos/<id>.webp (portrait) et img/persos/<id>-s.webp (vignette carrée), générées par tools/images.mjs.
 *   Source : gta.wiki (page « Characters in GTA VI », fiches des persos et des missions).
 *
 * LIEUX : [id, nom, type ("r" région, "v" ville, "q" quartier), où, description, missions]
 *   où : id d'un autre lieu de la liste, ou texte libre (comté).
 *   missions : missions principales où l'on se rend vraiment sur place (un lieu seulement cité ne compte pas).
 *   Chacune va au lieu le plus précis : une ville ou une région reprend d'elle-même celles des lieux qu'elle contient.
 *   Comme pour les persos, la première donne le chapitre d'apparition ; sans mission, le lieu est visible dès le chapitre 1.
 *   Non relevé faute de fiche ou de lieu précis : missions 24, 49 et 61.
 *   Image : img/lieux/<id>.webp (16:9) et img/lieux/<id>-s.webp (vignette carrée), générées par tools/images.mjs.
 *   Source : gta.wiki (fiches des lieux et des missions).
 *
 * GANGS : [id, nom, type ("g" gang, "o" organisation), genre, territoire, description, missions]
 *   Seulement les vrais gangs et organisations criminelles ou armées, pas les équipes de l'histoire (Raul, Kordell…).
 *   missions : missions principales où l'on a vraiment affaire à eux (être seulement cité ne compte pas).
 *   Même règle de chapitre que les lieux. Dardan passe dès la mission 11, mais comme simple chauffeur :
 *   la mafia albanaise commence donc à la 33.
 *   Image : img/gangs/<id>.webp (16:9) et img/gangs/<id>-s.webp (vignette carrée), générées par tools/images.mjs.
 *   Source : gta.wiki (fiches des gangs et des missions).
 */
window.GTA={
  IMG:{dir:"img",ext:"webp"},
  CH:[
 {n:1,last:22,t:"Just Like Paradise",p:"Leonida Keys · Hamlet",k:"keys",cc:"#1f8f9a",c:["#62cfc6","#ffd9a0","#ffb35c","#1f8f9a","#0e3a3f"]},
 {n:2,last:33,t:"Paradise Lost",p:"Port Gellhorn",k:"motel",cc:"#b4532f",c:["#a9472f","#f6b26b","#ffe08a","#5a2e22","#2a1410"]},
 {n:3,last:59,t:"Tits Ass Drug Money",p:"Vice City",k:"city",cc:"#d61f69",c:["#2a0f3d","#ff3d7f","#ffcf5c","#1a0b2a","#12061c"]},
 {n:4,last:84,t:"Vice City, Baby",p:"Ocean Beach",k:"beach",cc:"#d9652a",c:["#ff6f59","#ffd36e","#fff2c2","#f3c58a","#3b1630"]},
 {n:5,last:91,t:"Top of the World, Ma",p:"Le final",k:"top",cc:"#2f5d7c",c:["#0e1a2b","#3a6b8a","#fff6d6","#0a1420","#07101a"]}
],
  M:[
[1,"Prologue","L","En prison, Lucia plaide sa libération anticipée devant une conseillère ; des flashbacks reviennent sur le braquage qui l'y a envoyée.",[["Searching","Change","Générique d'ouverture"],["Starting From Zero","Justice ft. Michael McDonald","Générique d'ouverture"],["Drive","The Cars","Ouverture, côté Jason"],["My Only Vice","Justice ft. The Weeknd","",1]]],
[2,"Gone Fishing","J","Un dépôt de drogue tourne mal : Jason doit s'infiltrer dans un camp des Kingfishers pour sortir Donnie de là."],
[3,"Gear Up","J","Passage chez Ammu-Nation pour s'équiper d'une arme longue."],
[4,"Just A Scratch","J","Jason confie son Ganado cabossé à Joey pour réparation."],
[5,"Lab Fees","J","Tournée des loyers : la boutique de souvenirs cache un labo d'acide, et faute de cash Jason repart avec la marchandise."],
[6,"Unwanted Attention","J","Avec Cal, Jason récupère l'argent de Brian à la fourrière de la police de Hamlet."],
[7,"Pipework","J","Plomberie de dépannage : déboucher l'évier de Mandy pour qu'elle paie enfin son loyer."],
[8,"Hey Arnold!","J","Arnold, le courtier de Brian, ne donne plus de nouvelles. Jason et Cal partent à sa recherche."],
[9,"Island Dreams","J","Une plongée d'enterrement de vie de garçon qui sert de couverture à la chasse au trésor de Kenton."],
[10,"Feng Shui","J","Jason et Cal réaménagent la maison avant le retour de Lucia, puis session jeux vidéo."],
[11,"Coming Home","J","Lucia sort de prison ; Jason la récupère et l'emmène au Rusty Anchor.",[["Crazy for You","Lana Del Rey"]]],
[12,"Buck Me","J","Ouverture d'un compte Fleeca pour encaisser la paie des travaux d'intérêt général de Lucia."],
[13,"Clean Up After Donnie","J","Un colis perdu par Donnie émet un signal depuis les marais des Grassrivers."],
[14,"Down to Earth","J","Vol de contrebande en hydravion, avec Lucia à bord."],
[15,"Clear Skies","J","Escorte de l'avion de Pilot Pete aux côtés de Donnie, jusqu'à ce que le deal dérape.",[["Buy U a Drank","T-Pain","À la radio"]]],
[16,"Day Release","JL","Mattia et Kat embarquent le couple pour une journée en mer, puis une soirée.",[["Run Away With Me (Overmono Pegassi Mix)","Carly Rae Jepsen"]]],
[17,"Swamped","J","Un rendez-vous entre Brian, Lori et les Kingfishers vire à l'opération de sauvetage."],
[18,"Don Gone","J","Jason maquille le mobil-home de Donnie pour faire croire qu'il a quitté la ville.",[["Let My Love Open the Door","Pete Townshend","À la radio"]]],
[19,"Recalibration","J","Une journée pêche et barbecue avec Cal, en deuil."],
[20,"Tourist Trap","JL","Un job bien payé déraille à l'arrivée de flics corrompus ; le couple doit fuir.",[["The Night's Coming","Justice ft. Djo","",1]]],
[21,"Home Sweet Home","L","Lucia retourne chercher la planque de Jason avant que le couple ne quitte la ville.",[["Burn This Shit Down","Travis Scott","Tourne en boucle pendant la séquence de l'incendie"]]],
[22,"Discharge Time","JL","Dans la chambre d'hôpital de Jason, Lucia repousse des flics ripoux et des hommes masqués. Fin du chapitre 1.",[["Score original","Justice"]]],
[23,"What's in the Bag?","L","Planqués dans un motel de Port Gellhorn, ils découvrent une statuette et un disque dur pendant que la police leur colle l'attaque sur le dos."],
[24,"Ambulance Chaser","L","Faire disparaître l'ambulance de la fuite avant que la police ne remonte la piste."],
[25,"Just Moved In","L","Ravitaillement à la supérette voisine du motel."],
[26,"Girls' Trip","L","Jason a besoin d'antidouleurs : Lucia et Vicki remontent la piste jusqu'à Dunk."],
[27,"Moses","L","Lucia livre une voiture à Moses et apprend à voler et immatriculer des véhicules."],
[28,"Daily Driver","L","Récupérer un Canis Crawler de 1982 chez des clients qui n'ont jamais payé."],
[29,"Slam Dunk","L","Le plan de Dunk pour des antidouleurs plus forts passe par un complexe des Kolts."],
[30,"Breakfast Run","L","Un petit-déjeuner chez Hank's Waffles qui tourne en série de braquages.",[["Money for Nothing","Dire Straits","Démarre à l'entrée dans le diner"]]],
[31,"Coffee Break","JL","Le couple prépare un coup plus gros et décide de partir à Vice City chez Dre'Quan."],
[32,"Afternoon Delight","JL","Vicki propose de braquer son patron au Delights et de partager le butin."],
[33,"Checking Out","JL","Le motel est attaqué, fuite vers Vice City. Fin du chapitre 2."],
[34,"Welcome to Vice City","JL","Arrivée à Vice City et retrouvailles avec Dre'Quan."],
[35,"Dealer's Choice","J","Pour régler la dette de l'appart, Boobie envoie Jason sur un deal avec Dre'Quan."],
[36,"Meet the Heders","JL","Double rencard avec Brian et Lori."],
[37,"Dubious Provenance","JL","Direction un antiquaire pour comprendre ce qu'est cette statuette.",[["Vision of Love","Mariah Carey","À la radio"]]],
[38,"Mami Knows Best","L","Lucia renoue avec sa mère, Mia."],
[39,"South Leonida Real Estate","L","Une deuxième visite à Mia entraîne Lucia dans un affrontement avec M7."],
[40,"Tyrone","J","Jason vient demander du travail à Tyrone."],
[41,"Here, Kitty Kitty","J","Pour Tyrone, Jason part à la recherche d'un certain Charles."],
[42,"Car Service","L","Lucia vole une voiture pour Raul."],
[43,"Top Billing","JL","Concert live de Real Dimez.",[["Titre non identifié","Real Dimez","En concert"]]],
[44,"Boobie Time","J","Jason fait le chauffeur de Boobie dans Vice City."],
[45,"First Impressions","JL","Première rencontre avec Raul et son équipe."],
[46,"Caught Slipping","JL","Le couple tombe sur un cambriolage et l'interrompt."],
[47,"Crosstown Traffic","JL","Lucia file un membre de gang pour Raul pendant que Jason rencontre Karim."],
[48,"Credit Check","JL","Raul invite le couple dans sa base pour leur présenter l'équipe."],
[49,"Steal the Zorrusso for Randy","JL","Vol d'une Granforma Zorrusso haut de gamme pour Randy ; c'est ici qu'on récupère le cloneur de clés."],
[50,"Sinfrontera National Bank","JL","Repérages de la banque avant le casse."],
[51,"Security Expert","JL","Rencontre avec Nicole, l'experte qui peut faire sauter la sécurité."],
[52,"Ride or Die","J","Dre'Quan a des ennuis et Jason répond présent."],
[53,"Company Property","JL","Coup de main à Brian pour déplacer une cargaison d'armes."],
[54,"The Missing Link","L","Lucia rencontre Andrea ; la piste mène à un combat de coqs.",[["Chorrito Pa Las Animas","Feid","Au combat de coqs"]]],
[55,"Safe Word","JL","Voler un coffre d'entraînement et apprendre à le percer."],
[56,"Cooties","L","Lucia donne un coup de main sur le tournage d'un clip.",[["Cooties","Real Dimez","Tournage du clip"],["Cooties (Remix)","Real Dimez x Sexyy Red","Tournage du clip"]]],
[57,"Bricked Up","JL","Le couple accepte un job pour Boobie."],
[58,"Hidden Charges","JL","Réunion en salle de planification et préparation des explosifs."],
[59,"The Cartel Heist","JL","L'équipe de Raul frappe la Sinfrontera National Bank. Fin du chapitre 3."],
[60,"Ocean Beach","JL","Installation dans une nouvelle base à Ocean Beach."],
[61,"Another Life","L","Lucia se replonge dans son passé."],
[62,"Company Cars","JL","Récupérer de nouveaux véhicules pour les jobs à venir.",[["Big Pimpin'","Jay-Z","À la radio"]]],
[63,"Lawyer Up","JL","Rencontre avec l'avocat Abe Gonzalez."],
[64,"Party Hard","JL","Garde rapprochée pour une célébrité."],
[65,"Heavy Lifting","JL","Une livraison à assurer."],
[66,"Photo/Shoot","JL","Shooting promo avec Dre'Quan."],
[67,"Making Gainz","L","Raul expose son plan ; Lucia fait une rencontre à la salle de sport.",[["All Again","Rose Gray","Ajax Gym"],["4eva","Shygirl, Kingdom, Empress Of, Club Shy","Ajax Gym"]]],
[68,"Watch It","J","Jason et Dre'Quan rencontrent un patron de boîte de nuit."],
[69,"Cash Injections","L","Lucia passe du temps avec Nate et aide un associé.",[["Hit 'Em Up Style (Oops!)","Blu Cantrell"]]],
[70,"Amateur Hour","L","Lucia aide Cisco à tenir tête à un réalisateur de films X."],
[71,"Dirty Work","JL","Régler le cas Raina tout en avançant sur le coup de l'aéroport.",[["Suzuki","Fuerza Regida"]]],
[72,"Too Much Baggage","J","Jason se fait embaucher comme bagagiste pour repérer l'aéroport."],
[73,"Adventures in Babysitting","J","Jason assure la sécurité d'une boîte de nuit pour Andrés.",[["Chimicalissimo","Argoman","En boîte de nuit"]]],
[74,"Fresh Evidence","J","Jason et Dre'Quan volent des documents compromettants."],
[75,"Power Play","","Aider l'équipe de Kordell et récolter des infos pour le coup de l'aéroport."],
[76,"Child's Play","JL","Sauver Rafa de ses ravisseurs."],
[77,"Headliners","JL","Real Dimez se produit au VYB ; le couple gère la soirée de lancement."],
[78,"Close Surveillance","J","Surveillance des cibles au drone espion."],
[79,"Delivery Method","J","Jason passe sous couverture pour aider Andrea."],
[80,"Team Building","L","Lucia rencontre Kordell et doit faire ses preuves devant son équipe."],
[81,"Fully Catered","JL","Voler un camion de traiteur pour le coup de l'aéroport."],
[82,"VCIA Takedown","JL","Le casse de l'aéroport international de Vice City est lancé."],
[83,"Sunset","JL","Après le casse, le couple cherche des réponses."],
[84,"Starting From Zero","","Dernière mission du chapitre 4."],
[85,"Bird in the Hand","JL","Voler un véhicule pour la prochaine opération."],
[86,"Taking Liberties","","Un nouveau plan prend forme."],
[87,"VC Baby","","Mattia demande un coup de main."],
[88,"Doggie Bag","","Rencontrer Vinny et retrouver la marchandise."],
[89,"Operation Savage Glory","","Récupérer une cargaison de valeur."],
[90,"Protective Custody","JL","Jason et Lucia font équipe et retrouvent Abe."],
[91,"The End of the Road","","La dernière mission de l'histoire.",[["My Only Vice","Justice ft. The Weeknd"],["Flower in a Hurricane","Justice ft. Tame Impala, SZA, King Gizzard & the Lizard Wizard","Sur une des fins",1]]]
],
  PERSOS:[
["lucia","Lucia Caminos",2,"Tout juste sortie de prison, elle veut enfin une vie meilleure.",[1]],
["jason","Jason Duval",2,"Ancien militaire, il fait le passeur pour des trafiquants dans les Keys.",[1]],
["cal","Cal Hampton",1,"Le pote de Jason, associé de Brian, qui épie les radios des garde-côtes et collectionne les théories du complot.",[2,6,8,10,19,35]],
["brian","Brian Heder",1,"Vétéran du trafic de drogue dans les Keys, à la fois patron et propriétaire de Jason.",[2,5,6,7,8,11,14,15,17,18,36,53]],
["donnie","Donnie Carter",1,"Le pilote de Brian, qui largue la marchandise depuis son Dodo.",[2,11,13,15,17]],
["joey","Joey",0,"Mécanicien de Key Lento, patron de Coastal Auto Care.",[4]],
["mandy","Mandy",0,"Locataire de Brian à Key Lento, toujours en retard sur son loyer.",[7,21]],
["arnold","Arnold",0,"Le courtier de Brian.",[8]],
["kenton","Kenton Rees",0,"Chasseur de trésor originaire de Trinité-et-Tobago, ami de Brian.",[8,9]],
["kat","Katerina Rosselli",1,"Kat, codétenue de Lucia à Hamlet, enceinte et en couple avec Mattia.",[11,16,20,87,91]],
["mattia","Mattia Tauro",1,"Le copain de Kat, figure de la nuit qui connaît du monde.",[11,16,20,84,86,87,91]],
["lori","Lori Heder",1,"La troisième femme de Brian.",[11,17,36]],
["andy","Andy Lee-Scott",0,"Vieil ami de Lucia, barman au Manatee's Rest.",[11,21]],
["dardan","Dardan",0,"Un homme de la mafia albanaise.",[11,84,85,87,89,90,91]],
["tomas","Tomás Caminos",1,"Le fils de Lucia, élevé par sa famille dans le Liberty State.",[12,58,61,81,91]],
["pete","Pilot Pete",0,"Pilote, contrebandier d'armes et de drogue.",[15,53]],
["mendez","Aldo Méndez",1,"Capitaine de police, qui croise la route du couple bien plus souvent qu'il ne faudrait.",[20,23,57,83]],
["linda","Linda Sykes",0,"Gérante de nuit du Starlet Motel.",[23,33]],
["vicki","Vicki",0,"Barmaid et strip-teaseuse au Delights, voisine de chambre au Starlet Motel.",[26,31,32]],
["dunk","Dunk Porter",0,"Dealer installé dans un mobil-home de Port Gellhorn.",[26,29]],
["moses","Moses Watkins",0,"Receleur et mécanicien de Port Gellhorn, patron de Watkins Auto Parts.",[27,28,30]],
["drequan","Dre'Quan Priest",1,"Ami de lycée de Jason, petit rappeur qui fait tourner le label Only Raw Records.",[31,33,34,35,43,44,52,56,62,66,68,74,77]],
["wyman","Wyman",0,"Mécanicien, patron de la casse Wyman's World Auto Salvage.",[31]],
["boobie","Boobie Ike",1,"Magnat de l'immobilier, patron du Jack of Hearts et producteur de musique.",[34,35,40,44,57]],
["evelyn","Evelyn Andrews",0,"Collectionneuse, propriétaire d'Andrews Antiques à Capri.",[37]],
["benedict","Benedict Halifax",0,"Antiquaire de Capri à l'accent anglais un peu trop appuyé.",[37]],
["mia","Mia Caminos",1,"La mère de Lucia, agente immobilière qui a du mal à joindre les deux bouts.",[38,39,91]],
["tyrone","Tyrone Russo",0,"Dealer et receleur de La Perle.",[40,41]],
["raul","Raul Bautista",1,"Braqueur de banques chevronné de Vice City.",[42,45,47,48,50,51,53,54,55,58,59,60,65,67,75,80,81,82,83]],
["randy","Randy Kozlov",0,"Receleur de voitures installé à Balsero.",[42,49]],
["baeluxe","Bae-Luxe",1,"Une moitié du duo de rap Real Dimez, avec Roxy.",[43,56,77]],
["roxy","Roxy",1,"L'autre moitié de Real Dimez, avec Bae-Luxe.",[43,56,77]],
["dwnply","DWNPLY",0,"Artiste de la scène rap de Vice City.",[43,52,56,77]],
["yasmani","Yasmani Cabrera",0,"Receleur de Little Cuba, spécialiste des bijoux et des billets marqués.",[44]],
["karim","Karim",1,"Le spécialiste tech de l'équipe de Raul.",[47,48,50,54,55,58,59,65,71,72,78,81,82]],
["andrea","Andrea",1,"Membre de l'équipe de Raul, chargée des communications et des déguisements.",[48,50,51,54,55,59,67,71,72,75,79,82]],
["felipe","Felipe",0,"Chauffeur et logistique de l'équipe de Raul.",[48,53,55,59]],
["valentina","Valentina",1,"Comptable aux contacts dans tout Vice City, proche de Raul.",[48,60,62,64,82,83]],
["nicole","Nicole Park",0,"Experte en sécurité de la Sinfrontera National Bank.",[50,51,55,59]],
["santino","Santino",0,"Concierge du Y Hotel de Vice City.",[60,62]],
["abe","Abraham Gonzalez",1,"Abe, avocat de Vice City, associé du cabinet Lucretia Law Group.",[60,63,76,82,90]],
["andres","Andrés de León",1,"Star de télénovela, mari de Petra Navarro.",[64,73,76]],
["petra","Petra Navarro",0,"Directrice des opérations de Megamundo, fille de César Navarro.",[64,73,76]],
["cesar","César Navarro",0,"Le patron de la chaîne Megamundo.",[64,73,76]],
["gustavo","Gustavo Herrera",0,"Chef de la sécurité de César Navarro.",[64,73,76]],
["kordell","Kordell Grant",1,"Culturiste à la tête de sa propre équipe, basée à l'Ajax Gym.",[65,67,71,75,80,82]],
["nate","Nate Bozer",1,"Culturiste de l'équipe de Kordell, à l'Ajax Gym.",[65,67,69,71,75,78,82]],
["cisco","Francisco Delgado",0,"Cisco, culturiste de l'équipe de Kordell.",[65,67,70,71,75,78,80,82]],
["raina","Raina Koleva",0,"Culturiste russe de l'équipe de Kordell.",[65,67,70,71,82]],
["giorgio","Giorgio Gallo",1,"Héritier italien de la compagnie maritime Bilgeco.",[65,82,84,85,86,87,88,89,90,91]],
["kd","KD",0,"Promoteur de soirées à Vice City.",[66,68,77]],
["royce","Royce Jones",0,"Promoteur, patron de la boîte VYB à Vice Beach.",[66,68,74,77]],
["omar","Omar Dawoud",0,"Chef bagagiste à l'aéroport international de Vice City.",[72,78,82]],
["rafa","Rafa",0,"Le jeune fils, très gâté, d'Andrés et Petra.",[73,76]],
["camila","Camila Fuentes",0,"Sénatrice de Leonida, ancienne chanteuse et actrice.",[78,82,85]],
["vinny","Vinny Capsik",0,"Ancien des ORCAs de la Navy, engagé par Giorgio Gallo.",[85,88,89]],
["kevin","Kevin Kueh",0,"Ancien des ORCAs de la Navy, engagé par Giorgio Gallo.",[85,88,89]],
["liz","Liz Jackson",0,"Ancienne des ORCAs de la Navy, engagée par Giorgio Gallo.",[85,88,89]],
["niko","Niko Bellic",0,"Tueur à gages au service d'un syndicat du crime albanais.",[86,89]],
["danica","Danica Howard",0,"Procureure de l'État de Leonida.",[90,91]]
],
  LIEUX:[
["keys","Leonida Keys","r","Comté de Mariana","Un chapelet d'îles tropicales reliées par des ponts, à l'extrême sud de l'État.",[6,85]],
["grassrivers","Grassrivers","r","Comté de Mariana","Des marais et des mangroves à perte de vue, royaume des alligators et des hydroglisseurs.",[2,13,14,17,20]],
["kalaga","Mount Kalaga National Park","r","Comté de Lummox","Forêts, canyons et montagnes à la frontière nord : chasse, pêche et pistes tout-terrain.",[]],
["lake","Lake Leonida","r","Comtés de Kelly et Leonard","Le plus grand lac de l'État, bordé de marécages et presque sans constructions.",[]],
["vicecity","Vice City","v","Comté de Vice-Dale","La métropole de Leonida : néons, gratte-ciel, fêtes et argent facile.",[54,72,79,81,82]],
["vicebeach","Vice Beach","v","Comté de Vice-Dale","La voisine balnéaire de Vice City, ses plages, ses nuits et ses façades Art déco.",[85,89]],
["gellhorn","Port Gellhorn","v","Comté de Kelly","La côte oubliée : motels bon marché, attractions fermées et centres commerciaux vides.",[23,25,26,27,28,29,30,31,32,33]],
["keylento","Key Lento","v","keys","L'île la plus peuplée des Keys, étirée le long de la Sunbelt Highway.",[2,3,4,5,7,8,9,10,11,12,13,14,16,17,18,19,20,21]],
["hamlet","Hamlet","v","Comté de Vice-Dale","Banlieue au sud de Vice City, porte d'entrée des Grassrivers et des Keys, dominée par sa prison.",[1,6,11,30,38,39,53,90]],
["capri","Capri","v","Comté de Mariana","La troisième ville de l'État, chic et côtière, avec ses boutiques de luxe et ses villas sur l'eau.",[37]],
["watson","Watson Bay","v","grassrivers","Petite ville portuaire perdue au milieu des Grassrivers, entre marinas et bars sur pilotis.",[30,54]],
["southwind","Southwind","v","keys","Minuscule bourg de Goose Key, au point de départ de l'U.S. Route 1.",[15]],
["ambrosia","Ambrosia","v","Comté de Kelly","La ville du sucre : une immense raffinerie et des champs de canne qui brûlent à l'horizon.",[30,37]],
["grayson","Grayson","v","Comté de Lummox","Une poignée de bâtiments à flanc de montagne au bord de la baie de San Malo.",[]],
["millport","Millport","v","Comté de Lummox","Port du nord-est qui vit au rythme de sa papeterie et de l'exploitation forestière.",[]],
["bonanza","Bonanza","v","Comté de Lummox","Ancien port minier à la pointe nord de Leonida, presque à l'abandon.",[]],
["waning","Waning Sands","v","Comté de Leonard","Banlieue côtière en plein chantier au nord de Vice City, avec ses lotissements tout neufs.",[51]],
["belville","Belville","v","Comté de Leonard","Banlieue pavillonnaire typique, posée entre les champs de canne et les canaux.",[]],
["balsero","Balsero","q","vicecity","Zone industrielle au nord de l'aéroport, entre gare de triage et cimenterie.",[42]],
["bayside","Bayside","q","vicecity","Tours d'habitation avec vue directe sur la baie.",[36,37,45,46,57,60,62]],
["crosstown","Crosstown","q","vicecity","Le carrefour de la ville, au pied des échangeurs, où se trouve le Jack of Hearts.",[34,35,43,44,46,52,56,65,74]],
["downtown","Downtown Vice City","q","vicecity","Le centre-ville, ses gratte-ciel et son front de mer.",[16,58,63,64,76,90]],
["laperle","La Perle","q","vicecity","Le quartier haïtien, reconnaissable à ses fresques murales.",[35,40,41,47]],
["littlecuba","Little Cuba","q","vicecity","Le cœur cubain de la ville, ses cafés et ses petits commerces.",[44,64,80]],
["peacock","Peacock Bay","q","vicecity","Quartier verdoyant du bord de baie, avec sa marina.",[38,47]],
["port","Port Vice City","q","vicecity","Le port : conteneurs, grues géantes et paquebots de croisière.",[36,88]],
["rockridge","Rockridge","q","vicecity","Quartier d'immeubles au bord du fleuve, où se trouvent l'hôpital et un grand stade.",[21,22,41,44,57,81]],
["salton","Salton","q","vicecity","Quartier coincé entre Tequesta et l'aéroport international.",[42,43,44,75,76]],
["southside","Southside","q","vicecity","Quartier populaire et commerçant du sud de la ville, autour d'El Joven Boulevard.",[]],
["stockyard","Stockyard","q","vicecity","Anciens entrepôts devenus quartier d'artistes, couverts de street art.",[35,43,47,48,51,52,53,55,58,59,67,71,79,81,82]],
["tequesta","Tequesta","q","vicecity","Le quartier d'affaires, avec la plus haute tour de Leonida.",[50,51,59,65,66,71,89]],
["retreat","Tequesta Retreat","q","vicecity","Île artificielle couverte de résidences de luxe, reliée à Tequesta par un pont.",[84,85,86,87,88,89,90,91]],
["decor","Vice Decor District","q","vicecity","Le quartier du design : placettes piétonnes et boutiques haut de gamme.",[]],
["oceanbeach","Ocean Beach","q","vicebeach","Shore Drive, sable blanc et hôtels Art déco : la carte postale.",[36,45,48,68,69,77,78,82,83]],
["washbeach","Washington Beach","q","vicebeach","La partie nord de l'île, touristique et bordée d'hôtels.",[16,48,60,67,70,71,80,83]],
["leaflinks","Leaf Links","q","vicebeach","Une île privée occupée par un golf et son country club.",[]],
["starfish","Starfish Island","q","vicebeach","Île ovale réservée aux très riches et à leurs villas au bord de l'eau.",[73,74]],
["rialto","Rialto Islands","q","vicebeach","Trois îles résidentielles posées sur la chaussée à péage entre Vice City et Vice Beach.",[16,45]],
["washisland","Washington Island","q","vicebeach","Petite île dense de résidences et de boutiques, au large de Washington Beach.",[68]]
],
  GANGS:[
["kingfishers","Kingfishers","g","Contrebandiers","Grassrivers","Nés dans les marais, ils en connaissent chaque recoin et s'en servent pour faire passer la drogue.",[2,3,13,17]],
["finalchapter","Final Chapter MC","g","Club de motards","Ambrosia","Patriotes et généreux en public ; trafiquants de meth et racketteurs en coulisses.",[15]],
["kolt","Kolt & Associates","g","Clan familial","Port Gellhorn","Le clan qui tient le trafic d'antidouleurs, souvent trafiqués, sur toute la côte du golfe.",[26,29]],
["m7","M7","g","Gang de rue","Hamlet","Gang salvadorien aux visages tatoués, connu pour sa violence extrême et ses extorsions.",[38,39,90]],
["san4san","San4San","g","Gang de rue","La Perle","Gang haïtien installé depuis des décennies, au cœur de la scène musicale et du trafic de drogue.",[40,41,57]],
["guardia","Guardia Brothers","g","Gang de rue","Little Cuba","Mafieux cubains de génération en génération, avec un doigt dans toutes les combines de la ville.",[36,47]],
["cashcity","Cash City","g","Gang de rue","Comté de Vice-Dale","Le gang que le rappeur DWNPLY paie pour sa protection.",[52,56,66,77]],
["ptt","PTT Youngin$","g","Gang de rue","Southside","De jeunes gangsters accros au buzz, aussi connus pour leurs vidéos que pour leur violence imprévisible.",[]],
["polilla","La Polilla Negra","o","Cartel","Colombie","Le plus grand cartel de Colombie, formé d'anciens paramilitaires, avec Leonida comme porte d'entrée.",[50,51,54,59]],
["albanais","Mafia albanaise","o","Syndicat du crime","Europe","Malgré son nom, un syndicat multinational qui réunit des truands de tous les Balkans.",[33,84,85,86,87,89,90,91]],
["russes","Mafia russe","o","Mafia","Vice Beach","Des spécialistes de la contrefaçon qui écoulent de fausses montres de luxe.",[68]],
["fap","Fuerzas Armadas Populares","o","Groupe armé","Colombie","Les FAP, des révolutionnaires colombiens qui en veulent à la chaîne Megamundo.",[64,73,76]]
]
};
