// Bot de bingo da Diuli.
//
// Comandos:
//   /bingo  -> mostra sua cartela 3x3 com botoes para marcar as casas
//   /status -> mostra quantas casas voce marcou e quantas faltam
//   /reset  -> (admin) reinicia todas as cartelas e o vencedor da rodada

import "dotenv/config";
import {
  Client,
  GatewayIntentBits,
  Events,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
  MessageFlags,
} from "discord.js";

import {
  CARD_SIZE,
  hasEnoughPhrases,
  getOrCreateCard,
  toggleCell,
  isComplete,
  getStatus,
  registerWin,
  resetAll,
} from "./game.js";

if (!hasEnoughPhrases()) {
  console.error(
    `Erro: e preciso ter no minimo ${CARD_SIZE} frases em src/phrases.js.`,
  );
  process.exit(1);
}

if (!process.env.DISCORD_TOKEN) {
  console.error("Erro: defina DISCORD_TOKEN no arquivo .env (veja .env.example).");
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

// Monta o embed da cartela + as linhas de botoes para um jogador.
// Reutilizado pelo comando /bingo e pelo update apos clicar num botao.
function buildCardMessage(userId) {
  const player = getOrCreateCard(userId);

  const lines = [];
  for (let row = 0; row < 3; row++) {
    const cells = [];
    for (let col = 0; col < 3; col++) {
      const i = row * 3 + col;
      const box = player.marked[i] ? "✅" : "⬜";
      cells.push(`${box} **${i + 1}.** ${player.card[i]}`);
    }
    lines.push(cells.join("\n"));
  }

  const marked = player.marked.filter(Boolean).length;
  const embed = new EmbedBuilder()
    .setTitle("🎱 Bingo do Diuli")
    .setDescription(lines.join("\n\n"))
    .setFooter({ text: `Marcadas: ${marked}/${CARD_SIZE}` })
    .setColor(marked === CARD_SIZE ? 0x2ecc71 : 0x5865f2);

  const rows = [];
  for (let row = 0; row < 3; row++) {
    const actionRow = new ActionRowBuilder();
    for (let col = 0; col < 3; col++) {
      const i = row * 3 + col;
      actionRow.addComponents(
        new ButtonBuilder()
          .setCustomId(`toggle:${i}`)
          .setLabel(String(i + 1))
          .setStyle(player.marked[i] ? ButtonStyle.Success : ButtonStyle.Secondary),
      );
    }
    rows.push(actionRow);
  }

  return { embeds: [embed], components: rows };
}

client.once(Events.ClientReady, (c) => {
  console.log(`Bot online como ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      const userId = interaction.user.id;

      if (interaction.commandName === "bingo") {
        const message = buildCardMessage(userId);
        await interaction.reply({ ...message, flags: MessageFlags.Ephemeral });
        return;
      }

      if (interaction.commandName === "status") {
        const { marked, remaining, total } = getStatus(userId);
        await interaction.reply({
          content: `Voce marcou **${marked}** de **${total}** — faltam **${remaining}**.`,
          flags: MessageFlags.Ephemeral,
        });
        return;
      }

      if (interaction.commandName === "reset") {
        if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
          await interaction.reply({
            content: "❌ Apenas administradores podem reiniciar o bingo.",
            flags: MessageFlags.Ephemeral,
          });
          return;
        }
        resetAll();
        await interaction.reply({
          content:
            "🔄 **Novo jogo!** Todas as cartelas foram reiniciadas. Use `/bingo` para pegar uma nova.",
        });
        return;
      }
    }

    if (interaction.isButton() && interaction.customId.startsWith("toggle:")) {
      const userId = interaction.user.id;
      const index = Number.parseInt(interaction.customId.split(":")[1], 10);

      toggleCell(userId, index);
      await interaction.update(buildCardMessage(userId));

      if (isComplete(userId)) {
        if (registerWin(userId)) {
          await interaction.followUp({
            content: `🎉 Parabens <@${userId}>! Foi o **primeiro** a completar o Bingo da Diuli! 🏆`,
          });
        } else {
          await interaction.followUp({
            content: "✅ Voce completou a cartela! (mas alguem ja tinha chegado primeiro)",
            flags: MessageFlags.Ephemeral,
          });
        }
      }
      return;
    }
  } catch (err) {
    console.error("Erro ao tratar interacao:", err);
  }
});

client.login(process.env.DISCORD_TOKEN);
