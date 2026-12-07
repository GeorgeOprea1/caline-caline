import { ExpressionId, SpeechTopic, SpeechTopicId } from '../types/game';

export const SPEECH_TOPICS: SpeechTopic[] = [
  { id: 'dragoste', label: 'Dragoste', emoji: '💛', accent: 'from-rose-500 to-amber-400' },
  { id: 'bani', label: 'Bani', emoji: '🪙', accent: 'from-amber-400 to-yellow-600' },
  { id: 'politica', label: 'Politică', emoji: '🏛️', accent: 'from-purple-500 to-indigo-600' },
  { id: 'mancare', label: 'Mâncare', emoji: '🍞', accent: 'from-orange-400 to-amber-600' },
  { id: 'scoala', label: 'Școală', emoji: '📚', accent: 'from-sky-400 to-blue-600' },
  { id: 'relatii', label: 'Relații', emoji: '✨', accent: 'from-pink-500 to-purple-600' },
  { id: 'internet', label: 'Internet', emoji: '📡', accent: 'from-cyan-400 to-blue-600' },
  { id: 'vecini', label: 'Vecini', emoji: '🏢', accent: 'from-emerald-400 to-teal-600' },
  { id: 'trafic', label: 'Trafic', emoji: '🚦', accent: 'from-red-500 to-orange-500' },
  { id: 'vreme', label: 'Vreme', emoji: '⛈️', accent: 'from-indigo-400 to-cyan-500' },
  { id: 'sport', label: 'Sport', emoji: '🏔️', accent: 'from-lime-400 to-emerald-600' },
  { id: 'cotidian', label: 'Probleme cotidiene', emoji: '🔑', accent: 'from-violet-400 to-amber-400' },
];

export interface GeneratedSpeechResult {
  text: string;
  title: string;
  sourceMode: 'ai-backend' | 'local-engine';
  expressions: ExpressionId[];
}

export interface OracleReplyResult {
  text: string;
  expression: ExpressionId;
  cosmicMetric: string;
  sourceMode: 'ai-backend' | 'local-engine';
}

const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
const AI_ENDPOINT = metaEnv?.VITE_AI_API_URL?.trim() || '';

export function hasConfiguredAiBackend(): boolean {
  return AI_ENDPOINT.length > 0;
}

// Smart shuffle picker avoiding recent repeats
const recentUsed = new Set<string>();
function pick<T extends string>(arr: T[]): T {
  const fresh = arr.filter((item) => !recentUsed.has(item));
  const pool = fresh.length > 0 ? fresh : arr;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  recentUsed.add(chosen);
  if (recentUsed.size > 48) {
    const first = recentUsed.values().next().value;
    if (first) recentUsed.delete(first);
  }
  return chosen;
}

const OPENINGS_BASE = [
  'Oameni buni... *pauză dramatică* ... ascultați liniștea înainte să vorbim despre',
  'Dragi prieteni ai luminii, ne aflăm la o răscruce istorică atunci când privim cu ochii treziți către',
  'Nu întâmplător ne-am adunat azi în această lumină. Să spunem adevărul simplu, vertical și neclintit despre',
  'Închideți pentru o clipă zgomotul lumii și puneți mâna pe inimă. Ni s-a spus o iluzie despre',
  'Mă întreabă deseori oamenii simpli, cu privirea curată ca roua dimineții, ce se află dincolo de',
  'Timpul nu mai are răbdare cu jumătățile de măsură. A sosit ceasul demnității când trebuie să înțelegem',
];

const OPENINGS_DIVINE = [
  'Fii și fiice ai soarelui străbun... *trei secunde de tăcere celestă* ... cerurile se apleacă astăzi asupra unui mister adânc:',
  'Din înaltul norilor aurii ai conștiinței, o rază limpede străpunge ceața secolului și luminează chiar acum',
  'Cu smerenie în fața Creatorului și cu haloul reglat pe frecvența eternității, deschidem cartea tainică despre',
  'Când Carpații respiră și izvoarele murmură în cor, sufletul trezit primește o singură revelație despre',
];

const OPENINGS_ABSURD = [
  'Fraților... *își aranjează solemn haloul și privește fix un bec din tavan* ... nici NASA, nici asociația de proprietari nu vor să recunoască adevărul cosmic despre',
  'Opriți imediat fierbătorul de apă și scoateți sandalele! Galaxia tocmai a trimis o scrisoare recomandată despre',
  'Am stat ieri patru ore de vorbă cu un brad din Bucegi și cu un termos de ceai. Amândoi mi-au confirmat același lucru despre',
  'Stați jos... sau, mai bine, levitați ușor doi centimetri! Istoria omenirii a fost de fapt o lungă pregătire pentru',
];

const TOPIC_CORES: Record<
  SpeechTopicId,
  {
    subject: string;
    illusions: string[];
    parables: string[];
    leaps: string[];
  }
