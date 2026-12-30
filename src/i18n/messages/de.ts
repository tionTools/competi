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
}

export default messages
