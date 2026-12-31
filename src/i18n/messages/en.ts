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
  sports: {
    'table-tennis': 'Table tennis',
    badminton: 'Badminton',
  },
  upcomingSports: {
    tennis: 'Tennis',
    padel: 'Padel',
    pickleball: 'Pickleball',
    squash: 'Squash',
    beachTennis: 'Beach tennis',
    beachVolleyball: 'Beach volleyball',
    billiards: 'Billiards',
    tableFootball: 'Table football',
    airHockey: 'Air hockey',
    darts: 'Darts',
    armWrestling: 'Arm wrestling',
  },
  settings: {
    sport: 'What are we playing?',
    name: 'Tournament name',
    namePlaceholder: 'Enter a name',
    placeCount: {
      'table-tennis': 'How many tables?',
      badminton: 'How many courts?',
    },
    startTime: 'Start time',
    startTimeHint: 'Participants will see when to come.',
    title: 'Settings',
    hint: 'All participants will see the name and the start time at once.',
    save: 'Save',
    joinSound: 'Sound for a new request',
    on: 'On',
    off: 'Off',
  },
  timeField: {
    choose: 'Choose',
    set: 'Set',
    erase: 'Clear the time',
  },
  newCompetition: {
    title: 'New tournament',
    create: 'Create the tournament',
    warningTitle: 'You can manage it only from here',
    warning:
      'Come back to the tournament on this device and in this browser. If you clear the site’s data, you will lose access to managing it. You can add another device in the tournament’s menu.',
    previousFinished: 'The previous tournament is over',
    tooMany:
      'Five tournaments have already been created from your network, and all of them are still on. Finish one of them or try again later.',
  },
  access: {
    used: 'The link has been used or has expired. Create a new one',
    title: 'Open another tournament?',
    description:
      'This device is running your tournament No.\u00a0{number}. It will go on, but you won’t be able to manage it from here any more.',
    warning: 'If it isn’t open on another device, you won’t be able to get control back.',
    cancel: 'Stay in my tournament',
    confirm: 'Open the other tournament',
  },
  participantName: {
    placeholder: 'Enter a name',
  },
  joinForm: {
    title: 'Join the tournament',
    name: 'Your name in the game',
    nameHint: 'Enter your name or tap the dice to make one up.',
    warningTitle: 'Come back to the game from here',
    warning:
      'To continue the game, use this same device and browser. Don’t clear the site’s data until the tournament is over.',
    submit: 'Send the request',
    closed: 'Registration is closed',
    full: 'There are no places left',
    refusalHint: 'If you’d like to take part, talk to the organizer.',
    home: 'To the home page',
    finished: 'The tournament is over',
  },
  competitionTitle: {
    unnamed: 'Tournament',
    code: 'Code',
    fullCode: 'Tournament code',
    start: 'Starts at {time}',
  },
  notFound: {
    title: 'This page is out of play',
    text: 'There’s nothing at this link. Check the address or start again.',
    home: 'To the home page',
  },
}

export default messages
