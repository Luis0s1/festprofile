# Datas e Arquitetura — FestProfile

## 1. Arquivos modulares de datas (`js/data/`)

As datas são mantidas separadas da lógica de interface para facilitar PRs, revisões e novas regiões:

| Arquivo | Escopo | Exemplos |
| --- | --- | --- |
| `js/data/global.js` | Datas mundiais + resolvedores dinâmicos (`easter`, `nthWeekday`, `shiftDate`) | Ano Novo, Páscoa, Dia das Mães, Halloween, Natal |
| `js/data/countries.js` | Metadados de 30 países + feriados nacionais | Carnaval, 7 de Setembro, July 4, Día de Muertos, 25 de Abril |
| `js/data/states.js` | Regiões/estados (todos os 27 estados do BR + US, PT, ES, MX) | São João (BA, PE, PB, CE, AL, SE, MA, PI, RN), 2 de Julho, Parintins |
| `js/data/extras.js` | Categorias opcionais em dropdown (`<details>`) | Internacionais, Religiosas, Marcas/Tech e Celebridades |

## 2. Formato padrão de um evento

```js
{
  id: 'st_saojoao_br_ba',
  scope: 'state',
  state: 'BR-BA',
  month: 6,
  day: 24,
  durationDays: 1,
  effect: 'lanterns',
  hat: 'straw',
  defaultNotify: true,
  searchQuery: { pt: '...', en: '...', es: '...' },
  title: { pt: 'São João (Bahia)', en: "St. John's Festival", es: 'San Juan' }
}
```

Efeitos válidos: `none`, `snow`, `confetti`, `hearts`, `sparkles`, `petals`, `lanterns`, `bats`.
Acessórios válidos na logo: `none`, `santa`, `party`, `bunny`, `crown`, `straw`, `witch`, `heart`, `carnival`.

## 3. Ciclo de notificação de 15 dias

A avaliação roda em `js/notifications.js`:

1. **`pre` (15 a 1 dia antes):** alerta repetido dentro da janela configurada (`windowStart`–`windowEnd`) e frequência (`daily`, `twice`, `every4h`) até o usuário marcar **"Já troquei"**.
2. **`today` (durante o evento):** banner em destaque e efeito adaptativo na tela e na logo, mesmo que a notificação esteja desativada.
3. **`post` (1 a 15 dias após o término):** pergunta se o usuário deseja voltar à foto padrão com os botões **"Já troquei"** e **"Ainda falta trocar algumas"**.

## 4. Integração com o ecossistema `@luis0s1`

Seguindo a regra oficial de integração central:

- Nenhuma cópia local de `ecosystem.json`, `style.css`, `script.js` ou logos de outros projetos existe dentro de `assets/`.
- Apenas `assets/logo.svg` (logo própria do FestProfile) fica na pasta `assets/`.
- `index.html` carrega o CSS e o JS diretamente do repositório central `Luis0s1/Luis0s1`.
- O modal de projetos é disparado exclusivamente por `<button type="button" data-eco-open>`, sem modal manual nem botão `×` escrito à mão.
