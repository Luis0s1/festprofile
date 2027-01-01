window.FEST_DATA = window.FEST_DATA || {};

(function (D) {
  'use strict';

  // Anonymous Gregorian (Meeus/Jones/Butcher) algorithm for Easter Sunday
  D.getEasterDate = function (year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return { year, month, day };
  };

  D.shiftDate = function (anchor, deltaDays) {
    const dt = new Date(anchor.year, anchor.month - 1, anchor.day);
    dt.setDate(dt.getDate() + deltaDays);
    return { year: dt.getFullYear(), month: dt.getMonth() + 1, day: dt.getDate() };
  };

  D.getNthWeekday = function (year, month, weekday, nth) {
    if (nth === -1) {
      const last = new Date(year, month, 0);
      const diff = (last.getDay() - weekday + 7) % 7;
      return { year, month, day: last.getDate() - diff };
    }
    const first = new Date(year, month - 1, 1);
    const offset = (weekday - first.getDay() + 7) % 7;
    return { year, month, day: 1 + offset + (nth - 1) * 7 };
  };

  D.resolveEventDate = function (ev, year) {
    if (ev.dynamic === 'easter') return D.getEasterDate(year);
    if (ev.dynamic === 'carnival') return D.shiftDate(D.getEasterDate(year), -47);
    if (ev.dynamic === 'ash_wednesday') return D.shiftDate(D.getEasterDate(year), -46);
    if (ev.dynamic === 'good_friday') return D.shiftDate(D.getEasterDate(year), -2);
    if (ev.dynamic === 'corpus_christi') return D.shiftDate(D.getEasterDate(year), 60);
    if (ev.dynamic === 'mothers_may2') return D.getNthWeekday(year, 5, 0, 2);
    if (ev.dynamic === 'fathers_aug2') return D.getNthWeekday(year, 8, 0, 2);
    if (ev.dynamic === 'fathers_jun3') return D.getNthWeekday(year, 6, 0, 3);
    if (ev.dynamic === 'mlk') return D.getNthWeekday(year, 1, 1, 3);
    if (ev.dynamic === 'memorial') return D.getNthWeekday(year, 5, 1, -1);
    if (ev.dynamic === 'us_labor') return D.getNthWeekday(year, 9, 1, 1);
    if (ev.dynamic === 'thanksgiving_us') return D.getNthWeekday(year, 11, 4, 4);
    if (ev.dynamic === 'thanksgiving_ca') return D.getNthWeekday(year, 10, 1, 2);
    if (ev.dynamic === 'black_friday') return D.shiftDate(D.getNthWeekday(year, 11, 4, 4), 1);
    if (ev.dynamic === 'programmer_day') {
      const dt = new Date(year, 0, 256);
      return { year: dt.getFullYear(), month: dt.getMonth() + 1, day: dt.getDate() };
    }
    if (ev.dynamic === 'safer_internet') return D.getNthWeekday(year, 2, 2, 2);
    if (ev.dynamic === 'cirio_nazare') return D.getNthWeekday(year, 10, 0, 2);
    if (ev.dynamic === 'penha_es') return D.shiftDate(D.getEasterDate(year), 8);

    const m = Math.min(12, Math.max(1, Number(ev.month) || 1));
    const maxDay = new Date(year, m, 0).getDate(); // handles Feb 29 on non-leap years -> Feb 28
    const d = Math.min(maxDay, Math.max(1, Number(ev.day) || 1));
    return { year, month: m, day: d };
  };

  D.global = [
    { id: 'global_new_year', scope: 'global', month: 1, day: 1, durationDays: 1, effect: 'confetti', hat: 'crown', defaultNotify: true, searchQuery: { pt: 'ideias foto de perfil ano novo', en: 'new year profile picture ideas', es: 'ideas foto de perfil año nuevo' }, title: { pt: 'Ano Novo', en: "New Year's Day", es: 'Año Nuevo' } },
    { id: 'global_valentines', scope: 'global', month: 2, day: 14, durationDays: 1, effect: 'hearts', hat: 'heart', defaultNotify: false, searchQuery: { pt: 'ideias foto de perfil sao valentim corações', en: 'valentines day profile picture ideas', es: 'ideas foto de perfil san valentin' }, title: { pt: 'Dia de São Valentim', en: "Valentine's Day", es: 'San Valentín' } },
    { id: 'global_womens_day', scope: 'global', month: 3, day: 8, durationDays: 1, effect: 'petals', hat: 'none', defaultNotify: true, searchQuery: { pt: 'ideias foto de perfil dia internacional da mulher', en: 'international womens day profile picture', es: 'ideas foto perfil dia de la mujer' }, title: { pt: 'Dia Internacional da Mulher', en: "International Women's Day", es: 'Día Internacional de la Mujer' } },
    { id: 'global_water_day', scope: 'global', month: 3, day: 22, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'ideias foto tema agua natureza', en: 'world water day avatar aesthetic', es: 'foto de perfil dia mundial del agua' }, title: { pt: 'Dia Mundial da Água', en: 'World Water Day', es: 'Día Mundial del Agua' } },
    { id: 'global_easter', scope: 'global', dynamic: 'easter', durationDays: 1, effect: 'petals', hat: 'bunny', defaultNotify: true, searchQuery: { pt: 'ideias foto de perfil pascoa coelho', en: 'easter bunny profile picture ideas', es: 'ideas foto de perfil pascua' }, title: { pt: 'Páscoa', en: 'Easter', es: 'Pascua' } },
    { id: 'global_earth_day', scope: 'global', month: 4, day: 22, durationDays: 1, effect: 'petals', hat: 'none', defaultNotify: false, searchQuery: { pt: 'ideias foto de perfil dia da terra verde', en: 'earth day aesthetic profile picture', es: 'foto de perfil dia de la tierra' }, title: { pt: 'Dia da Terra', en: 'Earth Day', es: 'Día de la Tierra' } },
    { id: 'global_book_day', scope: 'global', month: 4, day: 23, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'foto de perfil estetica livros leitura', en: 'world book day avatar ideas', es: 'foto perfil dia del libro' }, title: { pt: 'Dia Mundial do Livro', en: 'World Book Day', es: 'Día Mundial del Libro' } },
    { id: 'global_labor_day', scope: 'global', month: 5, day: 1, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: true, searchQuery: { pt: 'foto de perfil dia do trabalhador', en: 'may day workers day ideas', es: 'dia del trabajador ideas foto' }, title: { pt: 'Dia do Trabalhador', en: 'International Workers’ Day', es: 'Día del Trabajador' } },
    { id: 'global_mothers_day', scope: 'global', dynamic: 'mothers_may2', durationDays: 1, effect: 'petals', hat: 'heart', defaultNotify: true, searchQuery: { pt: 'ideias foto dia das maes', en: 'mothers day profile picture ideas', es: 'ideas foto dia de la madre' }, title: { pt: 'Dia das Mães', en: "Mother's Day", es: 'Día de la Madre' } },
    { id: 'global_environment_day', scope: 'global', month: 6, day: 5, durationDays: 1, effect: 'petals', hat: 'none', defaultNotify: false, searchQuery: { pt: 'ideias foto natureza meio ambiente', en: 'world environment day profile ideas', es: 'ideas foto dia medio ambiente' }, title: { pt: 'Dia Mundial do Meio Ambiente', en: 'World Environment Day', es: 'Día Mundial del Medio Ambiente' } },
    { id: 'global_music_day', scope: 'global', month: 6, day: 21, durationDays: 1, effect: 'confetti', hat: 'none', defaultNotify: false, searchQuery: { pt: 'ideias foto de perfil fone musica', en: 'world music day avatar aesthetic', es: 'foto de perfil dia de la musica' }, title: { pt: 'Dia Mundial da Música', en: 'World Music Day', es: 'Día Mundial de la Música' } },
    { id: 'global_friendship_day', scope: 'global', month: 7, day: 30, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'ideias foto combinando amigos', en: 'matching pfp ideas friends', es: 'fotos compartidas amigos perfil' }, title: { pt: 'Dia Internacional da Amizade', en: 'International Friendship Day', es: 'Día Internacional de la Amistad' } },
    { id: 'global_photo_day', scope: 'global', month: 8, day: 19, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'ideias criativas foto de perfil estetica', en: 'world photography day avatar ideas', es: 'ideas creativas foto de perfil' }, title: { pt: 'Dia Mundial da Fotografia', en: 'World Photography Day', es: 'Día Mundial de la Fotografía' } },
    { id: 'global_peace_day', scope: 'global', month: 9, day: 21, durationDays: 1, effect: 'petals', hat: 'none', defaultNotify: false, searchQuery: { pt: 'foto de perfil paz minimalista', en: 'international day of peace avatar', es: 'foto perfil dia de la paz' }, title: { pt: 'Dia Internacional da Paz', en: 'International Day of Peace', es: 'Día Internacional de la Paz' } },
    { id: 'global_animals_day', scope: 'global', month: 10, day: 4, durationDays: 1, effect: 'hearts', hat: 'none', defaultNotify: false, searchQuery: { pt: 'foto de perfil pet fofo estetica', en: 'cute pet profile picture ideas', es: 'foto perfil mascota tierna' }, title: { pt: 'Dia Mundial dos Animais', en: 'World Animal Day', es: 'Día Mundial de los Animales' } },
    { id: 'global_mental_health', scope: 'global', month: 10, day: 10, durationDays: 1, effect: 'petals', hat: 'none', defaultNotify: false, searchQuery: { pt: 'foto perfil calma acolhedora estetica', en: 'calm aesthetic profile picture', es: 'foto perfil calma estetica' }, title: { pt: 'Dia Mundial da Saúde Mental', en: 'World Mental Health Day', es: 'Día Mundial de la Salud Mental' } },
    { id: 'global_halloween', scope: 'global', month: 10, day: 31, durationDays: 1, effect: 'bats', hat: 'witch', defaultNotify: true, searchQuery: { pt: 'ideias foto de perfil halloween chapeu bruxa', en: 'halloween aesthetic profile picture ideas', es: 'ideas foto de perfil halloween' }, title: { pt: 'Halloween', en: 'Halloween', es: 'Halloween' } },
    { id: 'global_kindness_day', scope: 'global', month: 11, day: 13, durationDays: 1, effect: 'hearts', hat: 'none', defaultNotify: false, searchQuery: { pt: 'foto perfil fofa minimalista gentileza', en: 'world kindness day cute avatar', es: 'foto perfil amabilidad tierna' }, title: { pt: 'Dia Mundial da Gentileza', en: 'World Kindness Day', es: 'Día Mundial de la Amabilidad' } },
    { id: 'global_christmas_eve', scope: 'global', month: 12, day: 24, durationDays: 1, effect: 'snow', hat: 'santa', defaultNotify: false, searchQuery: { pt: 'foto de perfil vespera de natal gorro', en: 'christmas eve profile picture hat', es: 'foto perfil nochebuena gorro' }, title: { pt: 'Véspera de Natal', en: 'Christmas Eve', es: 'Nochebuena' } },
    { id: 'global_christmas', scope: 'global', month: 12, day: 25, durationDays: 1, effect: 'snow', hat: 'santa', defaultNotify: true, searchQuery: { pt: 'ideias foto de perfil natal gorro papai noel', en: 'christmas santa hat profile picture ideas', es: 'ideas foto de perfil navidad gorro' }, title: { pt: 'Natal', en: 'Christmas', es: 'Navidad' } },
    { id: 'global_nye', scope: 'global', month: 12, day: 31, durationDays: 1, effect: 'confetti', hat: 'crown', defaultNotify: true, searchQuery: { pt: 'ideias foto de perfil reveillon virada', en: 'new years eve profile picture ideas', es: 'ideas foto de perfil fin de año' }, title: { pt: 'Véspera de Ano Novo', en: "New Year's Eve", es: 'Nochevieja' } }
  ];
})(window.FEST_DATA);
