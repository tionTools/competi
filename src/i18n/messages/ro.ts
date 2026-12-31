import type { Messages } from './ru'

const messages: Messages = {
  language: { title: 'Limba site-ului' },
  home: {
    title: 'Cine joacă\u00a0astăzi?',
    text: 'Jucați cu prietenii. Noi\u00a0formăm perechile și\u00a0calculăm punctele.',
    enterCode: 'Intrați cu un cod',
    backToCompetition: 'Înapoi la turneu',
    invitation: 'Vă adunați prietenii?',
    create: 'Creați un turneu',
    backToManaging: 'Înapoi la gestionarea turneului',
    install: 'Instalați aplicația',
  },
  numberDialog: {
    titles: [
      'Intrăm în joc?',
      'Ei, jucăm?',
      'Sunteți cu noi?',
      'Alăturați-vă!',
      'E timpul să arătați ce puteți!',
      'S-a adunat toată lumea?',
      'E timpul să jucăm!',
    ],
    hint: 'Introduceți codul din patru cifre.\nÎl primiți de la organizator.',
    label: 'Codul turneului',
    searching: 'Căutăm turneul…',
    notFound: 'Nu există un astfel de turneu',
  },
  scanner: {
    title: 'Scanați codul QR',
    hint: 'Îndreptați camera spre codul QR al turneului.\nVi-l arată organizatorul.',
    denied:
      'Nu avem acces la cameră. Permiteți accesul în setările browserului sau introduceți codul manual.',
    enterCode: 'Introduceți codul',
    foreign: 'Acesta nu este codul QR al unui turneu',
  },
  sports: {
    'table-tennis': 'Tenis de masă',
    badminton: 'Badminton',
  },
  upcomingSports: {
    tennis: 'Tenis',
    padel: 'Padel',
    pickleball: 'Pickleball',
    squash: 'Squash',
    beachTennis: 'Tenis pe plajă',
    beachVolleyball: 'Volei pe plajă',
    billiards: 'Biliard',
    tableFootball: 'Fotbal de masă',
    airHockey: 'Air hockey',
    darts: 'Darts',
    armWrestling: 'Skandenberg',
  },
  settings: {
    sport: 'Ce jucăm?',
    name: 'Numele turneului',
    namePlaceholder: 'Introduceți numele',
    placeCount: {
      'table-tennis': 'Câte mese?',
      badminton: 'Câte terenuri?',
    },
    startTime: 'Ora de început',
    startTimeHint: 'Participanții vor vedea când să vină.',
    title: 'Setări',
    hint: 'Toți participanții vor vedea imediat numele și ora de început.',
    save: 'Salvați',
    joinSound: 'Sunet la o cerere nouă',
    on: 'Pornit',
    off: 'Oprit',
  },
  timeField: {
    choose: 'Alegeți',
    set: 'Setați',
    erase: 'Ștergeți ora',
  },
  newCompetition: {
    title: 'Turneu nou',
    create: 'Creați turneul',
    warningTitle: 'Gestionarea e posibilă doar de aici',
    warning:
      'Reveniți la turneu de pe acest dispozitiv și în același browser. Dacă ștergeți datele site-ului, pierdeți accesul la gestionare. Puteți adăuga alt dispozitiv din meniul turneului.',
    previousFinished: 'Turneul anterior s-a încheiat',
    tooMany:
      'Din rețeaua dumneavoastră s-au creat deja cinci turnee și toate sunt în desfășurare. Încheiați unul dintre ele sau încercați mai târziu.',
  },
  access: {
    used: 'Linkul a fost deja folosit sau a expirat. Creați unul nou',
    title: 'Deschideți alt turneu?',
    description:
      'Pe acest dispozitiv se desfășoară turneul dumneavoastră nr.\u00a0{number}. El va continua, dar nu îl veți mai putea gestiona de aici.',
    warning: 'Dacă nu este deschis pe alt dispozitiv, nu veți putea recăpăta controlul.',
    cancel: 'Rămâneți la turneul propriu',
    confirm: 'Deschideți alt turneu',
  },
  participantName: {
    placeholder: 'Introduceți numele',
  },
  joinForm: {
    title: 'Intrarea în turneu',
    name: 'Numele dumneavoastră în joc',
    nameHint: 'Introduceți numele sau apăsați pe zar pentru a inventa unul.',
    warningTitle: 'Reveniți în joc de aici',
    warning:
      'Pentru a continua jocul, folosiți același dispozitiv și același browser. Nu ștergeți datele site-ului până la sfârșitul turneului.',
    submit: 'Trimiteți cererea',
    closed: 'Înscrierile sunt închise',
    full: 'Nu mai sunt locuri',
    refusalHint: 'Dacă doriți să participați, adresați-vă organizatorului.',
    home: 'La pagina principală',
    finished: 'Turneul s-a încheiat',
  },
  competitionTitle: {
    unnamed: 'Turneu',
    code: 'Cod',
    fullCode: 'Codul turneului',
    start: 'Începe la {time}',
  },
  notFound: {
    title: 'Pagina e în afara jocului',
    text: 'La acest link nu este nimic. Verificați adresa sau începeți din nou.',
    home: 'La pagina principală',
  },
}

export default messages
