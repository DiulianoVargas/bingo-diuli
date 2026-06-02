// Estado do jogo (em memoria) e regras de negocio do bingo.
//
// IMPORTANTE: o estado vive na memoria do processo. Se o bot reiniciar,
// todas as cartelas e o vencedor da rodada sao perdidos.

import { PHRASES } from "./phrases.js";

export const CARD_SIZE = 9; // 3x3

// userId -> { card: string[9], marked: boolean[9] }
const players = new Map();

// Primeiro jogador a completar a cartela na rodada atual (ou null).
let winnerId = null;

// Embaralha uma copia do array (Fisher-Yates).
function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Garante que ha frases suficientes para montar uma cartela.
export function hasEnoughPhrases() {
  return PHRASES.length >= CARD_SIZE;
}

// Retorna a cartela do jogador, criando uma nova (sorteada) se ainda nao existir.
export function getOrCreateCard(userId) {
  let player = players.get(userId);
  if (!player) {
    const card = shuffle(PHRASES).slice(0, CARD_SIZE);
    player = { card, marked: new Array(CARD_SIZE).fill(false) };
    players.set(userId, player);
  }
  return player;
}

// Inverte o estado de uma casa. Retorna o jogador atualizado.
export function toggleCell(userId, index) {
  const player = getOrCreateCard(userId);
  if (index >= 0 && index < CARD_SIZE) {
    player.marked[index] = !player.marked[index];
  }
  return player;
}

// True quando todas as casas estao marcadas.
export function isComplete(userId) {
  const player = players.get(userId);
  if (!player) return false;
  return player.marked.every(Boolean);
}

// Quantas casas marcadas / faltantes.
export function getStatus(userId) {
  const player = getOrCreateCard(userId);
  const marked = player.marked.filter(Boolean).length;
  return { marked, remaining: CARD_SIZE - marked, total: CARD_SIZE };
}

// Registra o jogador como vencedor se ninguem completou ainda nesta rodada.
// Retorna true se ele foi o PRIMEIRO a completar.
export function registerWin(userId) {
  if (winnerId === null) {
    winnerId = userId;
    return true;
  }
  return false;
}

// Reinicia o jogo: apaga todas as cartelas e o vencedor da rodada.
export function resetAll() {
  players.clear();
  winnerId = null;
}
