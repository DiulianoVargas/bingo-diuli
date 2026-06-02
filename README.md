# bingo-diuli

Bot de Discord de **bingo** com as frases que a Diuli fala no dia a dia. Cada
pessoa tem a sua própria cartela 3x3; quando a Diuli solta uma das frases, cada
jogador marca a casa correspondente. O **primeiro** a completar a cartela inteira
ganha um parabéns público no canal.

## Regras do jogo

- Cada jogador tem uma cartela **3x3** (9 casas) com frases sorteadas e
  embaralhadas — cada cartela é única.
- A marcação é **manual**: clique nos botões numerados (1–9) da sua cartela.
- Vence quem **completar a cartela inteira** primeiro.
- O estado fica **em memória** — se o bot reiniciar, o jogo recomeça do zero.

## Comandos

| Comando   | Descrição                                                        |
| --------- | ---------------------------------------------------------------- |
| `/bingo`  | Mostra sua cartela com botões para marcar/desmarcar as casas.    |
| `/status` | Mostra quantas casas você marcou e quantas faltam.               |
| `/reset`  | (Somente admin) Reinicia todas as cartelas e começa um novo jogo. |

## Configuração

1. Crie uma aplicação/bot no [Discord Developer Portal](https://discord.com/developers/applications).
2. Em **Bot**, copie o token. Em **General Information**, copie o _Application ID_.
3. Convide o bot ao seu servidor com os escopos `bot` e `applications.commands`.
4. Copie `.env.example` para `.env` e preencha `DISCORD_TOKEN`, `CLIENT_ID` e
   `GUILD_ID` (clique direito no servidor → _Copiar ID do servidor_, com o modo
   desenvolvedor ativado).

## Como rodar

```bash
npm install
npm run deploy   # registra os slash commands no servidor (rode 1x)
npm start        # liga o bot
```

## Personalizando as frases

Edite a lista em [`src/phrases.js`](src/phrases.js). É preciso ter **no mínimo 9
frases**; se houver mais, cada jogador recebe 9 sorteadas aleatoriamente.
