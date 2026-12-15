/* Images du site : conversion en WebP des chapitres et des missions.
 *
 * Usage (depuis tools/) :  npm install   puis   npm run images
 *   --force      re-télécharge et reconvertit tout
 *   --convert    conversion seule, sans réseau (à partir du cache)
 *
 * Favicon : déposer un logo SVG (nom libre) dans img/favicon/. Il est rangé dans tools/.cache/favicon/
 *   et donne favicon.svg, favicon-32.png (repli) et apple-touch-icon.png (180 px, sur fond sombre).
 * Hero : déposer une image (jpg ou png, nom libre) dans img/hero/. Elle est rangée dans
 *   tools/.cache/hero/ et remplacée par img/hero/hero.webp, 2400 px de large au plus.
 * Chapitres : déposer <numéro>.jpg (ou .png) dans img/chapitres/. L'original est rangé dans
 *   tools/.cache/chapitres/ et remplacé par img/chapitres/ch<numéro>.webp, 1280 px de large au plus.
 * Missions : les originaux sont téléchargés depuis gta.wiki dans tools/.cache/missions/, puis
 *   convertis en img/missions/<numéro>.webp, 960 px de large au plus.
 * Personnages : les portraits sont téléchargés depuis gta.wiki dans tools/.cache/persos/, puis
 *   convertis en img/persos/<id>.webp (portrait, 720 px de large au plus) et img/persos/<id>-s.webp
 *   (vignette carrée de 96 px, resserrée sur le haut du portrait, là où est le visage).
 * Lieux et gangs : les images sont téléchargées depuis gta.wiki dans tools/.cache/lieux/ et tools/.cache/gangs/,
 *   puis converties en <id>.webp (960x540, en gardant le haut : c'est la vue principale des montages et le visage
 *   des portraits) et <id>-s.webp (vignette carrée de 96 px, prise au centre), dans img/lieux/ et img/gangs/.
 * tools/.cache/ est ignoré par git et sert à reconvertir sans tout refaire.
 * Une mission sans image retombe sur l'image du chapitre, puis sur l'illustration dessinée (voir js/app.js).
 */
