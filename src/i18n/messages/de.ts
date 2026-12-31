import type { Messages } from './ru'

const messages: Messages = {
  language: { title: 'Sprache' },
  home: {
    title: 'Wer spielt heute\u00a0mit?',
    text: 'Spielen Sie mit Freunden. Wir\u00a0stellen die\u00a0Paarungen auf und zählen die\u00a0Punkte.',
    enterCode: 'Mit Code beitreten',
    backToCompetition: 'Zurück zum Turnier',
    invitation: 'Laden Sie Freunde ein?',
    create: 'Turnier erstellen',
    backToManaging: 'Zurück zur Turnierleitung',
    install: 'App installieren',
  },
  numberDialog: {
    titles: [
      'Steigen Sie ein?',
      'Na, spielen wir?',
      'Sind Sie dabei?',
      'Machen Sie mit!',
      'Zeigen Sie, was Sie können!',
      'Sind alle da?',
      'Auf ins Spiel!',
    ],
    hint: 'Geben Sie den vierstelligen Code ein.\nSie erhalten ihn von der Turnierleitung.',
    label: 'Turniercode',
    searching: 'Turnier wird gesucht…',
    notFound: 'Dieses Turnier gibt es nicht',
  },
  scanner: {
    title: 'QR-Code scannen',
    hint: 'Richten Sie die Kamera auf den QR-Code.\nDie Turnierleitung zeigt ihn Ihnen.',
    denied:
      'Kein Zugriff auf die Kamera. Erlauben Sie ihn in den Browsereinstellungen oder geben Sie den Code von Hand ein.',
    enterCode: 'Code eingeben',
    foreign: 'Das ist kein QR-Code eines Turniers',
  },
  sports: {
    'table-tennis': 'Tischtennis',
    badminton: 'Badminton',
  },
  upcomingSports: {
    tennis: 'Tennis',
    padel: 'Padel',
    pickleball: 'Pickleball',
    squash: 'Squash',
    beachTennis: 'Beachtennis',
    beachVolleyball: 'Beachvolleyball',
    billiards: 'Billard',
    tableFootball: 'Tischfußball',
    airHockey: 'Airhockey',
    darts: 'Darts',
    armWrestling: 'Armdrücken',
  },
  settings: {
    sport: 'Was spielen wir?',
    name: 'Name des Turniers',
    namePlaceholder: 'Namen eingeben',
    placeCount: {
      'table-tennis': 'Wie viele Tische?',
      badminton: 'Wie viele Felder?',
    },
    startTime: 'Beginn',
    startTimeHint: 'Die Teilnehmer sehen, wann sie kommen sollen.',
    title: 'Einstellungen',
    hint: 'Name und Beginn sehen alle Teilnehmer sofort.',
    save: 'Speichern',
    joinSound: 'Ton bei neuer Anmeldung',
    on: 'An',
    off: 'Aus',
  },
  timeField: {
    choose: 'Wählen',
    set: 'Übernehmen',
    erase: 'Uhrzeit löschen',
  },
  newCompetition: {
    title: 'Neues Turnier',
    create: 'Turnier erstellen',
    warningTitle: 'Verwaltung nur von hier aus',
    warning:
      'Kehren Sie mit diesem Gerät und in diesem Browser zum Turnier zurück. Wenn Sie die Websitedaten löschen, verlieren Sie den Zugriff auf die Verwaltung. Ein weiteres Gerät können Sie im Turniermenü hinzufügen.',
    previousFinished: 'Das vorige Turnier ist beendet',
    tooMany:
      'Aus Ihrem Netzwerk wurden bereits fünf Turniere erstellt, und alle laufen noch. Beenden Sie eines davon oder versuchen Sie es später.',
  },
  access: {
    used: 'Der Link wurde schon benutzt oder ist abgelaufen. Erstellen Sie einen neuen',
    title: 'Anderes Turnier öffnen?',
    description:
      'Auf diesem Gerät läuft Ihr Turnier Nr.\u00a0{number}. Es geht weiter, aber Sie können es von hier aus nicht mehr verwalten.',
    warning:
      'Wenn es auf keinem anderen Gerät geöffnet ist, lässt sich die Verwaltung nicht zurückholen.',
    cancel: 'Beim eigenen Turnier bleiben',
    confirm: 'Anderes Turnier öffnen',
  },
  participantName: {
    placeholder: 'Namen eingeben',
  },
  joinForm: {
    title: 'Am Turnier teilnehmen',
    name: 'Ihr Name im Spiel',
    nameHint: 'Geben Sie Ihren Namen ein oder tippen Sie auf den Würfel, um einen zu erfinden.',
    warningTitle: 'Kehren Sie von hier ins Spiel zurück',
    warning:
      'Verwenden Sie zum Weiterspielen dasselbe Gerät und denselben Browser. Löschen Sie die Websitedaten nicht, bevor das Turnier zu Ende ist.',
    submit: 'Anmeldung senden',
    closed: 'Die Anmeldung ist geschlossen',
    full: 'Keine Plätze mehr frei',
    refusalHint: 'Wenn Sie teilnehmen möchten, wenden Sie sich an die Turnierleitung.',
    home: 'Zur Startseite',
    finished: 'Das Turnier ist beendet',
  },
  competitionTitle: {
    unnamed: 'Turnier',
    code: 'Code',
    fullCode: 'Turniercode',
    start: 'Beginn um {time}',
  },
  notFound: {
    title: 'Diese Seite ist im Aus',
    text: 'Unter diesem Link gibt es nichts. Prüfen Sie die Adresse oder beginnen Sie von vorn.',
    home: 'Zur Startseite',
  },
}

export default messages
