// Registra os slash commands no servidor (guild) informado em GUILD_ID.
// Rode uma vez (e novamente sempre que mudar a definicao dos comandos):
//   npm run deploy

import "dotenv/config";
import {
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits,
} from "discord.js";

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
  console.error(
    "Erro: defina DISCORD_TOKEN, CLIENT_ID e GUILD_ID no .env (veja .env.example).",
  );
  process.exit(1);
}

const commands = [
  new SlashCommandBuilder()
    .setName("bingo")
    .setDescription("Mostra sua cartela de bingo para marcar as frases da Diuli."),
  new SlashCommandBuilder()
    .setName("status")
    .setDescription("Mostra quantas casas voce ja marcou e quantas faltam."),
  new SlashCommandBuilder()
    .setName("reset")
    .setDescription("(Admin) Reinicia todas as cartelas e comeca um novo jogo.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
].map((c) => c.toJSON());

const rest = new REST({ version: "10" }).setToken(DISCORD_TOKEN);

try {
  console.log("Registrando slash commands...");
  await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), {
    body: commands,
  });
  console.log("Comandos registrados com sucesso!");
} catch (err) {
  console.error("Falha ao registrar comandos:", err);
  process.exit(1);
}