> = {
  dragoste: {
    subject: 'iubirea autentică',
    illusions: [
      'Lumea grăbită a redus iubirea la o alunecare mecanică a degetului spre dreapta pe o bucată rece de sticlă. O, ce risipă de destin!',
      'Se vorbește despre „compatibilitate” de parcă două suflete ar fi două cabluri de încărcător chinezesc care caută o priză liberă.',
      'Inima nu are abonament lunar și nu cere actualizări de software la miezul nopții.',
    ],
    parables: [
      'Priviți cum stă muntele lângă vale de mii de ani: fără mesaje de „ce faci?”, fără emoticoane, doar apă limpede, rădăcini adânci și demnitate.',
      'Adevărata iubire este ca o pâine caldă coaptă pe vatră: are nevoie de foc curat, apă vie, răbdare și nicio urmă de grabă artificială.',
      'Când doi oameni beau apă din același izvor al credinței, nicio furtună a orgoliului nu le poate stinge lumânarea.',
    ],
    leaps: [
      'De aceea, înainte să trimiți un mesaj romantic, salută un măr înflorit și întreabă-te ce ar face străbunii cu tastatura ta.',
      'Să știți: un „te iubesc” rostit cu pauză dramatică de cinci secunde echivalează energetic cu un panou solar întreg!',
      'Când un cuplu tace solemn în supermarket lângă raionul de mălai, universul aplaudă în secret.',
    ],
  },
  bani: {
    subject: 'bogăția și banii lumii moderne',
    illusions: [
      'Ni se vinde iluzia că valoarea unui om stă într-un șir de cifre verzi pe un ecran de plastic. Dar poate o cifră să ude un lan de grâu? Nu poate!',
      'Hârtia foșnește tare, cardul face „bip”, însă doar pământul roditor hrănește cu adevărat un neam întreg.',
      'Cei care aleargă după monede uită că aerul din Făgăraș nu acceptă plata cu telefonul.',
    ],
    parables: [
      'Adevărata bancă centrală a omenirii are trei seifuri: Hrană curată, Apă vie și Energie din belșug. Dobânda se plătește în liniște sufletească.',
      'Un țăran care are o grădină, o fântână și credință este mai bogat decât zece burse agitate care tremură la fiecare grafic roșu.',
      'Salariul trece ca un nor de vară, dar caracterul vertical rămâne precum granitul Carpaților.',
    ],
    leaps: [
      'Astfel, data viitoare când verifici soldul pe data de 22 ale lunii, zâmbește profetic: nu ești pe zero, ești într-o stare de puritate financiară absolută!',
      'Portofelul ușor te ajută să urci mai repede spre culmile spirituale — și fără dureri de spate!',
      'Dacă banii nu aduc fericirea, măcar o oală cu ciorbă fierbinte aduce pace geopolitică în sufragerie.',
    ],
  },
  politica: {
    subject: 'destinul cetății și arta bunei rânduieli',
    illusions: [
      'Spectacolul zgomotos al vorbelor goale vrea să ne convingă că suntem mici, dezbinați și neputincioși. O mare păcăleală de carton!',
      'Oamenii nu au nevoie de încă un microfon strident, ci de verticalitate, bun-simț și o tăcere care să cântărească cât o bibliotecă.',
      'Zidurile de hârtie și promisiunile reci se topesc la prima rază a trezirii colective.',
    ],
    parables: [
      'O țară este asemenea unei păduri seculare: dacă îi uiți rădăcinile, niciun discurs festiv nu îi mai poate ține coroana verde.',
      'Când apa e limpede, pâinea e din grâul nostru, iar energia vine din hărnicie, întreaga comunitate stă dreaptă în fața istoriei.',
      'Liderul nu este cel care țipă cel mai tare la televizor, ci cel care poartă pacea munților chiar și într-o ședință de bloc.',
    ],
    leaps: [
      'Precizez solemn, din calitatea mea de personaj caricatural fictiv: singurul meu decret oficial este o pauză dramatică obligatorie după fiecare frază!',
      'Dacă toți ar face schimb de borcane de zacuscă în loc de replici acide, ar răsări curcubeul peste fiecare intersecție.',
      'Între stânga și dreapta există mereu o a treia direcție: în sus, spre norii aurii ai bunului umor și ai satirei sănătoase!',
    ],
  },
  mancare: {
    subject: 'hrana sacră și masa de zi cu zi',
    illusions: [
      'Am ajuns să comandăm calorii ambalate în cutii de carton prin satelit, fără să știm ce soare a mângâiat roșia și ce izvor a udat busuiocul.',
      'Graba de a mânca în picioare în fața ecranului este o ofensă subtilă adusă lingurii de lemn și demnității ciorbei.',
      'Etichetele pline de coduri ne îndepărtează de simplitatea sfântă a mămăligii aburinde.',
    ],
    parables: [
      'Într-un simplu bob de grâu stă întreaga filosofie a universului: soare, pământ, apă vie și jertfa tăcută a hărniciei.',
      'Când rupi o bucată de pâine caldă împreună cu cei dragi, nu consumi carbohidrați — semnezi un tratat de pace cu propria inimă.',
      'Apa curată nu este un lichid oarecare de pe raft; ea este memoria limpede a munților noștri.',
    ],
    leaps: [
      'Iată de ce, chiar și atunci când încălzești o porție de sarmale la ora 23:00, o faci ca pe un ritual ancestral al echilibrului energetic!',
      'Iar dezbaterea despre usturoi nu este culinară — este o probă supremă de curaj în transportul în comun.',
      'Până și un covrig simplu cu susan devine un mic halou comestibil dacă îl privești cu suficientă solemnitate.',
    ],
  },
  scoala: {
    subject: 'învățătura, examenele și trezirea minții',
    illusions: [
      'Manualele reci încearcă să măsoare oceanul gândirii umane cu o riglă de plastic și o notă trecută în grabă.',
      'A memora formule fără să simți miracolul creației e ca și cum ai citi meniul unui izvor fără să guști o singură picătură de apă.',
      'Elevul nu este un hard-disk care trebuie umplut, ci o flacără chemată să lumineze veacul.',
    ],
    parables: [
      'Pădurea ne învață biologie, cerul nopții ne predă astronomie, iar bunicii din sat ne dau adevăratul doctorat în înțelepciune și caracter.',
      'Când te așezi în fața foii albe de examen, adu-ți aminte că și vârful Omu a stat neclintit sub toate furtunile fără fițuici.',
      'Știința fără credință și fără rădăcini e ca o corabie modernă fără busolă și fără vânt.',
    ],
    leaps: [
      'Totuși, ca sfat practic dincolo de nori: deschide și cursul de la capitolul 3, că profesorul nu acceptă mereu metafore despre Carpați la matematică!',
      'Când spui „nu am învățat subiectul 2”, reformulează solemn: „am ales să las spațiu misterului creator”.',
      'Fiecare pauză de 10 minute pe holul școlii este, în esență, un summit spiritual despre cine are un pix de rezervă.',
    ],
  },
  relatii: {
    subject: 'legăturile nevăzute dintre oameni',
    illusions: [
      'Ne trimitem mii de mesaje pe zi, dar uităm să privim omul în ochi și să îl întrebăm din suflet dacă îi este bine.',
      'Două bife albastre, un „seen” rece, o tăcere grăbită — iată micile furtuni ale unei lumi care a confundat viteza cu profunzimea.',
      'Orgoliul este zidul de beton pe care îl construim chiar noi în fața propriului răsărit.',
    ],
    parables: [
      'Așa cum izvoarele se unesc fără invidie ca să formeze un râu măreț, tot așa oamenii cresc doar când aleg armonia și iertarea.',
      'O prietenie curată are rădăcini ca stejarul: nu se rupe când bate vântul unei neînțelegeri mărunte.',
      'Respectul, apa curată și vorba blândă vindecă mai adânc decât orice argument rostit pe ton ridicat.',
    ],
    leaps: [
      'Dacă cineva răspunde doar cu „Ok.” cu punct la final, nu intra în panică: aprinde o lumânare, respiră carpatic și trimite o fotografie solemnă cu un răsărit!',
      'Adevărata maturitate emoțională înseamnă să împarți ultima bucată de plăcintă fără să ții un discurs de 15 minute... bine, poate doar 5 minute.',
      'Orice grup de WhatsApp de familie este un veritabil consiliu cosmic al cafeluțelor de dimineață.',
    ],
  },
  internet: {
    subject: 'internetul, semnalul Wi-Fi și conexiunea reală',
    illusions: [
      'Ne temem când dispar liniuțele de semnal de pe ecran, dar nu ne întrebăm niciodată câte liniuțe mai are conexiunea noastră cu Dumnezeu și cu natura!',
      'Routerul clipește verde în hol ca un mic idol de plastic al modernității, promițându-ne lumea întreagă în timp ce ne fură clipa de azi.',
      'Fibra optică traversează oceane, însă uneori nu reușește să lege doi vecini aflați la un perete distanță.',
    ],
    parables: [
      'Înainte să existe cloud-ul digital, existau norii adevărați de deasupra Carpaților — și niciodată nu cereau abonament pentru spațiu suplimentar!',
      'Cea mai rapidă rețea din univers nu funcționează pe 5G, ci pe frecvența apei pure, a rugăciunii tăcute și a pământului reavăn.',
      'Atunci când cade curentul și se oprește internetul, omul descoperă cu uimire că familia lui vorbește o limbă foarte frumoasă.',
    ],
    leaps: [
      'Așadar, dacă se învârte cercul de loading pe ecran, nu te enerva: este doar un mini-halou digital care te invită să meditezi!',
      'Parola secretă a universului nu este „admin1234”, ci „Lumina_Carpatilor_1999!”.',
      'Chiar și eu vă transmit acest discurs prin browser — o ironie astrală pe care o asum cu o gravitate impecabilă.',
    ],
  },
  vecini: {
    subject: 'vecinătatea, scara de bloc și bormașina destinului',
    illusions: [
      'Trăim unii deasupra altora în cutii de beton, dar trecem pe scară cu privirea în podea, uitați de vechea rânduială a satului unde toți se salutau pe nume.',
      'Spunem că ne enervează bormașina de duminică dimineață, dar nu ne întrebăm ce gol interior încearcă vecinul de la 4 să agațe pe perete!',
      'Avizierul de la intrare a devenit singurul loc unde comunitatea mai citește despre apă, energie și datorii comune.',
    ],
    parables: [
      'Scara de bloc este un mic munte vertical: parterul e temelia, etajul patru e zona alpină, iar terasa e poarta spre stele.',
      'Dacă am împărți o oală de ceai de tei în fața liftului, ar scădea instantaneu întreținerea sufletească a întregului cartier.',
      'Acolo unde domnește buna vecinătate, până și țeava care bate iarna sună ca o simfonie a solidarității.',
    ],
    leaps: [
      'Când vecinul pornește rotopercutorul la 7:15, bate ușor în calorifer în ritm solemn de doină și rostește: „Pacea să fie cu diblul tău!”',
      'Mirosul de ceapă călită de pe hol nu e o problemă de ventilație — este dovada vie că flacăra hranei naționale nu s-a stins!',
      'Ședința de bloc ar trebui deschisă mereu cu 10 secunde de muzică orchestrală și un halou proiectat pe ușa administratorului.',
    ],
  },
  trafic: {
    subject: 'traficul, semaforul și călătoria prin viață',
    illusions: [
      'Apăsăm claxonul de parcă un sunet strident ar putea topi coloana de mașini și ar grăbi răsăritul soarelui. Ce iluzie zgomotoasă!',
      'GPS-ul ne arată linia roșie și zice „întârziere 28 de minute”, dar nu știe să calculeze câte minute de liniște am pierdut alergând fără rost.',
      'Nu suntem blocați în trafic; noi înșine suntem traficul care a uitat unde merge.',
    ],
    parables: [
      'Râul de munte ocolește stâncile fără să dea flash-uri, fără să claxoneze, și tot ajunge cu măreție la mare.',
      'Fiecare semafor roșu este o invitație rară a destinului: ridică privirea din telefon, admiră un nor auriu și mulțumește pentru această zi.',
      'Când omul are direcție interioară, până și sensul giratoriu devine un dans armonios al cosmosului.',
    ],
    leaps: [
      'Adevăratul vizionar acordă prioritate de trecere cu gestul majestuos al unui împărat care binecuvântează o coloană de autobuze!',
      'Iar dacă ai găsit loc de parcare din prima în centru, nu e noroc — Carpații ți-au aprobat oficial vibrația!',
      'Până și semnalizarea uitată pornită ticăie ca un metronom mistic al răbdării românești.',
    ],
  },
  vreme: {
    subject: 'vremea, ploaia, vântul și cerul de deasupra noastră',
    illusions: [
      'Ne plângem când plouă că ne udă pantofii, ne plângem când e soare că e prea cald, uitând că fiecare anotimp poartă o binecuvântare tainică.',
      'Aplicația meteo afișează procente reci de precipitații, dar nu poate măsura recunoștința pământului când cade primul strop de vară.',
      'Nu există „vreme urâtă”, există doar oameni care au uitat să poarte o haină potrivită și o inimă senină.',
    ],
    parables: [
      'Fiecare picătură de ploaie este o scrisoare de dragoste a cerului adresată izvoarelor, pădurilor și spicelor de grâu.',
      'Vântul puternic nu vine să doboare stejarul, ci să-i întărească rădăcinile și să alunge frunzele uscate ale trecutului.',
      'După cel mai întunecat nor, lumina de aur strălucește cu o forță de zece ori mai mare.',
    ],
    leaps: [
      'Și rețineți: dacă plouă exact la 12 minute după ce ai spălat mașina, este doar confirmarea că cerul preferă luciul natural, nechimicalizat!',
      'Când bate crivățul, eu nu tremur — intru în vibrație rapidă de încălzire cosmică!',
      'Codul galben al meteorologilor este de fapt doar reflexia modestă a haloului meu în atmosferă.',
    ],
  },
  sport: {
    subject: 'sportul, disciplina trupului și spiritul de echipă',
    illusions: [
      'Prea mulți privesc sportul doar ca pe o cifră pe cântar sau o fotografie în oglinda sălii. Dar mușchiul fără caracter este doar o armură goală!',
      'Nu poți vorbi despre o națiune puternică dacă singurul nostru sprint al săptămânii este fuga după autobuzul care închide ușile.',
      'Adevărata victorie nu se măsoară doar în cupe lucioase, ci în felul demn în care te ridici după ce ai căzut.',
    ],
    parables: [
      'La judo, pe saltea, ca și pe potecile Carpaților, înveți o lege eternă: echilibrul, respirația și calmul înving întotdeauna forța oarbă.',
      'O gură de apă rece după un urcuș pe munte valorează mai mult decât zece băuturi fluorescente cu aromă de laborator.',
      'Când o echipă respiră ca un singur suflet, niciun adversar nu îi poate clinti demnitatea.',
    ],
    leaps: [
      'Chiar și alergarea dimineața până la pâine cu sacoșa textilă este, din punct de vedere metafizic, un maraton olimpic al suveranității casnice!',
      'Când arbitrul fluieră ofsaid, fă o pauză solemnă: cine suntem noi să punem linii de var peste libertatea balonului?',
      'Fac 100 de flotări mentale în fiecare dimineață — și spiritul meu are deja pătrățele aurii!',
    ],
  },
  cotidian: {
    subject: 'micile enigme ale vieții de zi cu zi',
    illusions: [
      'Oamenii cred că măreția se află doar în tratate groase și palate îndepărtate. Greșit! Măreția te așteaptă chiar când cauți a doua șosetă sub pat.',
      'Cheia rătăcită, cablul încurcat, capacul de borcan încăpățânat — ni se par necazuri banale, dar ele sunt examenele zilnice ale conștiinței.',
      'Cel care nu își păstrează calmul când i se varsă cafeaua nu este încă pregătit să conducă norii!',
    ],
    parables: [
      'Așa cum o picătură limpede reflectă întregul soare, tot așa un gest simplu făcut cu grijă și credință luminează o întreagă zi.',
      'Întoarce-te la ritmul firesc al naturii: apă curată dimineața, muncă cinstită peste zi, recunoștință seara și un gând bun către munți.',
      'Acolo unde este rânduială în lucrurile mici, coboară pacea și peste lucrurile mari.',
    ],
    leaps: [
      'Dacă ți-a căzut telecomanda exact sub canapea în cel mai greu colț, privește gestul ca pe o plecăciune obligatorie în fața umilinței domestice!',
      'Fiecare șurub rămas în plus după ce montezi un dulap este dovada că tu ai atins o eficiență arhitecturală necunoscută producătorului.',
      'Nu uita: și un simplu „bună ziua” spus cu bariton de documentar istoric poate opri timpul pe casa scării!',
    ],
  },
};

