import type { Messages } from './ru'

const messages: Messages = {
  language: { title: 'Site language' },
  home: {
    title: 'Who’s playing\u00a0today?',
    text: 'Play with friends. We’ll\u00a0set up the\u00a0matches and keep\u00a0score.',
    enterCode: 'Join with a code',
    backToCompetition: 'Back to the tournament',
    invitation: 'Bringing friends together?',
    create: 'Create a tournament',
    backToManaging: 'Back to managing the tournament',
    install: 'Install the app',
  },
  numberDialog: {
    titles: [
      'Ready to jump in?',
      'Shall we play?',
      'Are you in?',
      'Come and join us!',
      'Time to show your skills!',
      'Is everyone here?',
      'Time to play!',
    ],
    hint: 'Enter the four-digit code.\nThe organizer will tell you.',
    label: 'Tournament code',
    searching: 'Looking for the tournament…',
    notFound: 'There’s no such tournament',
  },
  scanner: {
    title: 'Scan the QR code',
    hint: 'Point the camera at the tournament’s QR code.\nThe organizer will show it.',
    denied:
      'No access to the camera. Allow it in the browser’s settings or enter the code by hand.',
    enterCode: 'Enter the code',
    foreign: 'This isn’t a tournament’s QR code',
  },
}

export default messages