import {mkdir, readdir, readFile, rename, rm, stat, utimes, writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = path.join(ROOT, "tools/.cache/missions");
const OUT = path.join(ROOT, "img/missions");
const CH_CACHE = path.join(ROOT, "tools/.cache/chapitres");
const CH_OUT = path.join(ROOT, "img/chapitres");
const WIKI = "https://gta.wiki/images/";
const FAV_CACHE = path.join(ROOT, "tools/.cache/favicon");
const FAV_OUT = path.join(ROOT, "img/favicon");
const HERO_CACHE = path.join(ROOT, "tools/.cache/hero");
const HERO_OUT = path.join(ROOT, "img/hero");
const P_CACHE = path.join(ROOT, "tools/.cache/persos");
const P_OUT = path.join(ROOT, "img/persos");
const L_CACHE = path.join(ROOT, "tools/.cache/lieux");
const L_OUT = path.join(ROOT, "img/lieux");
const G_CACHE = path.join(ROOT, "tools/.cache/gangs");
const G_OUT = path.join(ROOT, "img/gangs");
const WIDTH = 960, CH_WIDTH = 1280, HERO_WIDTH = 2400, P_WIDTH = 720, THUMB = 96, QUALITY = 78, DELAY = 800;

/* Numéro de mission -> fichier sur gta.wiki (page source : https://gta.wiki/w/GTA_VI_Story).
   "*" = image générique (capture promo ou trailer), pas une vignette propre à la mission.
   Absentes du wiki : 1, 24, 25, 39, 42, 46, 49, 58, 87. */
const FILES = {
  2:"GoneFishing-GTAVI-Thumbnail.png",
  3:"GearUp-GTAVI-Thumbnail.png",
  4:"JustAScratch-GTAVI-Thumbnail.png",
  5:"GTAVITrailer2-GTAVI-SS11.jpg",                                    // *
  6:"UnwantedAttention-GTAVI-Thumbnail.png",
  7:"Pipework-GTAVI-Thumbnail.png",
  8:"HeyArnold!-GTAVI-Thumbnail.png",
  9:"IslandDreams-GTAVI-Thumbnail.png",
  10:"Snake-GTAVI-LaunchTrailer.png",                                  // *
  11:"ComingHome-GTAVI-Thumbnail.png",
  12:"BuckMe-GTAVI-Thumbnail.png",
  13:"CleanUpAfterDonnie-GTAVI-Thumbnail.png",
  14:"DownToEarth-GTAVI-Thumbnail.png",
  15:"ClearSkies-GTAVI-Thumbnail.png",
  16:"OfficialScreenshots-GTAVI-PromotionalWebsite-JasonandLucia14.jpg", // *
  17:"Swamped-GTAVI-Thumbnail.png",
  18:"DonGone-GTAVI-Thumbnail.png",
  19:"Recalibration-GTAVI-Thumbnail.png",
  20:"TouristTrap-GTAVI-Thumbnail.png",
  21:"HomeSweetHome-GTAVI-Thumbnail.jpg",
  22:"DischargeTime-GTAVI-Thumbnail.jpg",
  23:"WhatsInTheBag-GTAVI-Thumbnail.png",
  26:"Girl'sTrip-GTAVI-Thumbnail.png",
  27:"Moses-GTAVI-Thumbnail.png",
  28:"DailyDriver-GTAVI-Thumbnail.png",
  29:"SlamDunk-GTAVI-Thumbnail.png",
  30:"BreakfastRun-GTAVI-Thumbnail.png",
  31:"CoffeeBreak-GTAVI-Thumbnail.png",
  32:"AfternoonDelight-GTAVI-Thumbnail.png",
  33:"CheckingOut-GTAVI-Thumbnail.png",
  34:"WelcomeToViceCity-GTAVI-Thumbnail.png",
  35:"GTAVIAnExtendedLook-GTAVI-Montage2-SS7.jpg",                     // *
  36:"MeetTheHeders-GTAVI-Thumbnail.png",
  37:"DubiousProvenance-GTAVI-Thumbnail.png",
  38:"MamiKnowsBest-GTAVI-Thumbnail.png",
  40:"OfficialScreenshots-GTAVI-PromotionalWebsite-ViceCity20.jpg",   // *
  41:"HereKittyKitty-GTAVI-CharlesTextPicture.png",                   // *
  43:"OfficialScreenshots-GTAVI-PromotionalWebsite-RealDimez-SS3.jpg", // *
  44:"BoobieTime-GTAVI-Thumbnail.png",
  45:"FirstImpressions-GTAVI-Thumbnail.png",
  47:"CrosstownTraffic-GTAVI-Thumbnail.png",
  48:"CreditCheck-GTAVI-Thumbnail.png",
  50:"SinfronteraNationalBank-GTAVI-Thumbnail.png",
  51:"SecurityExpert-GTAVI-Thumbnail.png",
  52:"RideorDie-GTAVI-Thumbnail.png",
  53:"CompanyProtection-GTAVI-Thumbnail.png",
  54:"GTAVILaunchTrailer-GTAVI-SS48.png",                              // *
  55:"SafeWord-GTAVI-Thumbnail.png",
  56:"Cooties-GTAVI-Thumbnail.png",
  57:"BrickedUp-GTAVI-Thumbnail.png",
  59:"TheCartelHeist-GTAVI-Thumbnail.png",
  60:"OceanBeach-GTAVI-Thumbnail.png",
  61:"AnotherLife-GTAVI-Thumbnail.png",
  62:"CompanyCars-GTAVI-Thumbnail.png",
  63:"LawyerUp-GTAVI-Thumbnail.png",
  64:"PartyHard-GTAVI-Thumbnail.png",
  65:"HeavyLifting-GTAVI-Thumbnail.png",
  66:"Photo-Shoot-GTAVI-Thumbnail.png",
  67:"MakingGainz-GTAVI-Thumbnail.png",
  68:"WatchIt-GTAVI-Thumbnail.png",
  69:"CashInjections-GTAVI-Thumbnail.png",
  70:"AmateurHour-GTAVI-Thumbnail.png",
  71:"DirtyWork-GTAVI-Thumbnail.png",
  72:"TooMuchBaggage-GTAVI-Thumbnail.png",
  73:"AdventuresInBabysitting-GTAVI-Thumbnail.png",
  74:"FreshEvidence-GTAVI-Thumbnail.png",
  75:"PowerPlay-GTAVI-Thumbnail.png",
  76:"Child'splay-GTAVI-Thumbnail.png",
  77:"Headliners-GTAVI-Thumbnail.png",
  78:"CloseSurveilance-GTAVI-Thumbnail.png",
  79:"DeliveryMethod-GTAVI-Thumbnail.png",
  80:"TeamBuilding-GTAVI-Thumbnail.png",
  81:"FullyCatered-GTAVI-Thumbnail.png",
  82:"VCIATakedown-GTAVI-Thumbnail.png",
  83:"Sunset-GTAVI-Thumbnail.png",
  84:"StartingFromZero-GTAVI-Thumbnail.png",
  85:"BirdInTheHand-GTAVI-Thumbnail.png",
  86:"TakingLiberties-GTAVI-Thumbnail.png",
  88:"DoggieBag-GTAVI-Thumbnail.png",
  89:"OperationSavageGlory-GTAVI-Thumbnail.png",
  90:"ProtectiveCustody-GTAVI-Thumbnail.png",
  91:"TheEndOfTheRoad-GTAVI-Thumbnail.png",
};

/* Personnage (id de js/data.js, PERSOS) -> portrait sur gta.wiki (image de l'infobox de sa fiche).
   Niko Bellic n'a pas de portrait GTA VI : capture de la mission Taking Liberties. */
const PERSOS = {
  lucia:"LuciaCaminos-GTAVI-Portrait.png", jason:"JasonDuval-GTAVI-Portrait.png",
  cal:"CalHampton-GTAVI-Portrait.png", brian:"BrianHeder-GTAVI-Portrait.png",
  donnie:"Donnie-GTAVI-AnExtendedLook-Portrait.png", joey:"Joey-GTAVI-Portrait.png",
  mandy:"Mandy-GTAVI-Portrait.png", arnold:"Arnold-GTAVI-Portrait.png",
  kenton:"KentonRees-GTAVI-Portrait.png", kat:"KaterinaRosselli-GTAVI-Portrait.png",
  mattia:"Mattia-GTAVI-Portrait.png", lori:"LoriHeder-GTAVI-Portrait.png",
  andy:"Andy-GTAVI-Portrait.png", dardan:"Dardan-GTAVI-Portrait.png",
  tomas:"Tomás-GTAVI-Portrait.png", pete:"PilotPete-GTAVI-Portrait.png",
  mendez:"Mendez-GTAVI-Portrait.png", linda:"Linda-GTAVI-Portrait.png",
  vicki:"Vicki-GTAVI-Portrait.png", dunk:"Dunk-GTAVI-Portrait.png",
  moses:"MosesWatkins-GTAVI-Portrait.png", drequan:"DreQuanPriest-GTAVI-Portrait.png",
  wyman:"Wyman-GTAVI-Portrait.png", boobie:"BoobieIke-GTAVI-Portrait.png",
  evelyn:"EvelynAndrews-GTAVI-Portrait.png", benedict:"BenedictHalifax-GTAVI-Portrait.png",
  mia:"MiaCaminos-GTAVI-Portrait.png", tyrone:"TyroneRusso-GTAVI-Portrait.png",
  raul:"RaulBautista-GTAVI-Portrait.png", randy:"RandyKozlov-GTAVI-Portrait.png",
  baeluxe:"BaeLuxe-GTAVI-Portrait.png", roxy:"Roxy-GTAVI-Portrait.png",
  dwnply:"DWNPLY-GTAVI-Portrait.png", yasmani:"Yasmani-GTAVI-Portrait.png",
  karim:"Karim-GTAVI-Portrait.png", andrea:"Andrea-GTAVI-Portrait.png",
  felipe:"Felipe-GTAVI-Portrait.png", valentina:"Valentina-GTAVI-Portrait.png",
  nicole:"NicolePark-GTAVI-Portrait.png", santino:"Santino-GTAVI-Portrait.png",
  abe:"AbrahamGonzalez-GTAVI-Portrait.png", andres:"AndresdeLeon-GTAVI-Portrait.png",
  petra:"PetraNavarro-GTAVI-Portrait.png", cesar:"CésarNavarro-GTAVI-Portrait.png",
  gustavo:"GustavoHerrera-GTAVI-Portrait.png", kordell:"KordellGrant-GTAVI-Portrait.png",
  nate:"NateBozer-GTAVI-Portrait.png", cisco:"FranciscoDelgado-GTAVI-Portrait.png",
  raina:"RainaKoleva-GTAVI-Portrait.png", giorgio:"GiorgioGallo-GTAVI-Portrait.png",
  kd:"KD-GTAVI-Portrait.png", royce:"RoyceJones-GTAVI-Portrait.png",
  omar:"OmarDawoud-GTAVI-Portrait.png", rafa:"RafaDeLeónNavarro-GTAVI-Portrait.png",
  camila:"CamilaFuentes-GTAVI-Portrait.png", vinny:"Vinny-GTAVI-Portrait.png",
  kevin:"KevinKueh-GTAVI-Portrait.png", liz:"Liz-GTAVI-Portrait.png",
  niko:"NikoBellic-GTAVI-TakingLiberties.png", danica:"DanicaHoward-GTAVI-Portrait.png",
};

/* Lieu (id de js/data.js, LIEUX) -> vue sur gta.wiki (captures officielles ou images de la fiche du lieu).
   Salton n'a pas de photo : capture de la mission Power Play, qui s'y déroule. */
const LIEUX = {
  keys:"OfficialScreenshots-GTAVI-PromotionalWebsite-LeonidaKeys-SS1.jpg",
  grassrivers:"GTAVITrailer-GTAVI-SS10.png",
  kalaga:"OfficialScreenshots-GTAVI-PromotionalWebsite-MountKalaga-SS2.jpg",
  lake:"LakeLeonida-GTAVI.png",
  vicecity:"OfficialScreenshots-GTAVI-PromotionalWebsite-ViceCity-SS1.jpg",
  vicebeach:"OfficialScreenshots-GTAVI-PromotionalWebsite-ViceCity-SS5.jpg",
  gellhorn:"OfficialScreenshots-GTAVI-PromotionalWebsite-PortGellhorn-SS1.jpg",
  keylento:"KeyLento-GTAVI-Trailer2.png",
  hamlet:"Hamlet-GTAVI-AnExtendedLook.png",
  capri:"Capri-GTAVI-Montage.png",
  watson:"OfficialScreenshots-GTAVI-PromotionalWebsite-Grassrivers-SS2.jpg",
  southwind:"Southwind-GTAVI.png",
  ambrosia:"OfficialScreenshots-GTAVI-PromotionalWebsite-Ambrosia-SS4.jpg",
  grayson:"Grayson-GTAVI-Montage.png",
  millport:"OfficialScreenshots-GTAVI-EdgeMagazine07.jpg",
  bonanza:"Bonanza-GTAVI-DilapidatedHouses.png",
  waning:"WaningSands-GTAVI-Trailer1.png",
  belville:"LeonardCounty-GTAVI-Trailer1.png",
  balsero:"Balsero-GTAVI.jpg",
  bayside:"Bayside-GTAVI.jpg",
  crosstown:"Crosstown-GTAVI.jpg",
  downtown:"OfficialScreenshots-GTAVI-Preload.jpg",
  laperle:"OfficialScreenshots-GTAVI-PromotionalWebsite-ViceCity-SS9.jpg",
  littlecuba:"LittleCuba-GTAVI.jpg",
  peacock:"PeacockBay-GTAVI.jpg",
  port:"PortViceCity-GTAVI.jpg",
  rockridge:"Rockridge-GTAVI.jpg",
  salton:"PowerPlay-GTAVI-Thumbnail.png",
  southside:"Southside-GTAVI.jpg",
  stockyard:"Stockyard-GTAVI-Trailer1.png",
  tequesta:"Tequesta-GTAVI-AnExtendedLook.png",
  retreat:"TequestaRetreat-GTAVI.jpg",
  decor:"ViceDecorDistrict-GTAVI.jpg",
  oceanbeach:"OceanBeach-GTAVI-AnExtendedLook.png",
  washbeach:"WashingtonBeach-GTAVI-Trailer1.png",
  leaflinks:"LeafLinks-GTAVI-AnExtendedLook.png",
  starfish:"StarfishIsland-GTAVI.jpg",
  rialto:"GTAVITrailer-GTAVI-SS17.png",
  washisland:"WashingtonIsland-GTAVI.jpeg",
};

/* Gang (id de js/data.js, GANGS) -> image sur gta.wiki. Sans image de groupe : portrait d'un membre pour
   La Polilla Negra (Monterossa) et la mafia albanaise (Dardan, et non Niko Bellic qui serait un spoiler),
   capture de la mission Watch It pour la mafia russe. */
const GANGS = {
  kingfishers:"OfficialScreenshots-GTAVI-PromotionalWebsite-JasonDuval14.jpg",
  finalchapter:"OfficialScreenshots-GTAVI-PromotionalWebsite-Ambrosia-SS1.jpg",
  kolt:"Kolt&Associates-GTAVI-Members.png",
  m7:"OfficialScreenshots-GTAVI-ReviewSite-Nov17th-11.jpg",
  san4san:"OfficialScreenshots-GTAVI-ReviewSite-Nov17th-29.jpg",
  guardia:"OfficialScreenshots-GTAVI-PromotionalWebsite-ViceCity14.jpg",
  cashcity:"CashCity-GTAVI.png",
  ptt:"OfficialScreenshots-GTAVI-PromotionalWebsite-UltimateEdition-PTTStore.jpg",
  polilla:"Monterossa-GTAVI-Portrait.png",
  albanais:"Dardan-GTAVI-Portrait.png",
  russes:"WatchIt-GTAVI-Thumbnail.png",
  fap:"FAP-GTAVI-Colombia.png",
};

const args = new Set(process.argv.slice(2));
const FORCE = args.has("--force"), OFFLINE = args.has("--convert");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const size = async f => (await stat(f).catch(() => null))?.size || 0;
const kb = b => (b / 1024).toFixed(0) + " Ko";
const wikiUrl = f => WIKI + encodeURIComponent(f).replace(/'/g, "%27").replace(/!/g, "%21");
const rawPath = (n, f, dir = CACHE) => path.join(dir, `${n}${path.extname(f).toLowerCase()}`);

async function download(n, f, dir = CACHE) {
  const out = rawPath(n, f, dir);
  if (!FORCE && await size(out)) return "cache";
  if (OFFLINE) return "absent";
  const res = await fetch(wikiUrl(f), {headers: {"User-Agent": "gta6-tierlist fan site (image fetch, one-off)"}});
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  if (!(res.headers.get("content-type") || "").startsWith("image/")) throw new Error(`pas une image (${res.headers.get("content-type")})`);
  await writeFile(out, Buffer.from(await res.arrayBuffer()));
  await sleep(DELAY);
  return "ok";
}

// range un original déposé dans le cache, daté d'aujourd'hui pour forcer sa conversion
async function intake(src, dst) {
  await rename(src, dst);
  await utimes(dst, new Date(), new Date());
}

// resize : options sharp ; un nombre = largeur max en gardant les proportions. face : recadre d'abord sur le visage
async function convert(src, out, resize, face) {
  if (!FORCE && (await stat(out).catch(() => null))?.mtimeMs >= (await stat(src)).mtimeMs) return [await size(src), await size(out), false];
  if (typeof resize === "number") resize = {width: resize, withoutEnlargement: true};
  let img = sharp(src);
  if (face) {
    // portraits du wiki : visage centré dans le tiers haut -> carré de 60 % du petit côté, un peu sous le bord haut
    const {width: w, height: h} = await img.metadata(), s = Math.round(Math.min(w, h) * 0.6);
    img = img.extract({left: Math.round((w - s) / 2), top: Math.round(h * 0.06), width: s, height: s});
  }
  await img.resize(resize).webp({quality: QUALITY, effort: 6}).toFile(out);
  return [await size(src), await size(out), true];
}

await mkdir(CACHE, {recursive: true});
await mkdir(OUT, {recursive: true});
await mkdir(CH_CACHE, {recursive: true});
await mkdir(HERO_CACHE, {recursive: true});
await mkdir(FAV_CACHE, {recursive: true});
await mkdir(P_CACHE, {recursive: true});
await mkdir(P_OUT, {recursive: true});
await mkdir(L_CACHE, {recursive: true});
await mkdir(L_OUT, {recursive: true});
await mkdir(G_CACHE, {recursive: true});
await mkdir(G_OUT, {recursive: true});

let before = 0, after = 0, converted = 0;
const failed = [];

// favicon : un seul logo, le dernier déposé remplace le précédent dans le cache
for (const x of await readdir(FAV_OUT)) {
  if (/\.svg$/i.test(x) && x !== "favicon.svg") {
    for (const old of await readdir(FAV_CACHE)) await rm(path.join(FAV_CACHE, old));
    await intake(path.join(FAV_OUT, x), path.join(FAV_CACHE, "logo.svg"));
  }
}
if ((await readdir(FAV_CACHE)).length) {
  const src = path.join(FAV_CACHE, "logo.svg"), svg = path.join(FAV_OUT, "favicon.svg");
  if (FORCE || !((await stat(svg).catch(() => null))?.mtimeMs >= (await stat(src)).mtimeMs)) {
    const clear = {r: 0, g: 0, b: 0, alpha: 0}, deep = {r: 0x1d, g: 0x0a, b: 0x1f, alpha: 1};
    await writeFile(svg, await readFile(src));
    await sharp(src, {density: 300}).resize(32, 32, {fit: "contain", background: clear}).png().toFile(path.join(FAV_OUT, "favicon-32.png"));
    const logo = await sharp(src, {density: 300}).resize(148, 148, {fit: "contain", background: clear}).png().toBuffer();
    await sharp({create: {width: 180, height: 180, channels: 4, background: deep}})
      .composite([{input: logo, top: 16, left: 16}]).png().toFile(path.join(FAV_OUT, "apple-touch-icon.png"));
    converted++;
    console.log("Favicon  favicon.svg, favicon-32.png, apple-touch-icon.png\n");
  } else console.log("Favicon  (déjà à jour)\n");
}

// hero : une seule image, la dernière déposée remplace la précédente dans le cache
for (const x of await readdir(HERO_OUT)) {
  if (/\.(jpe?g|png)$/i.test(x)) {
    for (const old of await readdir(HERO_CACHE)) await rm(path.join(HERO_CACHE, old));
    await intake(path.join(HERO_OUT, x), path.join(HERO_CACHE, "hero" + path.extname(x).toLowerCase()));
  }
}
const [heroSrc] = await readdir(HERO_CACHE);
if (heroSrc) {
  const [a, b, done] = await convert(path.join(HERO_CACHE, heroSrc), path.join(HERO_OUT, "hero.webp"), HERO_WIDTH);
  before += a; after += b; if (done) converted++;
  console.log(`Hero  ${kb(a).padStart(8)} -> ${kb(b).padStart(7)}${done ? "" : "  (déjà à jour)"}\n`);
}

// chapitres : les originaux déposés dans img/chapitres/ passent dans le cache, puis tout le cache est converti
for (const x of await readdir(CH_OUT)) {
  if (/^(ch)?\d+\.(jpe?g|png)$/i.test(x)) await intake(path.join(CH_OUT, x), path.join(CH_CACHE, x.replace(/^ch/i, "").toLowerCase()));
}
console.log("Chapitres");
for (const x of (await readdir(CH_CACHE)).sort()) {
  const n = x.split(".")[0];
  const [a, b, done] = await convert(path.join(CH_CACHE, x), path.join(CH_OUT, `ch${n}.webp`), CH_WIDTH);
  before += a; after += b; if (done) converted++;
  console.log(`${n.padStart(2)}  ${kb(a).padStart(8)} -> ${kb(b).padStart(7)}${done ? "" : "  (déjà à jour)"}`);
}

console.log("\nMissions");
for (const [n, f] of Object.entries(FILES)) {
  try {
    const dl = await download(n, f);
    if (dl === "absent") { failed.push(`${n} : pas dans le cache`); continue; }
    const [a, b, done] = await convert(rawPath(n, f), path.join(OUT, `${n}.webp`), WIDTH);
    before += a; after += b; if (done) converted++;
    console.log(`${n.padStart(2)}  ${dl.padEnd(5)}  ${kb(a).padStart(8)} -> ${kb(b).padStart(7)}${done ? "" : "  (déjà à jour)"}`);
  } catch (e) {
    failed.push(`${n} : ${e.message} (${wikiUrl(f)})`);
    console.log(`${n.padStart(2)}  ÉCHEC  ${e.message}`);
  }
}

console.log("\nPersonnages");
let pFailed = 0;
for (const [id, f] of Object.entries(PERSOS)) {
  try {
    const dl = await download(id, f, P_CACHE);
    if (dl === "absent") { failed.push(`${id} : pas dans le cache`); pFailed++; continue; }
    const src = rawPath(id, f, P_CACHE);
    const [a, b, done] = await convert(src, path.join(P_OUT, `${id}.webp`), P_WIDTH);
    const [, c, done2] = await convert(src, path.join(P_OUT, `${id}-s.webp`), {width: THUMB, height: THUMB}, true);
    before += a; after += b + c; if (done) converted++; if (done2) converted++;
    console.log(`${id.padEnd(9)}  ${dl.padEnd(5)}  ${kb(a).padStart(8)} -> ${kb(b).padStart(7)} + ${kb(c).padStart(5)}${done || done2 ? "" : "  (déjà à jour)"}`);
  } catch (e) {
    failed.push(`${id} : ${e.message} (${wikiUrl(f)})`); pFailed++;
    console.log(`${id.padEnd(9)}  ÉCHEC  ${e.message}`);
  }
}

// lieux et gangs : même traitement ; renvoie le nombre d'échecs
async function wide(title, list, cache, dir) {
  console.log("\n" + title);
  let ko = 0;
  for (const [id, f] of Object.entries(list)) {
    try {
      const dl = await download(id, f, cache);
      if (dl === "absent") { failed.push(`${id} : pas dans le cache`); ko++; continue; }
      const out = path.join(dir, `${id}.webp`);
      const [a, b, done] = await convert(rawPath(id, f, cache), out, {width: WIDTH, height: WIDTH * 9 / 16, position: "top"});
      const [, c, done2] = await convert(out, path.join(dir, `${id}-s.webp`), {width: THUMB, height: THUMB});
      before += a; after += b + c; if (done) converted++; if (done2) converted++;
      console.log(`${id.padEnd(12)}  ${dl.padEnd(5)}  ${kb(a).padStart(8)} -> ${kb(b).padStart(7)} + ${kb(c).padStart(5)}${done || done2 ? "" : "  (déjà à jour)"}`);
    } catch (e) {
      failed.push(`${id} : ${e.message} (${wikiUrl(f)})`); ko++;
      console.log(`${id.padEnd(12)}  ÉCHEC  ${e.message}`);
    }
  }
  return ko;
}
const lFailed = await wide("Lieux", LIEUX, L_CACHE, L_OUT);
const gFailed = await wide("Gangs", GANGS, G_CACHE, G_OUT);

// signale les .webp qui ne correspondent plus à aucune mission, aucun perso, lieu ou gang de la liste
const stale = (await readdir(OUT)).filter(x => x.endsWith(".webp") && !FILES[x.replace(".webp", "")])
  .concat((await readdir(P_OUT)).filter(x => x.endsWith(".webp") && !PERSOS[x.replace(/(-s)?\.webp$/, "")]).map(x => "persos/" + x))
  .concat((await readdir(L_OUT)).filter(x => x.endsWith(".webp") && !LIEUX[x.replace(/(-s)?\.webp$/, "")]).map(x => "lieux/" + x))
  .concat((await readdir(G_OUT)).filter(x => x.endsWith(".webp") && !GANGS[x.replace(/(-s)?\.webp$/, "")]).map(x => "gangs/" + x));

console.log(`\n${Object.keys(FILES).length - (failed.length - pFailed - lFailed - gFailed)}/${Object.keys(FILES).length} images de missions, ${Object.keys(PERSOS).length - pFailed}/${Object.keys(PERSOS).length} portraits, ${Object.keys(LIEUX).length - lFailed}/${Object.keys(LIEUX).length} lieux et ${Object.keys(GANGS).length - gFailed}/${Object.keys(GANGS).length} gangs prêts, ${converted} images converties au total.`);
console.log(`Poids : ${kb(before)} en original -> ${kb(after)} en WebP (${before ? Math.round((1 - after / before) * 100) : 0} % de moins).`);
if (stale.length) console.log(`Fichiers en trop dans img/ : ${stale.join(", ")}`);
if (failed.length) { console.log("\nÉchecs :\n  " + failed.join("\n  ")); process.exitCode = 1; }