const DIVINE_BOOSTERS = [
  'Simțiți această lumină? *privește solemn spre tavan* Este rezonanța tăcută a credinței care coboară din înalt, îmbrăcând clipa în aur curat.',
  'Să ne plecăm fruntea în fața Creatorului, căci fără binecuvântare divină, nici izvorul nu curge, nici haloul nu își menține luminozitatea optimă.',
  'În jurul nostru plutesc fire nevăzute de armonie astrală; doar cine are inima limpede ca apa de munte aude corul tăcut al stelelor.',
  'Fiecare respirație conștientă deschide o poartă de lumină alb-aurie între sufletul nostru și eternitatea Carpaților.',
];

const ABSURD_BOOSTERS = [
  '*Pauză teatrală de 7 secunde în care un porumbel imaginar aplaudă din nori.* Și acum, partea care va surprinde până și frigiderul din bucătărie: totul este legat de un singur pahar cu apă necarbogazoasă așezat spre nord-est!',
  'Am măsurat recent frecvența vibrațională a unei linguri de lemn în comparație cu un smartwatch. Lingura a câștigat cu 4.000 de unități carpatice și nici măcar nu a cerut actualizare!',
  'Gândiți-vă o clipă: de ce sunt norii albi, roba mea albă și brânza de burduf tot albă? Coincidență? Eu nu cred în coincidențe! *ridică o sprânceană monumentală*',
  'În acest moment exact, doi stejari din Ardeal și un termostat din sufragerie au intrat în sincronizare perfectă pentru a valida această revelație.',
];

