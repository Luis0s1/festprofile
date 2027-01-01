<div align="center">

<img src="assets/logo.svg" width="84" height="84" alt="FestProfile Logo" />

# FestProfile

**PWA offline-first para agendar, personalizar e lembrar de trocar suas fotos de perfil em datas festivas, feriados e aniversários.**

<sub>Lembretes automáticos 15 dias antes e 15 dias depois · Efeitos sazonais adaptativos · Suporte a PT / EN / ES · Privacidade 100% local</sub>

<br />

[![Status](https://img.shields.io/badge/status-em_desenvolvimento-C06C54?style=flat-square)](https://github.com/Luis0s1)
[![Idiomas](https://img.shields.io/badge/idiomas-PT_%7C_EN_%7C_ES-8B4A38?style=flat-square)](#)
[![PWA](https://img.shields.io/badge/PWA-Offline_First-2B211E?style=flat-square)](#)
[![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-5C4A42?style=flat-square)](#)

</div>

---

## Sobre o Projeto

O **FestProfile** é um Progressive Web App (PWA) instalável no celular criado para ajudar você a manter suas redes sociais atualizadas com cada época do ano — sem depender de servidores externos.

O app vincula suas fotos a datas específicas (globais, nacionais, estaduais, extras e aniversários), envia lembretes inteligentes e adapta sua própria interface conforme a data do calendário (ex.: neve e adereços no Natal, confetes no Carnaval e no seu aniversário).

---

## Principais Recursos

* **Ciclo Inteligente de 15 Dias:**
  * **15 dias antes:** avisa para trocar a foto de perfil pela imagem temática da data. Enquanto você não abrir o app e confirmar, ele continua lembrando.
  * **No dia do evento:** destaca a data na tela inicial com efeitos visuais adaptativos e botão de busca rápida por ideias no Google.
  * **15 dias depois:** lembra você de voltar para a sua **foto padrão**, com ações rápidas na notificação (*"Já troquei"* / *"Ainda falta trocar algumas"*).
* **Visual Adaptativo Sazonal:** A interface, o ícone e os efeitos (neve, confete, brilho, adereços temáticos) mudam automaticamente conforme a época do ano.
* **Identidade em Argila (Sem `#09090B`):** Paleta quente e acolhedora inspirada em argila e terracota (`#F5EFEA` / `#2B211E` / `#C06C54`), com adaptação automática para modo claro e escuro.
* **Internacionalização (PT / EN / ES):** Detecta o idioma do dispositivo automaticamente.
* **Arquitetura Modular de Datas:** Separadas em `global.js`, `countries.js`, `states.js` e `extras.js` (datas curiosas, religiões e aniversários).
* **Privacidade Local (`localStorage`):** Todas as fotos, redes sociais e configurações ficam salvas apenas no navegador do seu dispositivo, com opção de **Exportar / Importar backup (`.json`)**.
* **Integração com o Ecossistema `@luis0s1`:** Botão **"Projetos"** que carrega o pop-up oficial do repositório `Luis0s1/Luis0s1` em segundo plano, puxando automaticamente a cor da página.

---

## Paleta de Cores (Argila & Terracota)

| Função | Cor (Hex) | Uso |
| :--- | :--- | :--- |
| **Fundo Claro (60%)** | `#F5EFEA` | Areia / Argila clara |
| **Superfície Clara (30%)** | `#E9DDD4` | Cards, bordas e contêineres |
| **Fundo Escuro (60%)** | `#2B211E` | Argila escura / Cacau quente |
| **Destaque (10%)** | `#C06C54` | Botões principais, CTAs e estados ativos |
| **Texto Principal** | `#2B211E` / `#F5EFEA` | Alto contraste adaptativo |

---

## Estrutura de Arquivos

```text
festprofile/
├── index.html                  # Tela inicial, onboarding e dashboard
├── manifest.json               # Configuração PWA para instalação
├── sw.js                       # Service Worker (notificações e offline)
├── README.md                   # Documentação principal
├── DATAS-E-ARQUITETURA.md      # Regras técnicas das datas e módulos
├── assets/
│   └── logo.svg                # Logo vetorial oficial (adaptativa)
├── css/
│   └── style.css               # Estilos em argila e animações sazonais
└── js/
    ├── app.js                  # Onboarding, redes sociais e localStorage
    ├── i18n.js                 # Traduções (PT, EN, ES)
    ├── notifications.js        # Lembretes (-15 / +15 dias)
    ├── effects.js              # Efeitos adaptativos (neve, confete, etc.)
    └── data/
        ├── global.js           # Datas globais (Natal, Páscoa, Ano Novo...)
        ├── countries.js        # Feriados por país
        ├── states.js           # Datas regionais / estaduais
        └── extras.js           # Datas extras, religiões e aniversários
```

---

## Como Funciona a Integração com o Botão "Projetos"

O pop-up do ecossistema (`github.com/Luis0s1/Luis0s1`) é carregado **em segundo plano** e herda automaticamente as variáveis de cor da página (`--eco-bg`, `--eco-text`, `--eco-primary`).

```html
<!-- No <head> -->
<link rel="stylesheet" href="https://luis0s1.github.io/Luis0s1/assets/style.css">

<!-- No rodapé -->
<button type="button" id="eco-trigger" data-eco-label="Projetos">Projetos</button>

<!-- Antes de fechar o </body> -->
<script src="https://luis0s1.github.io/Luis0s1/assets/script.js" defer></script>
```

Ao clicar em **Projetos**, o `index` do ecossistema abre por cima da tela já com o botão de fechar e as cores adaptadas à paleta de argila do **FestProfile**.

---

## Licença

Distribuído sob a licença **MIT**. Feito por **[@luis0s1](https://github.com/Luis0s1)**.
