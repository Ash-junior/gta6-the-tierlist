/* Textes de l'interface, en français et en anglais.
 *
 * html : version anglaise des textes fixes de index.html, par clé (attributs data-i18n, data-i18n-label et data-i18n-content).
 *        Le français reste écrit dans index.html : c'est lui qui sert de référence.
 * fr / en : textes écrits par js/app.js. Les deux langues doivent avoir exactement les mêmes clés.
 *        d = textes du classement concerné (modes.m, modes.p…) ; f : nom féminin, pour les accords en français.
 * Les textes des missions, persos, lieux et gangs sont dans js/data.js (français) et js/data.en.js (anglais).
 */
(()=>{
const e=d=>d.f?"e":"";
window.I18N={
  html:{
    meta:"Score and rank the missions, characters, places and gangs of the GTA VI story in a tier list, spoiler-free: the site only shows the chapters you have reached.",
    before:"Before you start",
    howfar:"How far are you in the story?",
    hides:"The site hides everything beyond your current chapter. No upcoming mission, character, place, gang or chapter title will be shown.",
    prevch:"Previous chapter",nextch:"Next chapter",go:"Let's go",finished:"I've finished the story",
    what:"What do you want to rank?",missions:"Missions",characters:"Characters",places:"Places",gangs:"Gangs",
    editp:"Change my progress",fan:"Fan tier list",swm:"Switch ranking",
    chapters:"Chapters",allch:"Show all my chapters",tools:"Filters and actions",filterch:"Filter by chapter",clearch:"Show all chapters",
    auto:"Rank by my scores",pool:"To rank",
    fMissions:"Mission list and summaries",fGamesfuze:"GamesFuze: GTA 6 mission list",fDexerto:"Dexerto: GTA 6 mission list",
    fCharacters:"gta.wiki: GTA VI characters",fCast:"gta.wiki: missions and the characters you meet",
    fPlaces:"gta.wiki: GTA VI locations",fVisited:"gta.wiki: places visited in missions",
    fGangs:"gta.wiki: GTA VI organizations",fDayone:"DayOne: GTA 6 gangs and criminals",
    fSongs:"Mission songs",fSong1:"BeneathSong: GTA 6 mission songs",fSong2:"GTA 6 Mission Passed: GTA 6 soundtrack",fSong3:"GTA6Songs: songs by mission",
    know:"Good to know",know1:"Summaries rewritten for this site, without ending details.",
    know2:"Songs marked “reported”: spotted but not confirmed yet.",know3:"How missions are split varies slightly from one guide to another.",
    know4:"A character, place or gang appears from its first main mission onward.",know5:"Places and gangs without a main mission are visible from chapter 1.",
    legal:"Unofficial, non-commercial fan site, not affiliated with Rockstar Games or Take-Two Interactive. Grand Theft Auto VI, its images and its names belong to their respective owners."
  },

  fr:{
    tiers:{S:"Culte",A:"Excellente",B:"Solide",C:"Correcte",D:"Oubliable"},
    who:{J:"Jason",L:"Lucia",JL:"Jason & Lucia","":"Perso non précisé"},
    type:{r:"Région",v:"Ville",q:"Quartier"},
    modes:{
      m:{one:"mission",many:"missions",f:1,title:"Les missions de GTA VI",q:"Chercher une mission, un perso, un son…",hint:"Survole une mission pour son résumé, clique pour la noter.",
         segLabel:"Personnage jouable",seg:{"":"Tous",J:"Jason",L:"Lucia",JL:"Duo"}},
      p:{one:"personnage",many:"personnages",title:"Les personnages de GTA VI",q:"Chercher un personnage, un rôle…",hint:"Survole un personnage pour son rôle, clique pour le noter.",
         segLabel:"Importance",seg:{"":"Tous",1:"Principaux",0:"Secondaires"}},
      l:{one:"lieu",many:"lieux",title:"Les lieux de GTA VI",q:"Chercher une ville, un quartier…",hint:"Survole un lieu pour le découvrir, clique pour le noter.",
         segLabel:"Type de lieu",seg:{"":"Tous",r:"Régions",v:"Villes",q:"Quartiers"}},
      g:{one:"gang",many:"gangs",title:"Les gangs de GTA VI",q:"Chercher un gang, un territoire…",hint:"Survole un gang pour le découvrir, clique pour le noter.",
         segLabel:"Type de groupe",seg:{"":"Tous",g:"Gangs",o:"Organisations"}}
    },
    chapter:"Chapitre",chapterN:n=>`Chapitre ${n}`,current:n=>`Chapitre ${n} en cours`,done:"Histoire terminée",allChapters:"Tous les chapitres",
    ranked:d=>`${d.many} classé${e(d)}s`,
    find:d=>`Chercher ${d.f?"une":"un"} ${d.one}`,
    resetHint:d=>`Besoin de repartir de zéro ? Seul le classement des ${d.many} sera effacé.`,
    autoTitle:d=>`Place dans un rang chaque ${d.one} noté${e(d)} mais pas encore classé${e(d)}`,
    empty:"Rien à classer avec ces filtres.",
    reset:"Tout effacer",resetSure:"Confirmer l'effacement",resetDone:d=>`Classement des ${d.many} effacé`,
    autoDone:(d,n)=>n?`${n} ${n>1?d.many:d.one} placé${e(d)}${n>1?"s":""} selon ta note`:`Aucun${e(d)} ${d.one} noté${e(d)} en attente de rang`,
    party:(d,ch)=>`Tou${d.f?"tes":"s"} les ${d.many} ${ch?`jusqu'au chapitre ${ch}`:"de l'histoire"} sont classé${e(d)}s !`,
    noStore:"Impossible d'enregistrer dans ce navigateur",
    playable:"Personnage jouable",since:n=>`dès la mission ${n}`,missionN:n=>`mission ${n}`,
    rank:"Rang",rankN:t=>`Rang ${t}`,remove:"Retirer",score:"Ma note",myRank:"Mon rang pour cette mission",
    sheet:d=>`Fiche ${d.f?"de la":"du"} ${d.one}`,backTo:name=>`Retour à la fiche ${name}`,close:"Fermer",
    prev:d=>`${d.one[0].toUpperCase()+d.one.slice(1)} précédent${e(d)}`,next:d=>`Suivant${e(d)}`,
    onSite:"Missions sur place",itsMissions:"Ses missions",
    noMissionPlace:"Aucune mission principale relevée ici : un lieu à explorer librement.",
    noMissionGang:"Aucune mission principale relevée : un gang à croiser en dehors de l'histoire.",
    everywhere:"Personnage jouable, au cœur de presque toutes les missions.",
    cast:"Personnages croisés",noCast:"Aucun personnage relevé pour cette mission.",
    visited:"Lieux visités",noVisited:"Aucun lieu relevé pour cette mission.",foes:"Gangs croisés",
    songs:"Musiques jouées",noSongs:"Aucune musique identifiée pour cette mission pour l'instant.",
    song:"musique",reported:"signalé",listen:"Écouter sur YouTube",
    more:n=>`+${n} autres`,less:"Réduire"
  },

  en:{
    tiers:{S:"Iconic",A:"Excellent",B:"Solid",C:"Decent",D:"Forgettable"},
    who:{J:"Jason",L:"Lucia",JL:"Jason & Lucia","":"Character not specified"},
    type:{r:"Region",v:"City",q:"Neighborhood"},
    modes:{
      m:{one:"mission",many:"missions",title:"GTA VI missions",q:"Search for a mission, character, song…",hint:"Hover over a mission for its summary, click to score it.",
         segLabel:"Playable character",seg:{"":"All",J:"Jason",L:"Lucia",JL:"Duo"}},
      p:{one:"character",many:"characters",title:"GTA VI characters",q:"Search for a character, a role…",hint:"Hover over a character for their role, click to score them.",
         segLabel:"Importance",seg:{"":"All",1:"Main",0:"Supporting"}},
      l:{one:"place",many:"places",title:"GTA VI places",q:"Search for a city, a neighborhood…",hint:"Hover over a place to discover it, click to score it.",
         segLabel:"Type of place",seg:{"":"All",r:"Regions",v:"Cities",q:"Neighborhoods"}},
      g:{one:"gang",many:"gangs",title:"GTA VI gangs",q:"Search for a gang, a territory…",hint:"Hover over a gang to discover it, click to score it.",
         segLabel:"Type of group",seg:{"":"All",g:"Gangs",o:"Organizations"}}
    },
    chapter:"Chapter",chapterN:n=>`Chapter ${n}`,current:n=>`Currently in chapter ${n}`,done:"Story finished",allChapters:"All chapters",
    ranked:d=>`${d.many} ranked`,
    find:d=>`Search for a ${d.one}`,
    resetHint:d=>`Want to start over? Only the ${d.one} ranking will be cleared.`,
    autoTitle:d=>`Puts every ${d.one} you have scored but not ranked yet into a tier`,
    empty:"Nothing to rank with these filters.",
    reset:"Clear all",resetSure:"Confirm clearing",resetDone:d=>`${d.one[0].toUpperCase()+d.one.slice(1)} ranking cleared`,
    autoDone:(d,n)=>n?`${n} ${n>1?d.many:d.one} ranked by your scores`:`No scored ${d.one} waiting for a tier`,
    party:(d,ch)=>`All the ${d.many} ${ch?`up to chapter ${ch}`:"of the story"} are ranked!`,
    noStore:"Unable to save in this browser",
    playable:"Playable character",since:n=>`from mission ${n}`,missionN:n=>`mission ${n}`,
    rank:"Tier",rankN:t=>`Tier ${t}`,remove:"Remove",score:"My score",myRank:"My tier for this mission",
    sheet:d=>`${d.one[0].toUpperCase()+d.one.slice(1)} details`,backTo:name=>`Back to ${name}`,close:"Close",
    prev:d=>`Previous ${d.one}`,next:()=>"Next",
    onSite:"Missions here",itsMissions:"Missions",
    noMissionPlace:"No main mission recorded here: a place to explore freely.",
    noMissionGang:"No main mission recorded: a gang to run into outside the story.",
    everywhere:"Playable character, at the heart of almost every mission.",
    cast:"Characters you meet",noCast:"No character recorded for this mission.",
    visited:"Places visited",noVisited:"No place recorded for this mission.",foes:"Gangs you run into",
    songs:"Songs played",noSongs:"No song identified for this mission yet.",
    song:"song",reported:"reported",listen:"Listen on YouTube",
    more:n=>`+${n} more`,less:"Show less"
  }
};
})();