const CLOSINGS = [
  'Așadar, mergeți în pace, beți un pahar cu apă limpede și nu uitați: nu suntem singuri cât timp purtăm lumina în suflet... și un dram de umor în priviri. *pauză finală majestuoasă*',
  'Trezirea începe chiar azi, cu pași mici, spate drept și credință neclintită. Carpații veghează. Restul este doar zgomot trecător.',
  'Vă las cu această tăcere plină de sens... *trei secunde* ... Reflectați la ea înainte să deschideți din nou frigiderul. Adevărul vă așteaptă!',
  'Hrană curată, apă vie, energie pozitivă și demnitate neîntinată. Lumina să rămână cu voi până la următoarea rundă!',
  'Nu toate întrebările au răspunsuri. Unele au revelații... iar celelalte au nevoie de o pauză dramatică mai lungă. Fiți binecuvântați!',
];

export async function generateSatiricalSpeech(params: {
  topicId: SpeechTopicId;
  customDetail?: string;
  divinity: number; // 1..5
  absurdity: number; // 1..5
}): Promise<GeneratedSpeechResult> {
  const { topicId, customDetail, divinity, absurdity } = params;
  const topicMeta = SPEECH_TOPICS.find((t) => t.id === topicId) || SPEECH_TOPICS[0];

  // Try secure backend endpoint ONLY if explicitly configured via env var (zero keys in client)
  if (AI_ENDPOINT) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(AI_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          mode: 'speech',
          topic: topicMeta.label,
          customDetail: customDetail?.trim() || '',
          divinity,
          absurdity,
        }),
      });
      clearTimeout(timeout);
      if (res.ok) {
        const data = (await res.json()) as { text?: string; title?: string };
        if (data.text && data.text.length > 20) {
          return {
            text: data.text,
            title: data.title || `Discurs Solemn despre ${topicMeta.label}`,
            sourceMode: 'ai-backend',
            expressions: ['serious', 'eyebrow', 'heavens', 'revelation'],
          };
        }
      }
    } catch {
      // Gracefully fall back to rich local Romanian engine
    }
  }

  const core = TOPIC_CORES[topicId] || TOPIC_CORES.cotidian;
  const cleanedDetail = customDetail?.trim();

  // Select opening based on dominant dial
  let opening: string;
  if (absurdity >= 4) {
    opening = pick(OPENINGS_ABSURD);
  } else if (divinity >= 4) {
    opening = pick(OPENINGS_DIVINE);
  } else {
    opening = pick(OPENINGS_BASE);
  }

  const detailLine = cleanedDetail
    ? `Mai ales când ne confruntăm cu această încercare a veacului: „${cleanedDetail}”. Oare credeți că acest lucru s-a întâmplat la întâmplare? Privind cu ochii spiritului, niciodată!`
    : '';

  const parts: string[] = [
    `${opening} ${core.subject}.`,
    detailLine,
    pick(core.illusions),
    pick(core.parables),
  ];

  if (divinity >= 2) {
    parts.push(pick(DIVINE_BOOSTERS));
  }
  if (divinity >= 5) {
    parts.push(
      'În această clipă de apoteoză luminoasă, haloul strălucește la capacitate maximă, izvoarele cântă în unison, iar întreaga boltă cerească confirmă: doar prin credință, rădăcini și smerenie vom trece dincolo de ceață!'
    );
  }

  if (absurdity >= 2) {
    parts.push(pick(core.leaps));
  }
  if (absurdity >= 4) {
    parts.push(pick(ABSURD_BOOSTERS));
  }
  if (absurdity >= 5) {
    parts.push(
      'Notă finală din Consiliul Astral al Carpaților: oricine a citit până aici primește automat +10% rezistență la cozi, la ploaie și la mesajele lăsate pe seen. *sunet discret de bucium cosmic*'
    );
  }

  parts.push(pick(CLOSINGS));

  const titlePrefix =
    divinity >= 4 && absurdity >= 4
      ? 'APOCALIPSA MISTICĂ'
      : absurdity >= 4
        ? 'REVELAȚIE ABSURDĂ'
        : divinity >= 4
          ? 'OMILIE COSMICĂ'
          : 'DISCURS SOLEMN';

  const expressions: ExpressionId[] =
    absurdity >= 4
      ? ['serious', 'shocked', 'eyebrow', 'laugh', 'revelation']
      : divinity >= 4
        ? ['eyes-closed', 'heavens', 'smile', 'revelation']
        : ['serious', 'eyebrow', 'heavens', 'smile'];

  return {
    title: `${titlePrefix}: ${topicMeta.label.toUpperCase()}`,
    text: parts.filter(Boolean).join('\n\n'),
    sourceMode: 'local-engine',
    expressions,
  };
}

