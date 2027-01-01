<p align="center">
  <img src="./assets/logo.svg" width="96" height="96" alt="FestProfile Logo" />
</p>

<h1 align="center">FestProfile</h1>

<p align="center">
  PWA offline-first para lembrar e trocar suas fotos de perfil em datas festivas, feriados e aniversários.
</p>

---

## ✨ O que ele faz

- **Ciclo automático de 15 dias:** lembra 15 dias antes da data para entrar no clima e 15 dias depois para voltar à sua foto de perfil padrão (com ações na notificação: *"Já troquei"* e *"Ainda falta trocar algumas"*).
- **Onboarding guiado com botão Pular:** idioma (`PT`, `EN`, `ES` com bandeiras), país e estado (incluindo os 27 estados do Brasil e eventos como *São João*), aniversário (apenas dia/mês, sem ano), foto padrão comprimida, redes sociais (GitHub puxa avatar automaticamente!) e janela de notificações.
- **Clima adaptativo leve:** a logo e a tela ganham gorro de Natal, orelhas de Páscoa, balões de São João, neve, confete, pétalas e corações nas datas ativas — além do botão **Sorte**.
- **Extras em menus retráteis (`<details>`):** datas internacionais/curiosas, religiosas, aniversários de marcas/tech e celebridades/criadores (ordenados priorizando o país do usuário).
- **100% local e privado:** fotos comprimidas (`192×192` padrão ou `512×512`) salvas no `localStorage`, com exportação/importação de backup em `.json` e exportação apenas de fotos.
- **Tema Argila (Clay/Terracotta):** claro e escuro confortáveis (sem preto absoluto/puro).
- **Integração central do ecossistema `@luis0s1`:** consome `style.css` e `script.js` diretamente do repositório oficial [`Luis0s1/Luis0s1`](https://github.com/Luis0s1/Luis0s1) usando apenas `<button type="button" data-eco-open>`.

## 📂 Estrutura de arquivos

```text
festprofile/
├── index.html
├── manifest.json
├── sw.js
├── README.md
├── DATAS-E-ARQUITETURA.md
├── assets/
│   └── logo.svg
├── css/
│   └── style.css
└── js/
    ├── app.js
    ├── i18n.js
    ├── effects.js
    ├── notifications.js
    └── data/
        ├── global.js
        ├── countries.js
        ├── states.js
        └── extras.js
```

## 🚀 Como rodar localmente

Por usar Service Worker (`sw.js`), sirva a pasta via HTTP local (em vez de abrir `file://` direto):

```bash
python3 -m http.server 8080
```

Depois acesse `http://localhost:8080`.

## 🔗 Ecossistema (@luis0s1)

Este projeto **não** duplica `ecosystem.json`, `script.js`, `style.css` nem logos de outros projetos localmente. A tela de **Projetos** é carregada diretamente do repositório central:

- Repo: `https://github.com/Luis0s1/Luis0s1`
- CSS central: `https://raw.githubusercontent.com/Luis0s1/Luis0s1/main/style.css`
- JS central: `https://raw.githubusercontent.com/Luis0s1/Luis0s1/main/script.js`
- Gatilho: `<button type="button" data-eco-open>`

> **Nota técnica sobre MIME type:** em navegadores que aplicam `X-Content-Type-Options: nosniff`, URLs `raw.githubusercontent.com` às vezes respondem como `text/plain`. Caso o script/CSS central não aplique em produção no GitHub Pages, basta apontar esses dois links para a URL do GitHub Pages do repositório central (`https://luis0s1.github.io/Luis0s1/...`).

## 📄 Licença / Fork

Livre para estudar, adaptar e fazer fork. Consulte `DATAS-E-ARQUITETURA.md` para adicionar novas datas e regiões.
