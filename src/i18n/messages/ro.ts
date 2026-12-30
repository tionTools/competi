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
}

export default messages