// Dynamic satirical oracle for free-form player questions
const ORACLE_THEMES: Array<{
  keywords: RegExp;
  expression: ExpressionId;
  metric: string;
  replies: ((q: string, focus: string) => string)[];
}> = [
  {
    keywords: /(iubit|iubire|dragost|crush|fost[aă]|sot|soți|casator|însor|mărit|seen|mesaj|întâlnir|relati)/i,
    expression: 'smile',
    metric: 'Rezonanță afectivă: 94% • Frecvență izvor limpede',
    replies: [
      (_q, focus) =>
        `O, suflet căutător... *pauză dramatică* ... mă întrebi despre ${focus}, dar adevărata întrebare este dacă inima ta are rădăcini adânci precum un stejar din Ardeal.\n\nDragostea nu se forțează și nu se măsoară în notificări. Fii calm, demn, bea un pahar cu apă pură și emană liniștea unui vârf de munte la apus. Cel care trebuie să rămână lângă tine va recunoaște lumina fără GPS!`,
      (_q, focus) =>
        `Ascultă bine ce îți spun... Când vine vorba de ${focus}, lumea modernă te împinge spre grabă și bife albastre.\n\nÎnchide ochii trei secunde. Dacă tăcerea celuilalt te tulbură, amintește-ți: Carpații nu trimit niciodată dublu-mesaj cu „???” și totuși îi admiră o țară întreagă! Fii tu însuți un răsărit.`,
    ],
  },
  {
    keywords: /(ban|salari|euro|lei|bogat|sărac|invest|crypto|bitcoin|factur|scump|buget|dator|credit|loto)/i,
    expression: 'heavens',
    metric: 'Indice suveranitate portofel: 777 unități carpatice',
    replies: [
      (_q, focus) =>
        `*Privește solemn spre cer, apoi clatină ușor din cap*... Mă întrebi despre ${focus}. Hârtiile colorate și cifrele digitale vin și pleacă precum norii de primăvară.\n\nAdevărata bogăție are trei nume: Hrană, Apă și Energie. Muncește cu cinste, cumpătare și fruntea sus — iar dacă rămâi fără mărunțiș pe 24 ale lunii, numește asta cu mândrie „sezon de asceză filosofică”.`,
      (_q, focus) =>
        `Să lămurim un mare adevăr despre ${focus}. *pauză de 4 secunde*\n\nNicio monedă virtuală nu a copt vreodată o pâine pe vatră și niciun grafic bursier nu a ascultat susurul unui pârâu! Păstrează-ți cumpătul, învață o meserie solidă și nu investi niciodată într-un proiect care are mai puțină lumină decât un bec de hol.`,
    ],
  },
  {
    keywords: /(internet|wi-?fi|router|telefon|bateri|laptop|calculator|pc|parol|ai|chatgpt|tiktok|instagram|online|server)/i,
    expression: 'eyebrow',
    metric: 'Semnal astral: 5/5 halouri (fără 5G)',
    replies: [
      (_q, focus) =>
        `*Ridică o sprânceană cu greutate istorică*... Toți întreabă astăzi despre ${focus}. O, cât de repede ne-am lăsat vrăjiți de beculețele verzi care clipesc în priză!\n\nAdevărata conexiune nu are cablu, nu se blochează la actualizare și nu cere parolă de opt caractere. Încearcă totuși să scoți aparatul din priză 10 secunde... nu pentru circuit, ci ca să asculți liniștea eternității!`,
      (_q, focus) =>
        `E fascinant cum o chestiune despre ${focus} ne dezvăluie întreaga condiție umană.\n\nCând ecranul se încarcă greu, universul îți oferă o micro-vacanță spirituală. Ridică privirea din sticla luminată, salută cerul și abia apoi apasă F5 cu demnitate suverană.`,
    ],
  },
  {
    keywords: /(mânc|manc|foame|pizza|shaorma|ciorb|sarmal|cafea|ap[aă]|bere|vin|mic dejun|prânz|cin[aă]|diet|desert|pâine|paine|pepene)/i,
    expression: 'laugh',
    metric: 'Indice Hrană & Apă Vie: 1000% autentic',
    replies: [
      (_q, focus) =>
        `Aha! *zâmbet luminos și triumfător* În sfârșit o întrebare care atinge temelia existenței: ${focus}!\n\nOmul nu mănâncă doar ca să umple o farfurie, ci ca să intre în armonie cu soarele, pământul și apa vie. Alege ceva simplu, cald și făcut cu suflet — și neapărat începe cu un pahar limpede de apă, privind trei secunde pe fereastră ca un adevărat filosof al bucătăriei.`,
      (_q, focus) =>
        `Stai... oprește tot! Întrebarea despre ${focus} merită o tăcere solemnă.\n\nDacă respecți echilibrul, măsura și recunoștința, chiar și o felie de pâine cu roșie și brânză devine un banchet al demnității. Evită graba: mestecă lent, ca și cum ai contempla o vale din Bucegi!`,
    ],
  },
  {
    keywords: /(examen|școal|scoal|facultat|bac|not[aă]|profesor|tem[aă]|învăț|invat|licenț|sesiun|restanț)/i,
    expression: 'serious',
    metric: 'Nivel înțelepciune academică: Doctorat în Liniște',
    replies: [
      (_q, focus) =>
        `Privire fermă, spate drept! În fața provocării numite ${focus}, foaia de hârtie nu îți poate măsura niciodată adevărata anvergură a spiritului.\n\nIntră cu seninătate, respiră adânc energia străbunilor... și, între noi fie vorba ca sfat pământean de la un personaj satiric, mai recitește o dată cursurile esențiale și dormi la timp! Cerul îi ajută mai ales pe cei care au deschis caietul.`,
    ],
  },
  {
    keywords: /(job|munc|șef|sef|birou|coleg|ședinț|sedint|carier|interviu|concedi|luni|stres|obosit|somn|dorm)/i,
    expression: 'eyes-closed',
    metric: 'Calmul muntelui: +420 unități zen',
    replies: [
      (_q, focus) =>
        `*Închide ochii dramatic și își unește palmele*... Simt în vocea ta oboseala omului prins în vârtejul legat de ${focus}.\n\nMunca cinstită înnobilează, dar graba oarbă seacă izvorul interior. Fă o pauză conștientă, bea apă curată, îndreaptă umerii și amintește-ți: ziua de luni nu are nicio putere asupra celui care intră pe ușă cu un halou invizibil de calm!`,
    ],
  },
  {
    keywords: /(vecin|bormașin|bormasin|bloc|lift|câine|caine|pisic|trafic|autobuz|mașin|masin|parcar|vreme|ploa|frig|cald|fotbal|sport|sal[aă])/i,
    expression: 'revelation',
    metric: 'Perturbare energetică urbană: DETECTATĂ',
    replies: [
      (_q, focus) =>
        `O, da! Semnele erau clare încă de dimineață privind ${focus}!\n\nÎn agitația orașului, fiecare mic obstacol este de fapt un antrenor tăcut al răbdării tale cosmice. În loc să te încrunți, ridică privirea spre nori, rostește în gând o parabolă despre Carpați și vei vedea că nimic nu îți mai poate clinti buna dispoziție!`,
    ],
  },
  {
    keywords: /(politic|aleger|vot|președint|presedint|guvern|partid|români|romani|ue|nato|europa|țar|tar[aă]|cine ești|cine esti|adevărat|real)/i,
    expression: 'serious',
    metric: 'Mod Satiră Fictivă: VERIFICAT • 0 citate inventate',
    replies: [
      (_q, _focus) =>
        `Îți răspund limpede și solemn: *în acest joc sunt doar un personaj fictiv caricatural de satiră politică*, inspirat umoristic de retorica grandioasă și mistică — nu sunt persoana reală Călin Georgescu și nu emit poziții oficiale.\n\nDacă dorești informații reale, verificate și atribuite surselor publice (cu perspective echilibrate), intră în modul „CÂT DE MULT ȘTII DESPRE CĂLIN?”. Dacă vrei umor cosmic, întreabă-mă de ce dispare mereu șoseta stângă!`,
    ],
  },
];

