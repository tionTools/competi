/** The other languages must have the same keys. */
const messages = {
  language: { title: 'Язык сайта' },
  home: {
    title: 'Кто сегодня в\u00a0игре?',
    text: 'Играйте с друзьями. Мы\u00a0составим пары и\u00a0посчитаем очки.',
    enterCode: 'Войти по коду',
    backToCompetition: 'Вернуться в турнир',
    invitation: 'Собираете друзей?',
    create: 'Создать турнир',
    backToManaging: 'Вернуться в управление турниром',
    install: 'Установить приложение',
  },
  numberDialog: {
    titles: [
      'Залетаем в игру?',
      'Ну что, сыграем?',
      'Вы с нами?',
      'Присоединяйтесь!',
      'Время показать класс!',
      'Компания в сборе?',
      'Пора в игру!',
    ],
    hint: 'Введите код из четырёх цифр.\nЕго подскажет организатор.',
    label: 'Код турнира',
    searching: 'Ищем турнир…',
    notFound: 'Такого турнира нет',
  },
  scanner: {
    title: 'Сканировать QR-код',
    hint: 'Наведите камеру на QR-код турнира.\nЕго покажет организатор.',
    denied: 'Нет доступа к камере. Разрешите его в настройках браузера или введите код вручную.',
    enterCode: 'Ввести код',
    foreign: 'Это не QR-код турнира',
  },
}

export default messages

export type Messages = typeof messages
