window.FEST_DATA = window.FEST_DATA || {};

(function (D) {
  'use strict';

  D.statesMeta = {
    BR: [
      { code: 'BR-AC', name: 'Acre' },
      { code: 'BR-AL', name: 'Alagoas' },
      { code: 'BR-AP', name: 'Amapá' },
      { code: 'BR-AM', name: 'Amazonas' },
      { code: 'BR-BA', name: 'Bahia' },
      { code: 'BR-CE', name: 'Ceará' },
      { code: 'BR-DF', name: 'Distrito Federal' },
      { code: 'BR-ES', name: 'Espírito Santo' },
      { code: 'BR-GO', name: 'Goiás' },
      { code: 'BR-MA', name: 'Maranhão' },
      { code: 'BR-MT', name: 'Mato Grosso' },
      { code: 'BR-MS', name: 'Mato Grosso do Sul' },
      { code: 'BR-MG', name: 'Minas Gerais' },
      { code: 'BR-PA', name: 'Pará' },
      { code: 'BR-PB', name: 'Paraíba' },
      { code: 'BR-PR', name: 'Paraná' },
      { code: 'BR-PE', name: 'Pernambuco' },
      { code: 'BR-PI', name: 'Piauí' },
      { code: 'BR-RJ', name: 'Rio de Janeiro' },
      { code: 'BR-RN', name: 'Rio Grande do Norte' },
      { code: 'BR-RS', name: 'Rio Grande do Sul' },
      { code: 'BR-RO', name: 'Rondônia' },
      { code: 'BR-RR', name: 'Roraima' },
      { code: 'BR-SC', name: 'Santa Catarina' },
      { code: 'BR-SP', name: 'São Paulo' },
      { code: 'BR-SE', name: 'Sergipe' },
      { code: 'BR-TO', name: 'Tocantins' }
    ],
    US: [
      { code: 'US-CA', name: 'California' },
      { code: 'US-NY', name: 'New York' },
      { code: 'US-TX', name: 'Texas' },
      { code: 'US-FL', name: 'Florida' },
      { code: 'US-IL', name: 'Illinois' }
    ],
    PT: [
      { code: 'PT-LIS', name: 'Lisboa' },
      { code: 'PT-POR', name: 'Porto' }
    ],
    ES: [
      { code: 'ES-CAT', name: 'Catalunya' },
      { code: 'ES-VAL', name: 'Comunitat Valenciana' },
      { code: 'ES-AND', name: 'Andalucía' },
      { code: 'ES-MAD', name: 'Madrid' }
    ],
    MX: [
      { code: 'MX-CDMX', name: 'Ciudad de México' },
      { code: 'MX-JAL', name: 'Jalisco' },
      { code: 'MX-OAX', name: 'Oaxaca' }
    ]
  };

  function makeSaoJoao(regionCode, labelSuffix) {
    return {
      id: 'st_saojoao_' + regionCode.toLowerCase().replace('-', '_'),
      scope: 'state',
      state: regionCode,
      month: 6,
      day: 24,
      durationDays: 1,
      effect: 'lanterns',
      hat: 'straw',
      defaultNotify: true,
      searchQuery: { pt: 'ideias foto de perfil sao joao festa junina chapeu palha', en: 'sao joao brazil festival pfp', es: 'sao joao fiesta junina foto' },
      title: { pt: 'São João' + (labelSuffix ? ' (' + labelSuffix + ')' : ''), en: "St. John's Festival (São João)", es: 'San Juan (São João)' }
    };
  }

  D.states = {
    'BR-BA': [
      makeSaoJoao('BR-BA', 'Bahia'),
      { id: 'st_ba_2julho', scope: 'state', state: 'BR-BA', month: 7, day: 2, durationDays: 1, effect: 'confetti', hat: 'crown', defaultNotify: true, searchQuery: { pt: '2 de julho independencia da bahia foto', en: 'bahia independence day', es: 'independencia de bahia' }, title: { pt: 'Independência da Bahia (2 de Julho)', en: 'Bahia Independence Day', es: 'Independencia de Bahía' } }
    ],
    'BR-PE': [
      { id: 'st_pe_rev', scope: 'state', state: 'BR-PE', month: 3, day: 6, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'data magna pernambuco 6 de marco', en: 'pernambuco magna day', es: 'dia pernambuco' }, title: { pt: 'Data Magna de Pernambuco', en: 'Pernambuco Magna Day', es: 'Día Magno de Pernambuco' } },
      makeSaoJoao('BR-PE', 'Pernambuco')
    ],
    'BR-PB': [
      makeSaoJoao('BR-PB', 'Paraíba'),
      { id: 'st_pb_fund', scope: 'state', state: 'BR-PB', month: 8, day: 5, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'aniversario paraiba 5 de agosto', en: 'paraiba founding day', es: 'dia paraiba' }, title: { pt: 'Fundação da Paraíba', en: 'Paraíba Founding Day', es: 'Fundación de Paraíba' } }
    ],
    'BR-RN': [
      makeSaoJoao('BR-RN', 'RN'),
      { id: 'st_rn_martires', scope: 'state', state: 'BR-RN', month: 10, day: 3, durationDays: 1, effect: 'none', hat: 'none', defaultNotify: false, searchQuery: { pt: 'rio grande do norte 3 de outubro', en: 'rio grande do norte day', es: 'rio grande do norte' }, title: { pt: 'Mártires de Cunhaú e Uruaçu', en: 'RN Martyrs Day', es: 'Mártires de RN' } }
    ],
    'BR-CE': [
      { id: 'st_ce_saojose', scope: 'state', state: 'BR-CE', month: 3, day: 19, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'dia de sao jose ceara', en: 'st joseph day ceara', es: 'san jose ceara' }, title: { pt: 'Dia de São José (CE)', en: "St. Joseph's Day (CE)", es: 'San José (CE)' } },
      { id: 'st_ce_magna', scope: 'state', state: 'BR-CE', month: 3, day: 25, durationDays: 1, effect: 'confetti', hat: 'none', defaultNotify: true, searchQuery: { pt: 'data magna ceara 25 de marco', en: 'ceara magna day', es: 'dia magno ceara' }, title: { pt: 'Data Magna do Ceará', en: 'Ceará Magna Day', es: 'Día Magno de Ceará' } },
      makeSaoJoao('BR-CE', 'Ceará')
    ],
    'BR-AL': [
      makeSaoJoao('BR-AL', 'Alagoas'),
      { id: 'st_al_emanc', scope: 'state', state: 'BR-AL', month: 9, day: 16, durationDays: 1, effect: 'confetti', hat: 'none', defaultNotify: false, searchQuery: { pt: 'emancipacao de alagoas', en: 'alagoas emancipation day', es: 'emancipacion alagoas' }, title: { pt: 'Emancipação de Alagoas', en: 'Alagoas Emancipation', es: 'Emancipación de Alagoas' } }
    ],
    'BR-SE': [
      makeSaoJoao('BR-SE', 'Sergipe'),
      { id: 'st_se_emanc', scope: 'state', state: 'BR-SE', month: 7, day: 8, durationDays: 1, effect: 'confetti', hat: 'none', defaultNotify: false, searchQuery: { pt: 'emancipacao politica sergipe', en: 'sergipe emancipation day', es: 'emancipacion sergipe' }, title: { pt: 'Emancipação de Sergipe', en: 'Sergipe Emancipation', es: 'Emancipación de Sergipe' } }
    ],
    'BR-MA': [
      makeSaoJoao('BR-MA', 'Bumba-meu-boi'),
      { id: 'st_ma_adesao', scope: 'state', state: 'BR-MA', month: 7, day: 28, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'adesao do maranhao 28 de julho', en: 'maranhao day', es: 'dia maranhao' }, title: { pt: 'Adesão do Maranhão', en: 'Maranhão Day', es: 'Adhesión de Maranhão' } }
    ],
    'BR-PI': [
      makeSaoJoao('BR-PI', 'Piauí'),
      { id: 'st_pi_dia', scope: 'state', state: 'BR-PI', month: 10, day: 19, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'dia do piaui 19 de outubro', en: 'piaui day', es: 'dia de piaui' }, title: { pt: 'Dia do Piauí', en: 'Piauí Day', es: 'Día de Piauí' } }
    ],
    'BR-RS': [
      { id: 'st_rs_farroupilha', scope: 'state', state: 'BR-RS', month: 9, day: 20, durationDays: 1, effect: 'confetti', hat: 'straw', defaultNotify: true, searchQuery: { pt: 'semana farroupilha foto gaucho', en: 'farroupilha day rio grande do sul', es: 'revolucion farroupilha' }, title: { pt: 'Revolução Farroupilha (Dia do Gaúcho)', en: 'Farroupilha Revolution', es: 'Revolución Farroupilha' } }
    ],
    'BR-SP': [
      { id: 'st_sp_aniv', scope: 'state', state: 'BR-SP', month: 1, day: 25, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'aniversario sao paulo foto', en: 'sao paulo anniversary', es: 'aniversario sao paulo' }, title: { pt: 'Aniversário de São Paulo', en: 'São Paulo Anniversary', es: 'Aniversario de São Paulo' } },
      { id: 'st_sp_rev', scope: 'state', state: 'BR-SP', month: 7, day: 9, durationDays: 1, effect: 'confetti', hat: 'none', defaultNotify: true, searchQuery: { pt: '9 de julho revolucao constitucionalista sp', en: 'sp constitutionalist revolution', es: 'revolucion 9 de julio sp' }, title: { pt: 'Revolução Constitucionalista (SP)', en: 'Constitutionalist Revolution (SP)', es: 'Revolución Constitucionalista (SP)' } }
    ],
    'BR-RJ': [
      { id: 'st_rj_saojorge', scope: 'state', state: 'BR-RJ', month: 4, day: 23, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: true, searchQuery: { pt: 'dia de sao jorge rio de janeiro', en: 'st george day rio', es: 'san jorge rio' }, title: { pt: 'Dia de São Jorge (RJ)', en: "St. George's Day (RJ)", es: 'San Jorge (RJ)' } }
    ],
    'BR-MG': [
      { id: 'st_mg_dia', scope: 'state', state: 'BR-MG', month: 7, day: 16, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'dia de minas gerais foto', en: 'minas gerais day', es: 'dia de minas' }, title: { pt: 'Dia de Minas Gerais', en: 'Minas Gerais Day', es: 'Día de Minas Gerais' } }
    ],
    'BR-PR': [
      { id: 'st_pr_emanc', scope: 'state', state: 'BR-PR', month: 12, day: 19, durationDays: 1, effect: 'confetti', hat: 'none', defaultNotify: true, searchQuery: { pt: 'emancipacao politica do parana 19 dezembro', en: 'parana emancipation day', es: 'emancipacion parana' }, title: { pt: 'Emancipação Política do Paraná', en: 'Paraná Emancipation Day', es: 'Emancipación de Paraná' } },
      { id: 'st_pr_junina', scope: 'state', state: 'BR-PR', month: 6, day: 24, durationDays: 1, effect: 'lanterns', hat: 'straw', defaultNotify: false, searchQuery: { pt: 'festa junina foto perfil chapeu palha', en: 'june festival brazil pfp', es: 'fiesta junina foto perfil' }, title: { pt: 'São João / Festas Juninas', en: 'June Festival (São João)', es: 'Fiestas Juninas' } }
    ],
    'BR-SC': [{ id: 'st_sc_magna', scope: 'state', state: 'BR-SC', month: 8, day: 11, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'data magna santa catarina', en: 'santa catarina day', es: 'dia santa catarina' }, title: { pt: 'Data Magna de Santa Catarina', en: 'Santa Catarina Magna Day', es: 'Día Magno de SC' } }],
    'BR-ES': [{ id: 'st_es_penha', scope: 'state', state: 'BR-ES', dynamic: 'penha_es', durationDays: 1, effect: 'petals', hat: 'none', defaultNotify: true, searchQuery: { pt: 'nossa senhora da penha es', en: 'penha festival es', es: 'virgen de la penha es' }, title: { pt: 'Dia de N. Sra. da Penha (ES)', en: 'Our Lady of Penha (ES)', es: 'N. Sra. de la Penha (ES)' } }],
    'BR-AM': [
      { id: 'st_am_parintins', scope: 'state', state: 'BR-AM', month: 6, day: 28, durationDays: 3, effect: 'confetti', hat: 'carnival', defaultNotify: true, searchQuery: { pt: 'festival de parintins garantido caprichoso foto', en: 'parintins festival amazonas', es: 'festival parintins' }, title: { pt: 'Festival de Parintins', en: 'Parintins Festival', es: 'Festival de Parintins' } },
      { id: 'st_am_elev', scope: 'state', state: 'BR-AM', month: 9, day: 5, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'elevacao do amazonas 5 de setembro', en: 'amazonas day', es: 'dia de amazonas' }, title: { pt: 'Elevação do Amazonas', en: 'Amazonas Elevation Day', es: 'Elevación de Amazonas' } }
    ],
    'BR-PA': [
      { id: 'st_pa_adesao', scope: 'state', state: 'BR-PA', month: 8, day: 15, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'adesao do para 15 de agosto', en: 'para day', es: 'dia de para' }, title: { pt: 'Adesão do Pará', en: 'Pará Day', es: 'Adhesión de Pará' } },
      { id: 'st_pa_cirio', scope: 'state', state: 'BR-PA', dynamic: 'cirio_nazare', durationDays: 1, effect: 'lanterns', hat: 'none', defaultNotify: true, searchQuery: { pt: 'cirio de nazare belem para', en: 'cirio de nazare festival', es: 'cirio de nazare' }, title: { pt: 'Círio de Nazaré', en: 'Círio de Nazaré', es: 'Círio de Nazaré' } }
    ],
    'BR-DF': [{ id: 'st_df_bsb', scope: 'state', state: 'BR-DF', month: 4, day: 21, durationDays: 1, effect: 'confetti', hat: 'none', defaultNotify: true, searchQuery: { pt: 'aniversario brasilia 21 de abril', en: 'brasilia anniversary', es: 'aniversario brasilia' }, title: { pt: 'Aniversário de Brasília', en: 'Brasília Anniversary', es: 'Aniversario de Brasilia' } }],
    'BR-AC': [{ id: 'st_ac_amazonia', scope: 'state', state: 'BR-AC', month: 9, day: 5, durationDays: 1, effect: 'petals', hat: 'none', defaultNotify: false, searchQuery: { pt: 'dia da amazonia acre', en: 'amazon day', es: 'dia amazonia' }, title: { pt: 'Dia da Amazônia (AC)', en: 'Amazon Day (AC)', es: 'Día de la Amazonía (AC)' } }],
    'BR-AP': [{ id: 'st_ap_criacao', scope: 'state', state: 'BR-AP', month: 9, day: 13, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'criacao territorio amapa', en: 'amapa day', es: 'dia amapa' }, title: { pt: 'Criação do Território do Amapá', en: 'Amapá Day', es: 'Día de Amapá' } }],
    'BR-GO': [{ id: 'st_go_aniv', scope: 'state', state: 'BR-GO', month: 10, day: 24, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'aniversario goiania', en: 'goiania anniversary', es: 'aniversario goiania' }, title: { pt: 'Aniversário de Goiânia', en: 'Goiânia Anniversary', es: 'Aniversario de Goiânia' } }],
    'BR-MT': [{ id: 'st_mt_estado', scope: 'state', state: 'BR-MT', month: 11, day: 20, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'mato grosso foto', en: 'mato grosso', es: 'mato grosso' }, title: { pt: 'Dia da Consciência Negra (MT)', en: 'Black Awareness Day (MT)', es: 'Conciencia Negra (MT)' } }],
    'BR-MS': [{ id: 'st_ms_criacao', scope: 'state', state: 'BR-MS', month: 10, day: 11, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'criacao mato grosso do sul', en: 'mato grosso do sul day', es: 'dia ms' }, title: { pt: 'Criação do Mato Grosso do Sul', en: 'MS Creation Day', es: 'Creación de MS' } }],
    'BR-RO': [{ id: 'st_ro_inst', scope: 'state', state: 'BR-RO', month: 1, day: 4, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'instalacao rondonia', en: 'rondonia day', es: 'dia rondonia' }, title: { pt: 'Instalação de Rondônia', en: 'Rondônia Day', es: 'Día de Rondônia' } }],
    'BR-RR': [{ id: 'st_rr_criacao', scope: 'state', state: 'BR-RR', month: 10, day: 5, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'aniversario roraima', en: 'roraima day', es: 'dia roraima' }, title: { pt: 'Criação de Roraima', en: 'Roraima Day', es: 'Día de Roraima' } }],
    'BR-TO': [{ id: 'st_to_criacao', scope: 'state', state: 'BR-TO', month: 10, day: 5, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'criacao tocantins', en: 'tocantins day', es: 'dia tocantins' }, title: { pt: 'Criação do Tocantins', en: 'Tocantins Day', es: 'Día de Tocantins' } }],
    'PT-LIS': [{ id: 'st_pt_lis', scope: 'state', state: 'PT-LIS', month: 6, day: 13, durationDays: 1, effect: 'lanterns', hat: 'straw', defaultNotify: true, searchQuery: { pt: 'santo antonio lisboa', en: 'st anthony lisbon', es: 'san antonio lisboa' }, title: { pt: 'Santo António (Lisboa)', en: "St. Anthony's Day (Lisbon)", es: 'San Antonio (Lisboa)' } }],
    'PT-POR': [makeSaoJoao('PT-POR', 'Porto')],
    'US-TX': [{ id: 'st_us_tx', scope: 'state', state: 'US-TX', month: 3, day: 2, durationDays: 1, effect: 'confetti', hat: 'straw', defaultNotify: false, searchQuery: { pt: 'texas independence day', en: 'texas independence day pfp', es: 'independencia texas' }, title: { pt: 'Independência do Texas', en: 'Texas Independence Day', es: 'Independencia de Texas' } }],
    'US-CA': [{ id: 'st_us_ca', scope: 'state', state: 'US-CA', month: 3, day: 31, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'cesar chavez day', en: 'cesar chavez day california', es: 'dia cesar chavez' }, title: { pt: 'Dia de César Chávez (CA)', en: 'César Chávez Day (CA)', es: 'Día de César Chávez' } }],
    'US-NY': [{ id: 'st_us_ny', scope: 'state', state: 'US-NY', month: 12, day: 31, durationDays: 1, effect: 'confetti', hat: 'crown', defaultNotify: false, searchQuery: { pt: 'times square new year', en: 'nyc new year ball drop pfp', es: 'año nuevo nueva york' }, title: { pt: 'Virada em Times Square (NY)', en: 'Times Square Ball Drop (NY)', es: 'Fin de Año en Times Square' } }],
    'ES-CAT': [{ id: 'st_es_cat', scope: 'state', state: 'ES-CAT', month: 9, day: 11, durationDays: 1, effect: 'confetti', hat: 'none', defaultNotify: false, searchQuery: { pt: 'la diada catalunya', en: 'national day of catalonia', es: 'la diada cataluña' }, title: { pt: 'La Diada (Catalunha)', en: 'La Diada (Catalonia)', es: 'La Diada' } }],
    'ES-VAL': [{ id: 'st_es_val', scope: 'state', state: 'ES-VAL', month: 3, day: 19, durationDays: 1, effect: 'lanterns', hat: 'none', defaultNotify: true, searchQuery: { pt: 'fallas valencia', en: 'fallas valencia festival', es: 'fallas de valencia foto' }, title: { pt: 'Las Fallas (Valência)', en: 'Las Fallas (Valencia)', es: 'Las Fallas' } }],
    'ES-AND': [{ id: 'st_es_and', scope: 'state', state: 'ES-AND', month: 2, day: 28, durationDays: 1, effect: 'sparkles', hat: 'none', defaultNotify: false, searchQuery: { pt: 'dia andalucia', en: 'andalusia day', es: 'dia de andalucia' }, title: { pt: 'Dia da Andaluzia', en: 'Andalusia Day', es: 'Día de Andalucía' } }],
    'MX-OAX': [{ id: 'st_mx_oax', scope: 'state', state: 'MX-OAX', month: 7, day: 20, durationDays: 1, effect: 'confetti', hat: 'carnival', defaultNotify: false, searchQuery: { pt: 'guelaguetza oaxaca', en: 'guelaguetza festival oaxaca', es: 'guelaguetza oaxaca foto' }, title: { pt: 'Guelaguetza (Oaxaca)', en: 'Guelaguetza (Oaxaca)', es: 'Guelaguetza' } }]
  };
})(window.FEST_DATA);