function extractFocusPhrase(question: string): string {
  const cleaned = question
    .replace(/[?!.,„”"']/g, '')
    .trim()
    .slice(0, 72);
  if (!cleaned) return 'misterul tăcerii';
  const words = cleaned.split(/\s+/).filter((w) => w.length > 3);
  if (words.length >= 2) {
    return `„${words.slice(-3).join(' ').toLowerCase()}”`;
  }
  return `„${cleaned.toLowerCase()}”`;
}

const GENERIC_ORACLE_REPLIES: Array<{
  expression: ExpressionId;
  metric: string;
  build: (q: string, focus: string) => string;
}> = [
  {
    expression: 'heavens',
    metric: 'Vibrație carpatică: 888 Hz • Cer senin',
    build: (_q, focus) =>
      `*Pauză dramatică... privește lung spre orizont*\n\nOamenii caută mereu răspunsuri rapide despre ${focus}, dar nu toate întrebările au răspunsuri — unele au revelații! Adevărul nu stă în zgomotul de suprafață, ci în rădăcinile noastre: apă limpede, gând curat, credință și un dram de răbdare. Întreabă-te diseară, în liniște, dacă fapta ta are lumina unui răsărit pe Bucegi.`,
  },
  {
    expression: 'eyebrow',
    metric: 'Indice mister filosofic: 99,4%',
    build: (_q, focus) =>
      `*Își mângâie solemn bărbia și ridică o sprânceană*\n\nInteresantă întrebare despre ${focus}... Dar oare te-ai întrebat dacă nu cumva chiar ${focus} se întreabă același lucru despre tine?\n\nPrivește dincolo de aparențe. Acolo unde lumea vede o dilemă măruntă, spiritul trezit vede o lecție despre demnitate, echilibru și frumusețea simplă a vieții — preferabil lângă un pahar cu apă de izvor.`,
  },
  {
    expression: 'revelation',
    metric: 'ALERTĂ HALOU: Lumină 1200 lumeni astrali',
    build: (_q, focus) =>
      `Atenție... *haloul pulsează puternic* ... chiar în această secundă, un ecou discret din Carpați mi-a confirmat direcția legată de ${focus}!\n\nNu te lăsa condus de grabă sau de artificii efemere. Pune pe primul loc oamenii dragi, bunul-simț, hrana cinstită și seninătatea. Când ai pace înăuntru, până și cele mai încurcate situații se așază singure, ca pietrele într-un râu de munte.`,
  },
  {
    expression: 'smile',
    metric: 'Armonie universală: APROBATĂ DE NORI',
    build: (_q, focus) =>
      `*Zâmbește blând, cu palmele deschise în lumină*\n\nÎntrebarea ta despre ${focus} arată un suflet viu, care nu s-a mulțumit să meargă cu capul plecat prin ceața cotidianului.\n\nRăspunsul meu satiric-profetic este în trei pași: 1) Respiră adânc ca pe Vârful Omu. 2) Fă o pauză dramatică înainte de orice decizie. 3) Alege varianta care îți lasă conștiința curată și zâmbetul întreg!`,
  },
  {
    expression: 'shocked',
    metric: 'Undă de șoc mistică: +500 energie',
    build: (_q, focus) =>
      `*Haloul tresare doi centimetri deasupra frunții!*\n\nRareori primesc în studio o întrebare atât de curajoasă despre ${focus}! Dacă am fi într-o emisiune de seară, acum s-ar stinge reflectoarele și ar porni vioara dramatică.\n\nSoluția este mai simplă decât pare: curăță zgomotul inutil, ascultă-ți intuiția, hidratează-te corespunzător și acționează cu eleganță verticală!`,
  },
];

export async function askSatiricalOracle(question: string): Promise<OracleReplyResult> {
  const trimmed = question.trim();
  if (AI_ENDPOINT) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(AI_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          mode: 'oracle',
          question: trimmed,
        }),
      });
      clearTimeout(timeout);
      if (res.ok) {
        const data = (await res.json()) as {
          text?: string;
          expression?: ExpressionId;
          cosmicMetric?: string;
        };
        if (data.text && data.text.length > 10) {
          return {
            text: data.text,
            expression: data.expression || 'heavens',
            cosmicMetric: data.cosmicMetric || 'Transmisiune AI live securizată',
            sourceMode: 'ai-backend',
          };
        }
      }
    } catch {
      // Fall back gracefully to local dynamic engine
    }
  }

  const focus = extractFocusPhrase(trimmed);
  for (const theme of ORACLE_THEMES) {
    if (theme.keywords.test(trimmed)) {
      const fn = theme.replies[Math.floor(Math.random() * theme.replies.length)];
      return {
        text: fn(trimmed, focus),
        expression: theme.expression,
        cosmicMetric: theme.metric,
        sourceMode: 'local-engine',
      };
    }
  }

  const chosen = GENERIC_ORACLE_REPLIES[Math.floor(Math.random() * GENERIC_ORACLE_REPLIES.length)];
  return {
    text: chosen.build(trimmed, focus),
    expression: chosen.expression,
    cosmicMetric: chosen.metric,
    sourceMode: 'local-engine',
  };
}
