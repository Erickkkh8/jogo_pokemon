import { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import pokemonList from "./data/pokemon.js";
import { apiBase, showdownDataBase, battleApiBase, typeSpriteBase } from "./config/api.js";
import { BottomNav, EmptyPage } from "./components/Navigation.jsx";
import "./styles.css";
import "./types.css";
const typeNames = {
  Grass: "Grama",
  Poison: "Veneno",
  Fire: "Fogo",
  Flying: "Voador",
  Water: "Água",
  Bug: "Inseto",
  Normal: "Normal",
  Electric: "Elétrico",
  Ground: "Terrestre",
  Fairy: "Fada",
  Fighting: "Lutador",
  Psychic: "Psíquico",
  Rock: "Pedra",
  Steel: "Aço",
  Ice: "Gelo",
  Ghost: "Fantasma",
  Dragon: "Dragão",
};
const formatTypes = (types) =>
  types.map((type) => typeNames[type] || type).join(" / ");
const typeAdvantages = {
  Normal: [],
  Fire: ["Grass", "Bug", "Ice", "Steel"],
  Water: ["Fire", "Ground", "Rock"],
  Electric: ["Water", "Flying"],
  Grass: ["Water", "Ground", "Rock"],
  Ice: ["Grass", "Ground", "Flying", "Dragon"],
  Fighting: ["Normal", "Ice", "Rock", "Dark", "Steel"],
  Poison: ["Grass", "Fairy"],
  Ground: ["Fire", "Electric", "Poison", "Rock", "Steel"],
  Flying: ["Grass", "Fighting", "Bug"],
  Psychic: ["Fighting", "Poison"],
  Bug: ["Grass", "Psychic", "Dark"],
  Rock: ["Fire", "Ice", "Flying", "Bug"],
  Ghost: ["Psychic", "Ghost"],
  Dragon: ["Dragon"],
  Dark: ["Psychic", "Ghost"],
  Steel: ["Ice", "Rock", "Fairy"],
  Fairy: ["Fighting", "Dragon", "Dark"],
};
const allTypes = Object.keys(typeAdvantages);
const typeIds = { normal: 1, fighting: 2, flying: 3, poison: 4, ground: 5, rock: 6, bug: 7, ghost: 8, steel: 9, fire: 10, water: 11, grass: 12, electric: 13, psychic: 14, ice: 15, dragon: 16, dark: 17, fairy: 18 };
const generationRanges = { 1: [1, 151], 2: [152, 251], 3: [252, 386], 4: [387, 493], 5: [494, 649], 6: [650, 721], 7: [722, 809], 8: [810, 905], 9: [906, 1025] };
const getGeneration = (id) => Object.entries(generationRanges).find(([, [start, end]]) => id >= start && id <= end)?.[0] || "1";
const isExcludedForm = (name) => /(^|-)g(?:max|igantamax)(-|$)|(^|-)eternamax(-|$)/i.test(name);
const specialPokemonArtwork = {
  koraidon: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1007.png",
  miraidon: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1008.png",
};
const getSpecialPokemonArtwork = (name) => specialPokemonArtwork[name] || (name.startsWith("koraidon-") ? specialPokemonArtwork.koraidon : name.startsWith("miraidon-") ? specialPokemonArtwork.miraidon : null);
const showdownDexSprite = (pokemon) => {
  const name = showdownPokemonName(pokemon);
  return getSpecialPokemonArtwork(name) || `https://play.pokemonshowdown.com/sprites/dex/${name}.png`;
};
const fallbackPokemonSprite = (id) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
const moveTypeNames = { ...typeNames, Dark: "Sombrio" };
const categoryNames = { physical: "Físico", special: "Especial", status: "Status" };
const typeChart = {
  Normal: { Rock: 0.5, Ghost: 0, Steel: 0.5 },
  Fire: { Grass: 2, Ice: 2, Bug: 2, Steel: 2, Fire: 0.5, Water: 0.5, Rock: 0.5, Dragon: 0.5 },
  Water: { Fire: 2, Ground: 2, Rock: 2, Water: 0.5, Grass: 0.5, Dragon: 0.5 },
  Electric: { Water: 2, Flying: 2, Ground: 0, Electric: 0.5, Grass: 0.5, Dragon: 0.5 },
  Grass: { Water: 2, Ground: 2, Rock: 2, Fire: 0.5, Grass: 0.5, Poison: 0.5, Flying: 0.5, Bug: 0.5, Dragon: 0.5, Steel: 0.5 },
  Ice: { Grass: 2, Ground: 2, Flying: 2, Dragon: 2, Fire: 0.5, Water: 0.5, Ice: 0.5, Steel: 0.5 },
  Fighting: { Normal: 2, Ice: 2, Rock: 2, Dark: 2, Steel: 2, Ghost: 0, Poison: 0.5, Flying: 0.5, Psychic: 0.5, Bug: 0.5, Fairy: 0.5 },
  Poison: { Grass: 2, Fairy: 2, Poison: 0.5, Ground: 0.5, Rock: 0.5, Ghost: 0.5, Steel: 0 },
  Ground: { Fire: 2, Electric: 2, Poison: 2, Rock: 2, Steel: 2, Flying: 0, Grass: 0.5, Bug: 0.5 },
  Flying: { Grass: 2, Fighting: 2, Bug: 2, Electric: 0.5, Rock: 0.5, Steel: 0.5 },
  Psychic: { Fighting: 2, Poison: 2, Psychic: 0.5, Steel: 0.5, Dark: 0 },
  Bug: { Grass: 2, Psychic: 2, Dark: 2, Fire: 0.5, Fighting: 0.5, Poison: 0.5, Flying: 0.5, Ghost: 0.5, Steel: 0.5, Fairy: 0.5 },
  Rock: { Fire: 2, Ice: 2, Flying: 2, Bug: 2, Fighting: 0.5, Ground: 0.5, Steel: 0.5 },
  Ghost: { Psychic: 2, Ghost: 2, Normal: 0, Dark: 0.5 },
  Dragon: { Dragon: 2, Steel: 0.5, Fairy: 0 },
  Dark: { Psychic: 2, Ghost: 2, Fighting: 0.5, Dark: 0.5, Fairy: 0.5 },
  Steel: { Ice: 2, Rock: 2, Fairy: 2, Fire: 0.5, Water: 0.5, Electric: 0.5, Steel: 0.5 },
  Fairy: { Fighting: 2, Dragon: 2, Dark: 2, Fire: 0.5, Poison: 0.5, Steel: 0.5 },
};

const getEffect = (move) => {
  const effect = move.effect_entries?.find((entry) => entry.language.name === "en")?.short_effect;
  return (effect || move.flavor_text_entries?.find((entry) => entry.language.name === "en")?.flavor_text || "Efeito não informado.")
    .replace(/\$effect_chance/g, move.effect_chance ?? "")
    .replace(/\s+/g, " ");
};

const pokemonDataCache = new Map();
const evolutionChainCache = new Map();
const showdownDataCache = new Map();
const showdownMoveCache = new Map();
const loadPokemonData = async (pokemonId) => {
  if (!pokemonDataCache.has(pokemonId)) {
    pokemonDataCache.set(pokemonId, fetch(`${apiBase}/pokemon/${pokemonId}`).then((response) => {
      if (!response.ok) throw new Error("Não foi possível carregar os dados do Pokémon.");
      return response.json();
    }));
  }
  return pokemonDataCache.get(pokemonId);
};
const toShowdownId = (value) => String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const loadShowdownData = async (file) => {
  if (!showdownDataCache.has(file)) {
    showdownDataCache.set(file, fetch(`${showdownDataBase}/${file}.json`).then((response) => {
      if (!response.ok) throw new Error(`Não foi possível carregar os dados do Showdown (${file}).`);
      return response.json();
    }));
  }
  return showdownDataCache.get(file);
};
const showdownBaseName = (name) => String(name || "").toLowerCase().replace(/^(?:mega-)|(?:-mega(?:-[xy])?)$/g, "");
const getShowdownNameVariants = (name) => {
  const normalized = String(name || "").toLowerCase().replace(/female/g, "f").replace(/male/g, "m");
  const base = showdownBaseName(normalized);
  return [...new Set([toShowdownId(normalized), toShowdownId(base), toShowdownId(normalized.replace(/-f(?=-mega)|-female(?=-mega)/, "-f"))])];
};
const loadShowdownMove = async (moveId) => {
  if (showdownMoveCache.has(moveId)) return showdownMoveCache.get(moveId);
  const request = loadShowdownData("moves").then((moves) => {
    const move = moves[moveId];
    if (!move) throw new Error("Golpe não encontrado no Showdown.");
    const category = String(move.category || "Status").toLowerCase();
    const boosts = move.boosts || move.self?.boosts || {};
    const statName = { atk: "attack", def: "defense", spa: "special-attack", spd: "special-defense", spe: "speed", accuracy: "accuracy", evasion: "evasion" };
    return {
      id: move.num || moveId,
      name: moveId,
      type: String(move.type || "Normal").toLowerCase(),
      power: move.basePower || null,
      accuracy: move.accuracy === true ? null : move.accuracy,
      pp: move.pp,
      effectChance: move.secondary?.chance || move.secondaries?.[0]?.chance || null,
      category,
      target: move.target === "self" ? "user" : "selected-pokemon",
      artwork: moveArtworkSymbols[String(move.type || "normal").toLowerCase()] || "✦",
      statChanges: Object.entries(boosts).map(([stat, change]) => ({ stat: statName[stat] || stat, change })),
      effect: move.shortDesc || move.desc || "Efeito não informado.",
    };
  });
  showdownMoveCache.set(moveId, request);
  return request;
};
const loadShowdownPokemonMoves = async (pokemonName) => {
  if (!pokemonName) return [];
  const learnsets = await loadShowdownData("learnsets");
  const variants = getShowdownNameVariants(pokemonName);
  const learnset = variants.map((id) => learnsets[id]?.learnset).find((entry) => entry && Object.keys(entry).length) || {};
  return Object.keys(learnset).map((moveId) => ({ name: moveId, url: `showdown://${moveId}` }));
};
const getEvolutionLeaves = (chainNode, leaves = new Set()) => {
  if (!chainNode?.evolves_to?.length) leaves.add(chainNode.species.name.toLowerCase());
  chainNode?.evolves_to?.forEach((next) => getEvolutionLeaves(next, leaves));
  return leaves;
};
const isFinalEvolution = async (pokemon) => {
  const data = await loadPokemonData(pokemon.id);
  const speciesResponse = await fetch(data.species.url);
  if (!speciesResponse.ok) return true;
  const species = await speciesResponse.json();
  const chainUrl = species.evolution_chain?.url;
  if (!chainUrl) return true;
  if (!evolutionChainCache.has(chainUrl)) {
    evolutionChainCache.set(chainUrl, fetch(chainUrl).then((response) => response.json()).then(({ chain }) => getEvolutionLeaves(chain)));
  }
  const finalNames = await evolutionChainCache.get(chainUrl);
  return finalNames.has(pokemon.name.toLowerCase());
};

const loadBattleApiSnapshot = async () => {
  try {
    const response = await fetch(`${battleApiBase}/battle/battle`, { signal: AbortSignal.timeout(3500) });
    if (!response.ok) return null;
    return response.json();
  } catch {
    return null;
  }
};

const loadPokemonMoves = async (pokemonId, fallbackId, pokemonName) => {
  try {
    const showdownMoves = await loadShowdownPokemonMoves(pokemonName);
    if (showdownMoves.length) return showdownMoves.sort((a, b) => a.name.localeCompare(b.name));
  } catch {
    // A PokéAPI continua disponível como fallback.
  }
  let data = await loadPokemonData(pokemonId);
  let moves = data.moves
    .filter(({ version_group_details }) =>
      version_group_details.some(({ move_learn_method }) =>
        ["level-up", "machine", "egg", "tutor"].includes(move_learn_method.name),
      ),
    )
    .map(({ move }) => move)
    .sort((a, b) => a.name.localeCompare(b.name));
  if (!moves.length && fallbackId && fallbackId !== pokemonId) {
    data = await loadPokemonData(fallbackId);
    moves = data.moves
      .filter(({ version_group_details }) => version_group_details.some(({ move_learn_method }) => ["level-up", "machine", "egg", "tutor"].includes(move_learn_method.name)))
      .map(({ move }) => move)
      .sort((a, b) => a.name.localeCompare(b.name));
  }
  return moves;
};

const getPokemonStats = (data) => Object.fromEntries(data.stats.map(({ stat, base_stat }) => [stat.name, base_stat]));

const loadMove = async (url) => {
  if (url?.startsWith("showdown://")) return loadShowdownMove(url.replace("showdown://", ""));
  const response = await fetch(url);
  if (!response.ok) throw new Error("Não foi possível carregar os dados do golpe.");
  const move = await response.json();
  return {
    id: move.id,
    name: move.name,
    type: move.type.name,
    power: move.power,
    accuracy: move.accuracy,
    pp: move.pp,
    effectChance: move.effect_chance,
    category: move.damage_class.name,
    target: move.target?.name || "selected-pokemon",
    artwork: moveArtworkSymbols[move.type.name] || "✦",
    statChanges: move.stat_changes?.map(({ stat, change }) => ({ stat: stat.name, change })) || [],
    effect: getEffect(move),
  };
};

function MoveArtwork({ move = {}, small = false }) {
  const type = move.type || "normal";
  return <span className={`move-artwork type-${type} ${small ? "small" : ""}`} aria-hidden="true"><img src={`${typeSpriteBase}/${typeIds[type] || 1}.png`} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} /><span>{move.artwork || moveArtworkSymbols[type] || "✦"}</span></span>;
}

function TypeSprite({ type, small = false }) {
  const normalizedType = String(type || "normal").toLowerCase();
  const label = moveTypeNames[normalizedType] || normalizedType;
  return <img className={`type-sprite ${small ? "small" : ""}`} src={`${typeSpriteBase}/${typeIds[normalizedType] || 1}.png`} alt={label} title={label} />;
}

function TypeSprites({ types = [], small = false }) {
  return <span className="type-sprites">{types.map((type) => <TypeSprite key={type} type={type} small={small} />)}</span>;
}

function PokemonImage({ pokemon, className = "", alt = "" }) {
  const sources = [...new Set([pokemon.image, getSpecialPokemonArtwork(showdownPokemonName(pokemon)), fallbackPokemonSprite(pokemon.id), `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`, pokemon.baseId && fallbackPokemonSprite(pokemon.baseId)].filter(Boolean))];
  const [sourceIndex, setSourceIndex] = useState(0);
  useEffect(() => setSourceIndex(0), [pokemon.id, pokemon.image]);
  return <img className={className} src={sources[sourceIndex]} alt={alt || pokemon.name} onError={() => setSourceIndex((current) => Math.min(current + 1, sources.length - 1))} />;
}

const trainerNames = [
  "Rafael", "Bianca", "Caio", "Lívia", "Diego", "Maya", "Theo", "Helena", "Bruno", "Nina", "Enzo", "Clara",
  "Arthur", "Beatriz", "César", "Diana", "Eduardo", "Fernanda", "Gustavo", "Heloísa", "Ícaro", "Júlia", "Kaique", "Larissa",
  "Marcos", "Natália", "Otávio", "Paula", "Quintino", "Renata", "Samuel", "Talita", "Ulisses", "Valentina", "Wesley", "Yasmin",
  "Alex", "Bárbara", "Cristiano", "Débora", "Fábio", "Gabriela", "Heitor", "Isabela", "Jonas", "Karina", "Leonardo", "Manuela",
  "Nicolas", "Olívia", "Pedro", "Rebeca", "Sérgio", "Tainá", "Vitor", "Vitória", "William", "Zoe", "André", "Camila",
  "Danilo", "Elaine", "Felipe", "Giovana",
];
const trainerSprites = ["acetrainer-gen1", "acetrainerf-gen1", "beauty-gen1", "bugcatcher-gen1", "fisher-gen1", "hiker-gen1", "lass-gen1", "schoolboy-gen4", "scientist-gen1", "swimmer-gen1", "youngster-gen1"];
const tournamentSizes = [4, 8, 16, 32, 64];
const campaignStarterIdsByGeneration = { 1: [1, 4, 7], 2: [152, 155, 158], 3: [252, 255, 258], 4: [387, 390, 393], 5: [494, 497, 501], 6: [650, 653, 656], 7: [722, 725, 728], 8: [810, 813, 816], 9: [906, 909, 912] };
const campaignStarterFormIdsByGeneration = { 1: [1, 2, 3, 4, 5, 6, 7, 8, 9], 2: [152, 153, 154, 155, 156, 157, 158, 159, 160], 3: [252, 253, 254, 255, 256, 257, 258], 4: [387, 388, 389, 390, 391, 392, 393, 394, 395], 5: [494, 495, 496, 497, 498, 499, 500, 501, 502], 6: [650, 651, 652, 653, 654, 655, 656, 657, 658], 7: [722, 723, 724, 725, 726, 727, 728], 8: [810, 811, 812, 813, 814, 815, 816], 9: [906, 907, 908, 909, 910, 911, 912] };
const campaignKantoRockIds = [74, 75, 76, 95, 138, 139, 140, 141];
const campaignForbiddenLegendaryIds = new Set([144, 145, 146, 150, 151]);
const campaignFinalKantoIds = [3, 6, 9, 12, 15, 18, 20, 22, 24, 26, 28, 31, 34, 36, 38, 40, 42, 45, 49, 51, 53, 55, 57, 59, 62, 65, 68, 71, 73, 76, 78, 80, 82, 83, 85, 87, 89, 91, 94, 97, 99, 101, 103, 105, 106, 107, 108, 110, 112, 115, 121, 122, 123, 124, 125, 126, 127, 128, 130, 131, 132, 133, 134, 135, 136, 137, 139, 141, 142, 143, 149, 150, 151];
const campaignGymDefinitions = [
  { name: "Brock", badge: "boulder", type: "Pedra", teamSize: 4, ids: [74, 75, 76, 95, 138, 139, 140, 141] },
  { name: "Misty", badge: "cascade", type: "Água", teamSize: 4, ids: [7, 8, 9, 54, 55, 60, 61, 62, 72, 73, 116, 117, 118, 119, 120, 121, 129, 130, 138, 139, 140, 141] },
  { name: "Lt. Surge", badge: "thunder", type: "Elétrico", teamSize: 5, ids: [25, 26, 81, 82, 100, 101, 125, 135] },
  { name: "Erika", badge: "rainbow", type: "Grama", teamSize: 5, ids: [1, 2, 3, 43, 44, 45, 69, 70, 71, 102, 103, 114] },
  { name: "Koga", badge: "soul", type: "Veneno", teamSize: 5, ids: [23, 24, 29, 30, 31, 32, 33, 34, 88, 89, 109, 110] },
  { name: "Sabrina", badge: "marsh", type: "Psíquico", teamSize: 6, ids: [63, 64, 65, 96, 97, 122] },
  { name: "Blaine", badge: "volcano", type: "Fogo", teamSize: 6, ids: [4, 5, 6, 37, 38, 58, 59, 77, 78] },
  { name: "Giovanni", badge: "earth", type: "Terrestre", teamSize: 7, ids: [27, 28, 50, 51, 104, 105, 111, 112] },
];
const campaignEvolutionMap = { 1: 2, 2: 3, 4: 5, 5: 6, 7: 8, 8: 9, 10: 11, 11: 12, 13: 14, 14: 15, 16: 17, 17: 18, 19: 20, 21: 22, 23: 24, 25: 26, 27: 28, 29: 30, 30: 31, 32: 33, 33: 34, 35: 36, 37: 38, 39: 40, 41: 42, 43: 44, 44: 45, 46: 47, 48: 49, 50: 51, 52: 53, 54: 55, 56: 57, 58: 59, 60: 61, 61: 62, 63: 64, 64: 65, 66: 67, 67: 68, 69: 70, 70: 71, 72: 73, 74: 75, 75: 76, 79: 80, 81: 82, 84: 85, 86: 87, 88: 89, 90: 91, 92: 93, 93: 94, 96: 97, 98: 99, 100: 101, 102: 103, 104: 105, 109: 110, 111: 112, 116: 117, 117: 118, 120: 121, 129: 130, 133: 134, 138: 139, 140: 141, 147: 148, 148: 149 };
const buildTrainerNames = (amount) => Array.from({ length: amount }, (_, index) => trainerNames[index] || `Treinador ${index + 1}`);
const randomItems = (items, amount) => [...items].sort(() => Math.random() - 0.5).slice(0, amount);
const randomTeamIndex = (team) => team.length ? Math.floor(Math.random() * team.length) : -1;
const moveLabel = (move) => move.name.replaceAll("-", " ");
const showdownPokemonName = (pokemon) => pokemon.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace("♀", "-f").replace("♂", "-m").replace(/[’.' ]/g, "").replace("mr-mime", "mr-mime");
const getCorrectedPokemonTypes = (pokemon, types = []) => {
  const name = String(pokemon?.name || "").toLowerCase();
  if (/^dragonite(?:-mega(?:-[xy])?)?$/.test(name)) return ["Dragon", "Flying"];
  return types;
};
const showdownPokemonSprite = (pokemon) => {
  const name = showdownPokemonName(pokemon);
  return getSpecialPokemonArtwork(name) || `https://play.pokemonshowdown.com/sprites/ani/${name}.gif`;
};
const showdownTrainerSprite = (name) => `https://play.pokemonshowdown.com/sprites/trainers/${name}.png`;
const loadTrainerSpritePool = async () => {
  try {
    const response = await fetch("https://play.pokemonshowdown.com/sprites/trainers/?view=dir");
    if (!response.ok) throw new Error("Diretório indisponível");
    const html = await response.text();
    const names = [...html.matchAll(/href=["']([^"']+\.png)["']/gi)]
      .map((match) => decodeURIComponent(match[1].split("/").pop().replace(/\.png$/i, "")))
      .filter((name) => name && !name.includes("?"));
    return names.length ? [...new Set(names)] : trainerSprites;
  } catch {
    return trainerSprites;
  }
};
const animationSymbols = { fire: "✦", water: "💧", electric: "ϟ", ice: "❄", grass: "✿", psychic: "✧", fighting: "✚", rock: "◆", ground: "◈", flying: "➤", bug: "✹", poison: "☠", ghost: "☾", dragon: "◇", dark: "☽", steel: "⬢", fairy: "✦", normal: "✦" };
const moveArtworkSymbols = { fire: "🔥", water: "💦", electric: "⚡", ice: "❄️", grass: "🌿", psychic: "🔮", fighting: "🥊", rock: "🪨", ground: "🌋", flying: "🌪️", bug: "🦋", poison: "☠️", ghost: "👻", dragon: "🐉", dark: "🌑", steel: "⚙️", fairy: "✨", normal: "💥" };
const attackEffectAssets = {
  fire: "/assets/attacks/cell-0-0.png",
  water: "/assets/attacks/cell-1-0.png",
  grass: "/assets/attacks/cell-2-0.png",
  electric: "/assets/attacks/cell-3-0.png",
  normal: "/assets/attacks/cell-4-0.png",
  flying: "/assets/attacks/cell-5-0.png",
  psychic: "/assets/attacks/cell-6-0.png",
  rock: "/assets/attacks/cell-7-0.png",
  ice: "/assets/attacks/cell-8-0.png",
  poison: "/assets/attacks/cell-9-0.png",
  fairy: "/assets/attacks/cell-9-4.png",
};
const attackMoveAssets = {
  ember: "cell-0-0", flamethrower: "cell-0-1", "fire-blast": "cell-0-2", "fire-spin": "cell-0-3", "heat-wave": "cell-0-5",
  bubble: "cell-1-0", "water-gun": "cell-1-1", "hydro-pump": "cell-1-2", surf: "cell-1-4", waterfall: "cell-1-5",
  leafage: "cell-2-0", "razor-leaf": "cell-2-1", "vine-whip": "cell-2-2", "solar-beam": "cell-2-3", "giga-drain": "cell-2-5",
  "thunder-shock": "cell-3-0", thunderbolt: "cell-3-1", thunder: "cell-3-2", "thunder-wave": "cell-3-3", "electro-ball": "cell-3-4",
  tackle: "cell-4-0", "double-kick": "cell-4-1", "mega-punch": "cell-4-2", "hyper-beam": "cell-4-3", "seismic-toss": "cell-4-4",
  gust: "cell-5-0", "aerial-ace": "cell-5-1", hurricane: "cell-5-2", fly: "cell-5-3", "brave-bird": "cell-5-5",
  psychic: "cell-6-0", psyshock: "cell-6-1", "shadow-ball": "cell-6-2", "shadow-claw": "cell-6-3", hex: "cell-6-4",
  "rock-throw": "cell-7-0", "stone-edge": "cell-7-1", earthquake: "cell-7-2", "sand-attack": "cell-7-3", "rock-polish": "cell-7-4",
  "ice-shard": "cell-8-0", "ice-beam": "cell-8-1", blizzard: "cell-8-2", "icicle-crash": "cell-8-3", "freeze-dry": "cell-8-5",
  "poison-sting": "cell-9-0", "sludge-bomb": "cell-9-1", toxic: "cell-9-2", venoshock: "cell-9-3", "fairy-wind": "cell-9-4", "dazzling-gleam": "cell-9-5",
};
const getAttackEffectAsset = (move = {}) => {
  const moveId = String(move.name || "").toLowerCase().replaceAll(" ", "-");
  return attackMoveAssets[moveId]
    ? `/assets/attacks/${attackMoveAssets[moveId]}.png`
    : attackEffectAssets[String(move.type || "normal").toLowerCase()] || attackEffectAssets.normal;
};

const createRandomOpponent = async (name, id, trainerSprite, catalog) => {
  const selectedPokemon = randomItems(catalog, 6);
  const team = await Promise.all(selectedPokemon.map(async (pokemon) => {
    const data = await loadPokemonData(pokemon.id);
    const availableMoves = await loadPokemonMoves(pokemon.id, pokemon.baseId, pokemon.name);
    return { ...pokemon, types: getCorrectedPokemonTypes(pokemon, data.types.map(({ type }) => type.name.replace(/^./, (letter) => letter.toUpperCase()))), level: 100, stats: getPokemonStats(data), moves: randomItems(availableMoves, 4) };
  }));
  return { id, name, isUser: false, trainerSprite, team };
};

const createMatches = (trainers) =>
  Array.from({ length: trainers.length / 2 }, (_, index) => ({
    id: `${trainers[index * 2].id}-${trainers[index * 2 + 1].id}`,
    a: trainers[index * 2],
    b: trainers[index * 2 + 1],
    winner: null,
  }));

const calculateTeamPower = (trainer) => trainer.team.reduce((total, pokemon) => total + pokemon.id + pokemon.moves.length * 18, 0);
const getBattleStat = (pokemon, stat) => Math.floor(((2 * (pokemon.stats?.[stat] || 60) + 31) * (pokemon.level || 100)) / 100) + 5;
const getMaxHp = (pokemon) => Math.floor(((2 * (pokemon.stats?.hp || 60) + 31) * (pokemon.level || 100)) / 100) + (pokemon.level || 100) + 10;
const normalizeBattleType = (type) => {
  const value = String(type || "").trim().toLowerCase();
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : "";
};
const getTypeMultiplier = (moveType, targetTypes = []) => {
  const normalizedMoveType = normalizeBattleType(moveType);
  return targetTypes.reduce(
    (multiplier, targetType) => multiplier * (typeChart[normalizedMoveType]?.[normalizeBattleType(targetType)] ?? 1),
    1,
  );
};
const getBattleMoveScore = (move, attacker, defender) => {
  if (!move) return -Infinity;
  const multiplier = getTypeMultiplier(move.type, defender.types);
  const power = move.power || (move.category === "status" ? 20 : 40);
  const stab = attacker.types.some((type) => normalizeBattleType(type) === normalizeBattleType(move.type)) ? 1.5 : 1;
  const accuracy = typeof move.accuracy === "number" ? move.accuracy / 100 : 1;
  const statusBonus = move.category === "status" ? 0 : 1;
  return multiplier * power * stab * accuracy * statusBonus;
};
const chooseBestBattleMove = (attacker, defender) => {
  const availableMoves = (attacker.moves || []).filter(Boolean);
  return availableMoves.sort((a, b) => getBattleMoveScore(b, attacker, defender) - getBattleMoveScore(a, attacker, defender))[0] || availableMoves[0];
};
const chooseRandomBattleMoves = async (pokemon, available, amount = 4) => {
  const candidates = randomItems(available, Math.min(available.length, 48));
  const loadedMoves = await Promise.all(candidates.map((move) => loadMove(move.url)));
  const damagingMoves = loadedMoves.filter((move) => move.category !== "status" && move.power);
  const stabMoves = damagingMoves.filter((move) => pokemon.types?.some((type) => normalizeBattleType(type) === normalizeBattleType(move.type)));
  const selectedStab = randomItems(stabMoves, Math.min(2, amount));
  const selectedNames = new Set(selectedStab.map((move) => move.name));
  const remaining = loadedMoves.filter((move) => !selectedNames.has(move.name));
  return [...selectedStab, ...randomItems(remaining, amount - selectedStab.length)].slice(0, amount);
};
const getStageMultiplier = (stage = 0) => stage >= 0 ? (2 + stage) / 2 : 2 / (2 - stage);
const applyStatChanges = (boosts, changes) => changes.reduce((next, { stat, change }) => ({ ...next, [stat]: Math.max(-6, Math.min(6, (next[stat] || 0) + change)) }), boosts);
const getEffectivenessMessage = (multiplier) => multiplier === 0 ? "Não afeta o alvo. (0×)" : multiplier >= 4 ? "É super efetivo! (4×)" : multiplier >= 2 ? "É super efetivo! (2×)" : multiplier < 1 ? `Não é muito eficaz... (${multiplier}×)` : "Efeito neutro (1×).";
const formatBoostName = (stat) => ({ attack: "Ataque", defense: "Defesa", "special-attack": "At. Especial", "special-defense": "Def. Especial", speed: "Velocidade", accuracy: "Precisão", evasion: "Evasão" }[stat] || stat);
const formatBoosts = (boosts) => Object.entries(boosts || {}).filter(([, value]) => value).map(([stat, value]) => `${formatBoostName(stat)} ${value > 0 ? "+" : ""}${value}`);
const getAttackBoost = (move, boosts) => move.category === "special" ? getStageMultiplier(boosts["special-attack"]) : getStageMultiplier(boosts.attack);
const getDefenseBoost = (move, boosts) => move.category === "special" ? getStageMultiplier(boosts["special-defense"]) : getStageMultiplier(boosts.defense);
const statusLabels = { par: "PAR", brn: "BRN", slp: "SLP", frz: "FRZ", psn: "PSN", tox: "TOX" };
const statusNames = { par: "paralisado", brn: "queimado", slp: "adormecido", frz: "congelado", psn: "envenenado", tox: "envenenado gravemente" };
const emptyStatus = () => ({ condition: null, sleepTurns: 0, toxicTurns: 0 });
const getMoveStatus = (move) => {
  const text = `${move.name || ""} ${move.effect || ""}`.toLowerCase();
  if (/paraly|paralis|thunder wave|stun spore/.test(text)) return "par";
  if (/burn|queim|will-o-wisp/.test(text)) return "brn";
  if (/sleep|sono|spore|hypnosis|sing/.test(text)) return "slp";
  if (/freeze|congel|ice beam|blizzard/.test(text) && /freeze|congel/.test(text)) return "frz";
  if (/badly poison|toxic|tóxic/.test(text)) return "tox";
  if (/poison|veneno|sludge|toxic/.test(text)) return "psn";
  return null;
};
const moveTargetsSelf = (move) => ["user", "user-or-ally", "users-field", "ally"].includes(move.target);
const canAct = (status, move) => {
  if (!status?.condition) return { allowed: true, status };
  if (status.condition === "par" && Math.random() < 0.25) return { allowed: false, message: "está totalmente paralisado!", status };
  if (status.condition === "slp") {
    if (status.sleepTurns <= 0) return { allowed: true, status: { ...status, condition: null }, message: "acordou!" };
    return { allowed: false, status: { ...status, sleepTurns: status.sleepTurns - 1 }, message: "está dormindo!" };
  }
  if (status.condition === "frz") {
    if (move.type === "fire" || Math.random() < 0.2) return { allowed: true, status: { ...status, condition: null }, message: "descongelou!" };
    return { allowed: false, status, message: "está congelado!" };
  }
  return { allowed: true, status };
};
const getResidualDamage = (pokemon, status) => {
  if (!status?.condition) return 0;
  const maxHp = getMaxHp(pokemon);
  if (status.condition === "brn") return Math.max(1, Math.floor(maxHp / 16));
  if (status.condition === "psn") return Math.max(1, Math.floor(maxHp / 8));
  if (status.condition === "tox") return Math.max(1, Math.floor(maxHp * Math.max(1, status.toxicTurns || 1) / 16));
  return 0;
};
const applyMoveStatus = (status, move) => {
  const condition = getMoveStatus(move);
  if (!condition || status.condition) return status;
  if (move.effectChance && Math.random() * 100 >= move.effectChance) return status;
  return { condition, sleepTurns: condition === "slp" ? 1 + Math.floor(Math.random() * 7) : 0, toxicTurns: condition === "tox" ? 1 : 0 };
};
const getDamage = (attacker, move, defender, attackerBoosts = {}, defenderBoosts = {}) => {
  if (move.category === "status") return 0;
  const level = attacker.level || 50;
  const power = move.power || 40;
  const attackStat = getBattleStat(attacker, move.category === "special" ? "special-attack" : "attack") * (attacker.status?.condition === "brn" && move.category === "physical" ? 0.5 : 1);
  const defenseStat = getBattleStat(defender, move.category === "special" ? "special-defense" : "defense");
  const multiplier = getTypeMultiplier(move.type, defender.types);
  if (multiplier === 0) return 0;
  const baseDamage = Math.floor(Math.floor((Math.floor((2 * level) / 5 + 2) * power * attackStat * getAttackBoost(move, attackerBoosts) / (defenseStat * getDefenseBoost(move, defenderBoosts))) / 50) + 2);
  const stab = attacker.types.some((type) => normalizeBattleType(type) === normalizeBattleType(move.type)) ? 1.5 : 1;
  return Math.max(1, Math.floor(baseDamage * stab * multiplier * (0.85 + Math.random() * 0.15)));
};
const getNextAvailableIndex = (team, fainted, opponent) => {
  const candidates = team
    .map((pokemon, index) => ({ pokemon, index }))
    .filter(({ index }) => !fainted.includes(index));
  if (!opponent) return candidates[0]?.index ?? -1;
  return candidates.sort((a, b) => {
    const threatA = Math.max(...(opponent.moves || []).map((move) => getTypeMultiplier(move.type, a.pokemon.types)), 1);
    const threatB = Math.max(...(opponent.moves || []).map((move) => getTypeMultiplier(move.type, b.pokemon.types)), 1);
    const offenseA = Math.max(...(a.pokemon.moves || []).map((move) => getBattleMoveScore(move, a.pokemon, opponent)), 0);
    const offenseB = Math.max(...(b.pokemon.moves || []).map((move) => getBattleMoveScore(move, b.pokemon, opponent)), 0);
    return (threatA * 100 - offenseA) - (threatB * 100 - offenseB);
  })[0]?.index ?? -1;
};

function App() {
  const [page, setPage] = useState("team");
  const [team, setTeam] = useState([]);
  const [showToggles, setShowToggles] = useState(true);
  const [analysis, setAnalysis] = useState(false);
  const [query, setQuery] = useState("");
  const [pokemonCatalog, setPokemonCatalog] = useState(pokemonList);
  const [catalogReady, setCatalogReady] = useState(false);
  const [selectedGenerations, setSelectedGenerations] = useState([]);
  const [showGenerations, setShowGenerations] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [showTypes, setShowTypes] = useState(false);
  const [showFinalEvolution, setShowFinalEvolution] = useState(false);
  const [finalEvolutionIds, setFinalEvolutionIds] = useState(() => new Set());
  const [evolutionLoading, setEvolutionLoading] = useState(false);
  const checkedEvolutionIds = useRef(new Set());
  const [movesByPokemon, setMovesByPokemon] = useState({});
  const [chosenMoves, setChosenMoves] = useState({});
  const [libraryView, setLibraryView] = useState(null);
  const [savedTeams, setSavedTeams] = useState(() => JSON.parse(localStorage.getItem("pokemon-saved-teams") || "[]"));
  const [box, setBox] = useState(() => JSON.parse(localStorage.getItem("pokemon-box") || "[]"));
  useEffect(() => localStorage.setItem("pokemon-saved-teams", JSON.stringify(savedTeams)), [savedTeams]);
  useEffect(() => localStorage.setItem("pokemon-box", JSON.stringify(box)), [box]);
  useEffect(() => {
    let cancelled = false;
    const loadCatalog = async () => {
      try {
        const response = await fetch(`${apiBase}/pokemon?limit=2000`);
        const { results } = await response.json();
        const entries = results.map((entry) => ({ ...entry, id: Number(entry.url.match(/\/pokemon\/(\d+)\/$/)?.[1] || 0) })).filter((entry) => entry.id && !isExcludedForm(entry.name));
        const baseEntries = entries.filter((entry) => entry.id <= 1025);
        const baseNames = baseEntries.map((entry) => entry.name).sort((a, b) => b.length - a.length);
        const catalog = entries.map((entry) => {
          const baseName = baseNames.find((name) => entry.name === name || entry.name.startsWith(`${name}-`));
          const baseEntry = baseEntries.find((item) => item.name === baseName);
          const baseId = baseEntry?.id || entry.id;
          const original = pokemonList.find((pokemon) => pokemon.id === baseId);
          const types = getCorrectedPokemonTypes({ name: entry.name }, original?.types || []);
          return original ? { ...original, id: entry.id, name: entry.name, baseId, types, image: showdownDexSprite({ name: entry.name }) } : { id: entry.id, baseId, name: entry.name, types, image: showdownDexSprite({ name: entry.name }) };
        });
        if (cancelled) return;
        setPokemonCatalog(catalog);
        setCatalogReady(true);
        for (let index = 0; index < catalog.length; index += 20) {
          const batch = catalog.slice(index, index + 20);
          const enriched = await Promise.all(batch.map(async (pokemon) => {
            if (pokemon.types?.length) return pokemon;
            try {
              const data = await loadPokemonData(pokemon.id);
              return { ...pokemon, types: getCorrectedPokemonTypes(pokemon, data.types.map(({ type }) => type.name.replace(/^./, (letter) => letter.toUpperCase()))) };
            } catch {
              return pokemon;
            }
          }));
          if (cancelled) return;
          setPokemonCatalog((current) => current.map((pokemon) => enriched.find((item) => item.id === pokemon.id) || pokemon));
        }
      } catch {
        if (!cancelled) {
          setPokemonCatalog(pokemonList);
          setCatalogReady(true);
        }
      }
    };
    loadCatalog();
    return () => { cancelled = true; };
  }, []);
  useEffect(() => {
    if (!showFinalEvolution || !catalogReady || !pokemonCatalog.length) {
      if (!showFinalEvolution) {
        checkedEvolutionIds.current.clear();
        setFinalEvolutionIds(new Set());
      }
      return undefined;
    }
    let cancelled = false;
    const loadEvolutionFlags = async () => {
      setEvolutionLoading(true);
      const pending = pokemonCatalog.filter((pokemon) => !checkedEvolutionIds.current.has(pokemon.id));
      if (!pending.length) {
        setEvolutionLoading(false);
        return;
      }
      const pendingBases = [...new Map(pending.map((pokemon) => [pokemon.baseId || pokemon.id, pokemon])).values()];
      const finalIds = new Set();
      for (let index = 0; index < pendingBases.length; index += 20) {
        const batch = pendingBases.slice(index, index + 20);
        const results = await Promise.all(batch.map(async (pokemon) => {
          try {
            const basePokemon = pokemon.baseId && pokemon.baseId !== pokemon.id
              ? pokemonCatalog.find((item) => item.id === pokemon.baseId) || { ...pokemon, id: pokemon.baseId }
              : pokemon;
            const baseId = pokemon.baseId || pokemon.id;
            const relatedIds = pending.filter((item) => (item.baseId || item.id) === baseId).map((item) => item.id);
            return { id: baseId, relatedIds, final: await isFinalEvolution(basePokemon) };
          } catch {
            const baseId = pokemon.baseId || pokemon.id;
            return { id: baseId, relatedIds: pending.filter((item) => (item.baseId || item.id) === baseId).map((item) => item.id), final: true };
          }
        }));
        if (cancelled) return;
        results.forEach(({ relatedIds, final }) => {
          relatedIds.forEach((id) => checkedEvolutionIds.current.add(id));
          if (final) relatedIds.forEach((id) => finalIds.add(id));
        });
        setFinalEvolutionIds((current) => new Set([...current, ...finalIds]));
      }
      if (!cancelled) setEvolutionLoading(false);
    };
    loadEvolutionFlags();
    return () => { cancelled = true; };
  }, [showFinalEvolution, catalogReady]);
  const options = useMemo(
    () =>
      pokemonCatalog.filter((pokemon) =>
        (selectedGenerations.length === 0 || selectedGenerations.includes(getGeneration(pokemon.baseId || pokemon.id))) &&
        (selectedTypes.length === 0 || pokemon.types?.some((type) => selectedTypes.includes(type))) &&
        (!showFinalEvolution || evolutionLoading || finalEvolutionIds.has(pokemon.id)) &&
        pokemon.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [pokemonCatalog, query, selectedGenerations, selectedTypes, showFinalEvolution, evolutionLoading, finalEvolutionIds],
  );
  const hydratePokemon = async (pokemon) => {
    if (pokemon.types?.length) return { ...pokemon, types: getCorrectedPokemonTypes(pokemon, pokemon.types) };
    try {
      const data = await loadPokemonData(pokemon.id);
      return { ...pokemon, types: getCorrectedPokemonTypes(pokemon, data.types.map(({ type }) => type.name.replace(/^./, (letter) => letter.toUpperCase()))) };
    } catch {
      return pokemon;
    }
  };
  const toggle = async (pokemon) => {
    if (team.some((item) => item.id === pokemon.id)) {
      setTeam((current) => current.filter((item) => item.id !== pokemon.id));
      return;
    }
    if (team.length >= 6) return;
    setTeam((current) => [...current, pokemon]);
    const hydrated = await hydratePokemon(pokemon);
    setTeam((current) => current.map((item) => item.id === pokemon.id ? hydrated : item));
  };
  const randomize = async () => {
    const emptySlots = 6 - team.length;
    if (emptySlots <= 0) return;
    const currentIds = new Set(team.map((pokemon) => pokemon.id));
    const availableOptions = options.filter((pokemon) => !currentIds.has(pokemon.id));
    const selected = randomItems(availableOptions, emptySlots);
    const newPokemon = await Promise.all(selected.map(hydratePokemon));
    setTeam((current) => [...current, ...newPokemon.filter((pokemon) => !current.some((item) => item.id === pokemon.id))].slice(0, 6));
  };
  const saveCurrentTeam = () => {
    if (!team.length) return;
    const defaultName = `Time ${savedTeams.length + 1}`;
    const name = window.prompt("Nome do time:", defaultName)?.trim();
    if (!name) return;
    setSavedTeams((current) => [...current, { id: Date.now(), name, team }]);
    setLibraryView("teams");
  };
  const loadSavedTeam = (savedTeam) => {
    setTeam(savedTeam.team);
    setPage("team");
    setLibraryView(null);
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="pokeball-logo">
          <span />
        </div>
        <h1>Pokémon Team Builder</h1>
        <div className="top-links"></div>
      </header>
      <LibraryMenu libraryView={libraryView} setLibraryView={setLibraryView} saveCurrentTeam={saveCurrentTeam} />
      {libraryView === "teams" && <SavedTeamsPage savedTeams={savedTeams} onLoad={loadSavedTeam} onDelete={(id) => setSavedTeams((current) => current.filter((savedTeam) => savedTeam.id !== id))} />}
      {libraryView === "box" && <BoxPage box={box} pokemonCatalog={pokemonCatalog} onCapture={(pokemon) => setBox((current) => current.some((item) => item.id === pokemon.id) ? current : [...current, pokemon])} onRemove={(id) => setBox((current) => current.filter((pokemon) => pokemon.id !== id))} onAddToTeam={(pokemon) => { if (team.length < 6 && !team.some((item) => item.id === pokemon.id)) setTeam((current) => [...current, pokemon]); }} />}
      <div className={page === "team" ? "" : "page-hidden"}>
      <div className={libraryView ? "page-hidden" : ""}>
      <div className="intro">
        <p>
          Use esta ferramenta para planejar sua equipe para uma partida no jogo.
          Clique em um Pokémon abaixo para adicioná-lo à sua equipe e clique
          novamente para removê-lo. Divirta-se e compartilhe com seus amigos e
          vizinhos!
        </p>
      </div>
      <section className="panel team-panel">
        <h2>Meu time</h2>
        <button className="save-team-button" onClick={saveCurrentTeam} disabled={!team.length} title="Salvar time completo" aria-label="Salvar time completo">♥</button>
        <div className="team-slots">
          {Array.from({ length: 6 }, (_, index) => (
            <TeamSlot
              key={index}
              pokemon={team[index]}
              onClick={() => team[index] && toggle(team[index])}
            />
          ))}
        </div>
        <div className="actions">
          <button onClick={randomize}>Randomize Team</button>
          <button onClick={() => setAnalysis(!analysis)}>
            {analysis ? "Ocultar Análise" : "Análise da Equipe"}
          </button>
          <button onClick={() => setShowToggles(!showToggles)}>
            {showToggles ? "Ocultar Nomes" : "Mostra Nomes"}
          </button>
        </div>
        {analysis && <TeamAnalysis team={team} />}
      </section>
      <section className="panel options-panel">
        <h2>Opções</h2>
        <button className="filter-button">Filtros</button>
        <div className="generation">Gerações I–IX · {options.length} Pokémon disponíveis</div>
        <div className="generation-filter">
          <button className="generation-button" onClick={() => setShowGenerations((current) => !current)}>Gerações ▾</button>
          {showGenerations && <div className="generation-menu">{Object.keys(generationRanges).map((generation) => <label key={generation}><input type="checkbox" checked={selectedGenerations.includes(generation)} onChange={() => setSelectedGenerations((current) => current.includes(generation) ? current.filter((item) => item !== generation) : [...current, generation])} /> Geração {generation}</label>)}<small>Nenhuma seleção mostra todas as gerações. Você pode misturar gerações.</small></div>}
        </div>
        <div className="generation-filter type-filter">
          <button className="generation-button" onClick={() => setShowTypes((current) => !current)}>Tipos ▾</button>
          {showTypes && <div className="generation-menu">{allTypes.map((type) => <label key={type}><input type="checkbox" checked={selectedTypes.includes(type)} onChange={() => setSelectedTypes((current) => current.includes(type) ? current.filter((item) => item !== type) : [...current, type])} /> {typeNames[type] || type}</label>)}<small>Nenhuma seleção mostra todos os tipos.</small></div>}
        </div>
        <div className="generation-filter evolution-filter">
          <button className={`generation-button ${showFinalEvolution ? "active-filter" : ""}`} onClick={() => setShowFinalEvolution((current) => !current)}>{evolutionLoading ? "Carregando..." : "Evolução ▾"}</button>
          {showFinalEvolution && <small className="evolution-filter-hint">Apenas última evolução</small>}
        </div>
        <div className="search-row">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search Pokémon..."
          />
        </div>
        <div className="pokemon-grid">
          {options.map((pokemon) => (
            <button
              className={`pokemon-option ${team.some((item) => item.id === pokemon.id) ? "selected" : ""}`}
              key={pokemon.id}
              onClick={() => toggle(pokemon)}
              title={pokemon.name}
            >
              <img src={pokemon.image} alt={pokemon.name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackPokemonSprite(pokemon.id); }} />
              <span>{showToggles ? pokemon.name : ""}</span>
              <small>{showToggles ? <TypeSprites types={pokemon.types} /> : ""}</small>
            </button>
          ))}
        </div>
      </section>
      <footer>Pokémon Team Builder · Kanto region</footer>
      </div>
      </div>
      {!libraryView && page === "moves" && <MovesPage team={team} movesByPokemon={movesByPokemon} setMovesByPokemon={setMovesByPokemon} chosenMoves={chosenMoves} setChosenMoves={setChosenMoves} />}
      {!libraryView && page === "battles" && <BattlesPage team={team} chosenMoves={chosenMoves} pokemonCatalog={pokemonCatalog} savedTeams={savedTeams} />}
      <BottomNav page={page} setPage={(nextPage) => { setPage(nextPage); setLibraryView(null); }} />
    </main>
  );
}

function LibraryMenu({ libraryView, setLibraryView, saveCurrentTeam }) {
  return <aside className="library-menu">
    <div className="library-menu-title">Minha coleção</div>
    <button className={libraryView === "teams" ? "active" : ""} onClick={() => setLibraryView(libraryView === "teams" ? null : "teams")}><span>▣</span> Times salvos</button>
    <button className={libraryView === "box" ? "active" : ""} onClick={() => setLibraryView(libraryView === "box" ? null : "box")}><span>▤</span> Minha Box</button>
    <button className="library-save" onClick={saveCurrentTeam}><span>＋</span> Salvar time atual</button>
  </aside>;
}

function SavedTeamsPage({ savedTeams, onLoad, onDelete }) {
  return <section className="collection-page"><div className="subpage-heading"><span className="section-label">Coleção</span><h2>Times salvos</h2><p>Guarde suas equipes para carregar novamente quando quiser.</p></div>{savedTeams.length ? <div className="saved-team-grid">{savedTeams.map((savedTeam) => <article className="saved-team-card" key={savedTeam.id}><div className="saved-team-heading"><strong>{savedTeam.name}</strong><small>{savedTeam.team.length}/6 Pokémon</small></div><div className="saved-team-pokemon">{savedTeam.team.map((pokemon) => <img key={pokemon.id} src={pokemon.image || showdownPokemonSprite(pokemon)} alt={pokemon.name} title={pokemon.name} />)}</div><div className="saved-team-actions"><button onClick={() => onLoad(savedTeam)}>Carregar</button><button onClick={() => onDelete(savedTeam.id)}>Excluir</button></div></article>)}</div> : <div className="collection-empty">Você ainda não salvou nenhum time.</div>}</section>;
}

function BoxPage({ box, pokemonCatalog, onCapture, onRemove, onAddToTeam }) {
  const [showPokedex, setShowPokedex] = useState(false);
  const [query, setQuery] = useState("");
  const [generationFilter, setGenerationFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [evolutionFilter, setEvolutionFilter] = useState("all");
  const [finalEvolutionIds, setFinalEvolutionIds] = useState(() => new Set());
  const [evolutionLoading, setEvolutionLoading] = useState(false);
  const checkedEvolutionIds = useRef(new Set());
  const evolutionLoadingRef = useRef(false);
  useEffect(() => {
    if (evolutionFilter !== "final" || evolutionLoadingRef.current) return;
    let cancelled = false;
    const loadEvolutionFlags = async () => {
      const pending = pokemonCatalog.filter((pokemon) => !checkedEvolutionIds.current.has(pokemon.id));
      if (!pending.length) return;
      evolutionLoadingRef.current = true;
      setEvolutionLoading(true);
      for (let index = 0; index < pending.length; index += 20) {
        const batch = pending.slice(index, index + 20);
        const results = await Promise.all(batch.map(async (pokemon) => {
          try { return { id: pokemon.id, final: await isFinalEvolution(pokemon) }; } catch { return { id: pokemon.id, final: true }; }
        }));
        if (cancelled) { evolutionLoadingRef.current = false; return; }
        results.forEach(({ id }) => checkedEvolutionIds.current.add(id));
        setFinalEvolutionIds((current) => { const next = new Set(current); results.filter(({ final }) => final).forEach(({ id }) => next.add(id)); return next; });
      }
      evolutionLoadingRef.current = false;
      if (!cancelled) setEvolutionLoading(false);
    };
    loadEvolutionFlags();
    return () => { cancelled = true; };
  }, [evolutionFilter, pokemonCatalog]);
  const availablePokemon = pokemonCatalog.filter((pokemon) => pokemon.name.toLowerCase().includes(query.toLowerCase()) && (generationFilter === "all" || getGeneration(pokemon.baseId || pokemon.id) === generationFilter) && (typeFilter === "all" || pokemon.types?.includes(typeFilter)) && (evolutionFilter !== "final" || finalEvolutionIds.has(pokemon.id)));
  return <section className="collection-page"><div className="subpage-heading"><span className="section-label">Coleção</span><h2>Minha Box</h2><p>Seus Pokémon capturados ficam salvos individualmente nesta coleção.</p><button className="pokedex-open-button" onClick={() => setShowPokedex((current) => !current)}>{showPokedex ? "Fechar Pokédex" : "Abrir Pokédex"}</button></div>{showPokedex && <div className="pokedex-panel"><div className="pokedex-panel-heading"><strong>Pokédex</strong><small>Selecione um Pokémon para capturá-lo na sua Box.</small></div><div className="pokedex-filters"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar Pokémon..." /><select value={generationFilter} onChange={(event) => setGenerationFilter(event.target.value)}><option value="all">Todas as gerações</option>{Object.keys(generationRanges).map((generation) => <option key={generation} value={generation}>Geração {generation}</option>)}</select><select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option value="all">Todos os tipos</option>{allTypes.map((type) => <option key={type} value={type}>{typeNames[type] || type}</option>)}</select><select value={evolutionFilter} onChange={(event) => setEvolutionFilter(event.target.value)}><option value="all">Todas as evoluções</option><option value="final">Apenas última evolução</option></select></div>{evolutionLoading && evolutionFilter === "final" && <div className="pokedex-loading">Identificando cadeias evolutivas...</div>}<div className="pokedex-grid">{availablePokemon.map((pokemon) => { const captured = box.some((item) => item.id === pokemon.id); return <button className={captured ? "captured" : ""} key={pokemon.id} onClick={() => onCapture(pokemon)} title={captured ? `${pokemon.name} já está na Box` : `Capturar ${pokemon.name}`}><PokemonImage pokemon={pokemon} alt="" /><span>{pokemon.name}</span>{captured && <small>NA BOX</small>}</button>; })}</div></div>}{box.length ? <div className="box-grid">{box.map((pokemon) => <article className="box-pokemon" key={pokemon.id}><PokemonImage pokemon={pokemon} alt={pokemon.name} /><strong>{pokemon.name}</strong><small>{formatTypes(pokemon.types || [])}</small><button onClick={() => onAddToTeam(pokemon)}>Adicionar ao time</button><button className="box-remove-button" onClick={() => onRemove(pokemon.id)}>Remover da Box</button></article>)}</div> : <div className="collection-empty">Sua Box está vazia. Abra a Pokédex e selecione Pokémon para capturá-los.</div>}</section>;
}

function MovesPage({ team, movesByPokemon, setMovesByPokemon, chosenMoves, setChosenMoves }) {
  const [openPokemon, setOpenPokemon] = useState(null);
  const [activeSlot, setActiveSlot] = useState(null);
  const [loadingPokemon, setLoadingPokemon] = useState(null);
  const [loadingMove, setLoadingMove] = useState(null);
  const [moveFilter, setMoveFilter] = useState("");
  const [error, setError] = useState("");

  const openMovePicker = async (pokemon, slot) => {
    setError("");
    setMoveFilter("");
    setOpenPokemon(openPokemon === pokemon.id && activeSlot === slot ? null : pokemon.id);
    setActiveSlot(slot);
    if (movesByPokemon[pokemon.id]) return;
    setLoadingPokemon(pokemon.id);
    try {
      const moves = await loadPokemonMoves(pokemon.id, pokemon.baseId, pokemon.name);
      setMovesByPokemon((current) => ({ ...current, [pokemon.id]: moves }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoadingPokemon(null);
    }
  };

  const chooseMove = async (pokemon, slot, move) => {
    setError("");
    setLoadingMove(`${pokemon.id}-${slot}`);
    try {
      const details = await loadMove(move.url);
      setChosenMoves((current) => {
        const next = [...(current[pokemon.id] || [])];
        next[slot] = details;
        return { ...current, [pokemon.id]: next };
      });
      setOpenPokemon(null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoadingMove(null);
    }
  };

  const randomizeMoves = async (pokemon) => {
    setError("");
    setLoadingMove(`${pokemon.id}-random`);
    try {
      const available = movesByPokemon[pokemon.id] || await loadPokemonMoves(pokemon.id, pokemon.baseId, pokemon.name);
      if (!movesByPokemon[pokemon.id]) setMovesByPokemon((current) => ({ ...current, [pokemon.id]: available }));
      const randomMoves = await chooseRandomBattleMoves(pokemon, available);
      setChosenMoves((current) => ({ ...current, [pokemon.id]: randomMoves }));
      setOpenPokemon(null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoadingMove(null);
    }
  };

  return <section className="subpage"><div className="subpage-heading"><span className="section-label">Preparação</span><h2>Editar movimentos</h2><p>Monte os quatro golpes de cada Pokémon da sua equipe. Os dados vêm da PokéAPI.</p></div>{error && <div className="api-error">{error}</div>}{team.length ? <div className="moves-list">{team.map((pokemon) => <div className="move-card" key={pokemon.id}><img src={pokemon.image} alt={pokemon.name} /><div><h3>{pokemon.name}</h3><small>{formatTypes(pokemon.types)}</small><button className="card-random-button" onClick={() => randomizeMoves(pokemon)} disabled={loadingMove === `${pokemon.id}-random`}>{loadingMove === `${pokemon.id}-random` ? "Sorteando..." : "🎲 Randomizar golpes"}</button></div><div className="move-slots">{Array.from({ length: 4 }, (_, slot) => { const selected = chosenMoves[pokemon.id]?.[slot]; return <div className="move-slot" key={slot}><button className={selected ? "selected-move" : ""} onClick={() => openMovePicker(pokemon, slot)}>{selected ? <><strong>{selected.name.replaceAll("-", " ")}</strong><small>{moveTypeNames[selected.type] || selected.type} · {categoryNames[selected.category]}</small></> : loadingMove === `${pokemon.id}-${slot}` ? "Carregando..." : "Escolher golpe"}</button>{selected && <p className="move-effect">{selected.effect}</p>}{openPokemon === pokemon.id && activeSlot === slot && <div className="move-picker"><input autoFocus value={moveFilter} placeholder="Filtrar golpes..." onChange={(event) => setMoveFilter(event.target.value.toLowerCase())} />{loadingPokemon === pokemon.id ? <span>Buscando golpes...</span> : <>{(movesByPokemon[pokemon.id] || []).filter((move) => move.name.includes(moveFilter)).slice(0, 80).map((move) => <button key={move.name} onClick={() => chooseMove(pokemon, slot, move)}>{move.name.replaceAll("-", " ")}</button>)}<button className="random-move-button" onClick={() => randomizeMoves(pokemon)} disabled={loadingMove === `${pokemon.id}-random`}>{loadingMove === `${pokemon.id}-random` ? "Sorteando..." : "🎲 Randomizar golpes"}</button></>}</div>}</div>; })}</div></div>)}</div> : <EmptyPage text="Adicione Pokémon ao seu time para editar os movimentos." />}</section>;
}

function BattlesPage({ team, chosenMoves, pokemonCatalog, savedTeams }) {
  const [arenaMode, setArenaMode] = useState(null);
  const [tournament, setTournament] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeBattle, setActiveBattle] = useState(null);
  const [pendingBattleSetup, setPendingBattleSetup] = useState(null);
  const [battleLoading, setBattleLoading] = useState(false);
  const [reviewMode, setReviewMode] = useState(false);
  const [tournamentSize, setTournamentSize] = useState(8);
  const [directPlayerSource, setDirectPlayerSource] = useState("current");
  const [directEnemySource, setDirectEnemySource] = useState("current");
  const [directPlayerName, setDirectPlayerName] = useState("Treinador 1");
  const [directEnemyName, setDirectEnemyName] = useState("Treinador 2");
  const [directCustomTeams, setDirectCustomTeams] = useState({ player: [], enemy: [] });
  const [directBuilderSide, setDirectBuilderSide] = useState("player");
  const [directBuilderQuery, setDirectBuilderQuery] = useState("");
  const [campaign, setCampaign] = useState(null);
  const [campaignChoice, setCampaignChoice] = useState(null);
  const [campaignLoading, setCampaignLoading] = useState(false);
  const [campaignSwapIndex, setCampaignSwapIndex] = useState(null);
  const [campaignEntryChoice, setCampaignEntryChoice] = useState(null);
  const [savedCampaign, setSavedCampaign] = useState(() => {
    const saved = JSON.parse(localStorage.getItem("pokemon-campaign-save") || "null");
    return saved?.campaign || saved;
  });
  const [savedCampaignChoice, setSavedCampaignChoice] = useState(() => JSON.parse(localStorage.getItem("pokemon-campaign-save") || "null")?.campaignChoice || null);

  const saveCampaign = () => {
    if (!campaign) return;
    localStorage.setItem("pokemon-campaign-save", JSON.stringify({ campaign, campaignChoice }));
    setSavedCampaign(campaign);
    setSavedCampaignChoice(campaignChoice);
    setError("");
  };
  const continueCampaign = () => {
    if (!savedCampaign) return;
    setCampaign(savedCampaign);
    setCampaignChoice(savedCampaignChoice);
    setCampaignSwapIndex(null);
    setCampaignEntryChoice(null);
    setActiveBattle(null);
    setPendingBattleSetup(null);
  };

  const swapCampaignRosterPokemon = (index, draggedIndex = null) => {
    if (!campaign || index < 0 || index >= campaign.playerTeam.length) return;
    if (draggedIndex !== null) {
      if (draggedIndex < 0 || draggedIndex >= campaign.playerTeam.length || draggedIndex === index) return;
      const draggedIsReserve = draggedIndex >= campaign.titularCount;
      const targetIsReserve = index >= campaign.titularCount;
      if (draggedIsReserve === targetIsReserve) return;
      setCampaign((current) => {
        if (!current) return current;
        const playerTeam = [...current.playerTeam];
        [playerTeam[draggedIndex], playerTeam[index]] = [playerTeam[index], playerTeam[draggedIndex]];
        return { ...current, playerTeam };
      });
      return;
    }
    if (campaignSwapIndex === null) {
      setCampaignSwapIndex(index);
      return;
    }
    if (campaignSwapIndex === index) {
      setCampaignSwapIndex(null);
      return;
    }
    const selectedGroup = campaignSwapIndex < campaign.titularCount;
    const targetGroup = index < campaign.titularCount;
    if (selectedGroup === targetGroup) {
      setCampaignSwapIndex(index);
      return;
    }
    setCampaign((current) => {
      if (!current) return current;
      const playerTeam = [...current.playerTeam];
      [playerTeam[campaignSwapIndex], playerTeam[index]] = [playerTeam[index], playerTeam[campaignSwapIndex]];
      return { ...current, playerTeam };
    });
    setCampaignSwapIndex(null);
  };

  const getCampaignBasePool = (allowLegendaries = false) => pokemonCatalog.filter((pokemon) => {
    const baseId = pokemon.baseId || pokemon.id;
    return baseId === pokemon.id && pokemon.id <= 151 && (allowLegendaries || !campaignForbiddenLegendaryIds.has(pokemon.id)) && !pokemon.name.includes("-");
  });
  const getCampaignInitialPool = () => [...new Map([...pokemonCatalog, ...pokemonList]
    .filter((pokemon) => pokemon.id <= 151 && !campaignForbiddenLegendaryIds.has(pokemon.id) && !isExcludedForm(pokemon.name))
    .map((pokemon) => [pokemon.id, pokemon])).values()];
  const getCampaignPokemon = (id) => getCampaignBasePool().find((pokemon) => pokemon.id === id) || pokemonList.find((pokemon) => pokemon.id === id);
  const enrichCampaignPokemon = async (pokemon) => {
    const data = await loadPokemonData(pokemon.id);
    const availableMoves = await loadPokemonMoves(pokemon.id, pokemon.baseId, pokemon.name);
    return { ...pokemon, level: 20, stats: getPokemonStats(data), moves: await chooseRandomBattleMoves(pokemon, availableMoves), campaignStats: { wins: pokemon.campaignStats?.wins || 0, losses: pokemon.campaignStats?.losses || 0 } };
  };
  const recordCampaignPokemonStat = (index, field) => setCampaign((current) => current ? { ...current, playerTeam: current.playerTeam.map((pokemon, pokemonIndex) => pokemonIndex === index ? { ...pokemon, campaignStats: { wins: (pokemon.campaignStats?.wins || 0) + (field === "wins" ? 1 : 0), losses: (pokemon.campaignStats?.losses || 0) + (field === "losses" ? 1 : 0) } } : pokemon) } : current);
  const getCampaignChoices = (amount, excludedIds = [], allowLegendaries = false) => randomItems(getCampaignBasePool(allowLegendaries).filter((pokemon) => !excludedIds.includes(pokemon.id)), amount);

  const createCampaignStage = async (gymIndex) => {
    const gym = campaignGymDefinitions[gymIndex];
    const pool = getCampaignBasePool(gymIndex >= 7);
    const trainerSpritesForCampaign = randomItems(await loadTrainerSpritePool(), 5);
    const routeTeamSize = gymIndex === 0 ? 2 : gymIndex < 3 ? 3 : 4;
    const routeNames = Array.from({ length: 4 }, (_, index) => trainerNames[gymIndex * 4 + index] || `Treinador ${gymIndex * 4 + index + 1}`);
    const trainers = await Promise.all(routeNames.map(async (name, index) => {
      const trainer = await createRandomOpponent(name, `campaign-gym-${gymIndex}-trainer-${index}`, trainerSpritesForCampaign[index] || trainerSprites[index % trainerSprites.length], pool);
      return { ...trainer, team: trainer.team.slice(0, routeTeamSize), campaignLabel: `Treinador ${index + 1}/4` };
    }));
    const leaderPool = gym.ids.map((id) => getCampaignPokemon(id)).filter(Boolean);
    const leader = await createRandomOpponent(gym.name, `campaign-gym-${gymIndex}-leader`, trainerSpritesForCampaign[4] || trainerSprites[gymIndex % trainerSprites.length], leaderPool);
    trainers.push({ ...leader, team: leader.team.slice(0, gym.teamSize), campaignLabel: `Ginásio ${gymIndex + 1}/8`, isGymLeader: true, badge: gym.badge, gymType: gym.type });
    return trainers;
  };

  const createCampaignLeague = async (playerTeamOverride = null) => {
    const finalPool = campaignFinalKantoIds.map((id) => getCampaignPokemon(id)).filter(Boolean);
    const trainerSpritesForLeague = randomItems(await loadTrainerSpritePool(), 16);
    const leagueNames = buildTrainerNames(16).map((name, index) => `${name} Liga`);
    const opponents = await Promise.all(leagueNames.slice(0, 15).map(async (name, index) => {
      const trainer = await createRandomOpponent(name, `campaign-league-${index}`, trainerSpritesForLeague[index + 1] || trainerSprites[index % trainerSprites.length], finalPool);
      return { ...trainer, team: trainer.team.slice(0, 6), campaignLabel: "Liga de Kanto" };
    }));
    const playerTeam = (playerTeamOverride || campaign.playerTeam).slice(0, campaign.titularCount || 6);
    const trainers = [{ id: "campaign-player", name: "Você", isUser: true, trainerSprite: trainerSprites[0], team: playerTeam }, ...opponents];
    return { rounds: [createMatches(trainers)], currentRound: 0, champion: null };
  };

  const startCampaign = async () => {
    setCampaignLoading(true);
    setError("");
    setCampaignEntryChoice(null);
    try {
      const starterOptions = randomItems(getCampaignInitialPool(), 3);
      setCampaign({ generation: 1, region: "Kanto", gymIndex: 0, playerTeam: [], titularCount: 0, lives: 4, wins: 0, trainerPoints: 0, opponentIndex: 0, trainers: [], badges: [], phase: "setup" });
      setCampaignChoice({ type: "starter", options: starterOptions });
      setCampaignSwapIndex(null);
    } catch (requestError) {
      setError(`Não foi possível iniciar a campanha: ${requestError.message}`);
    } finally {
      setCampaignLoading(false);
    }
  };

  const getCampaignEvolutionChoices = () => (campaign?.playerTeam || [])
    .map((pokemon, index) => ({ index, pokemon, nextId: campaignEvolutionMap[pokemon.id], next: getCampaignPokemon(campaignEvolutionMap[pokemon.id]) }))
    .filter(({ next }) => next);

  const openCampaignChoice = (type) => {
    if (!campaign) return;
    const allowLegendaries = (campaign.gymIndex || 0) >= 7;
    const options = type === "capture"
      ? getCampaignChoices(3, campaign.playerTeam.map((pokemon) => pokemon.id), allowLegendaries)
      : getCampaignEvolutionChoices();
    setCampaignChoice({ ...campaignChoice, type, options });
  };

  const chooseCampaignOption = async (option) => {
    if (!campaign || !campaignChoice) return;
    setCampaignLoading(true);
    try {
      if (campaignChoice.type === "starter") {
        const starter = await enrichCampaignPokemon(option);
        const partnerOptions = getCampaignChoices(3, [option.id]);
        setCampaign((current) => ({ ...current, playerTeam: [starter], titularCount: 1 }));
        setCampaignChoice({ type: "partner", options: partnerOptions });
        return;
      }
      if (campaignChoice.type === "partner") {
        const partner = await enrichCampaignPokemon(option);
        const trainers = await createCampaignStage(0);
        setCampaign((current) => ({ ...current, playerTeam: [...current.playerTeam, partner], titularCount: 2, trainers, phase: "battle" }));
        setCampaignChoice(null);
        return;
      }
      if (campaignChoice.type === "move") {
        const selectedPokemon = campaign.playerTeam[option.index];
        const currentMoveNames = new Set((selectedPokemon.moves || []).map((move) => move.name));
        const available = await loadPokemonMoves(selectedPokemon.id, selectedPokemon.baseId, selectedPokemon.name);
        const candidates = randomItems(available.filter((move) => !currentMoveNames.has(move.name)), 2);
        const newMoves = await Promise.all(candidates.map((move) => move.url ? loadMove(move.url) : Promise.resolve(move)));
        setCampaignChoice({ ...campaignChoice, type: "move-select", pokemonIndex: option.index, pokemon: selectedPokemon, newMoves });
        return;
      }
      if (campaignChoice.type === "move-select") {
        let nextTeam = campaign.playerTeam;
        if (option.action === "replaceMove") {
          nextTeam = campaign.playerTeam.map((pokemon, index) => index === campaignChoice.pokemonIndex ? { ...pokemon, moves: (pokemon.moves || []).map((move, moveIndex) => moveIndex === option.currentIndex ? option.newMove : move) } : pokemon);
        }
        if (campaignChoice.nextReward) {
          setCampaign((current) => current ? { ...current, playerTeam: nextTeam, trainerPoints: 0, phase: "choice" } : current);
          setCampaignChoice({ type: "menu", options: [], advanceOpponent: false });
        } else if (campaignChoice.afterPhase === "league") {
          setCampaign((current) => current ? { ...current, playerTeam: nextTeam, phase: "league-loading" } : current);
          setCampaignChoice(null);
          setCampaignLoading(true);
          createCampaignLeague(nextTeam).then((league) => setCampaign((current) => current ? { ...current, league, phase: "league" } : current)).catch((requestError) => setError(`Não foi possível preparar a Liga: ${requestError.message}`)).finally(() => setCampaignLoading(false));
        } else {
          setCampaign((current) => current ? { ...current, playerTeam: nextTeam, phase: campaignChoice.afterPhase || "battle" } : current);
          setCampaignChoice(null);
        }
        return;
      }
      let nextTeam = campaign.playerTeam;
      if (campaignChoice.type === "capture") {
        if (campaign.playerTeam.length >= 9) {
          setCampaignChoice({ ...campaignChoice, type: "replace", newPokemon: option });
          return;
        }
        const captured = await enrichCampaignPokemon(option);
        nextTeam = [...nextTeam, captured];
      } else if (campaignChoice.type === "replace") {
        const replacement = await enrichCampaignPokemon(campaignChoice.newPokemon);
        nextTeam = campaign.playerTeam.map((pokemon, index) => index === option.index ? replacement : pokemon);
      } else {
        const evolved = await enrichCampaignPokemon(option.next);
        nextTeam = campaign.playerTeam.map((pokemon, index) => index === option.index ? { ...evolved, campaignStats: pokemon.campaignStats || { wins: 0, losses: 0 } } : pokemon);
      }
      setCampaign((current) => ({ ...current, playerTeam: nextTeam, titularCount: Math.min(6, nextTeam.length), trainerPoints: 0, opponentIndex: campaignChoice.advanceOpponent ? current.opponentIndex + 1 : current.opponentIndex, phase: "battle" }));
      setCampaignChoice(null);
    } catch (requestError) {
      setError(`Não foi possível concluir a escolha: ${requestError.message}`);
    } finally {
      setCampaignLoading(false);
    }
  };

  const beginCampaignBattle = () => {
    if (!campaign || campaign.phase !== "battle" || activeBattle || pendingBattleSetup) return;
    const enemy = campaign.trainers[campaign.opponentIndex];
    if (!enemy) return;
    beginBattle({
      id: `campaign-match-${campaign.opponentIndex}`,
      campaign: true,
      campaignOpponentIndex: campaign.opponentIndex,
      a: { id: "campaign-player", name: "Você", isUser: true, trainerSprite: trainerSprites[0], team: campaign.playerTeam.slice(0, Math.min(6, campaign.titularCount)) },
      b: enemy,
    });
  };

  const beginCampaignLeagueBattle = (match) => {
    if (!campaign?.league || campaign.phase !== "league" || activeBattle || pendingBattleSetup) return;
    const player = match.a.isUser ? match.a : match.b;
    const enemy = match.a.isUser ? match.b : match.a;
    beginBattle({ ...match, campaign: true, campaignLeague: true, campaignLeagueMatchId: match.id, a: player, b: enemy });
  };

  const beginCampaignLeagueReview = (match) => {
    if (!campaign?.league || campaign.phase !== "league" || activeBattle || pendingBattleSetup) return;
    beginReviewBattle({ ...match, campaignLeague: true, campaignLeagueMatchId: match.id });
  };

  const simulateCampaignLeagueMatch = () => {
    if (!campaign?.league || campaign.phase !== "league" || activeBattle || pendingBattleSetup || campaign.league.champion) return;
    const currentMatches = campaign.league.rounds[campaign.league.currentRound] || [];
    const target = currentMatches.find((match) => !match.winner);
    if (!target) return;
    const powerA = calculateTeamPower(target.a);
    const powerB = calculateTeamPower(target.b);
    const winner = Math.random() < powerA / (powerA + powerB) ? target.a : target.b;
    const resolved = currentMatches.map((match) => match.id === target.id ? { ...match, winner } : match);
    setCampaign((current) => current ? { ...current, league: { ...current.league, rounds: current.league.rounds.map((round, index) => index === current.league.currentRound ? resolved : round) } } : current);
  };

  const simulateCampaignLeagueRound = () => {
    if (!campaign?.league || campaign.phase !== "league" || activeBattle || pendingBattleSetup || campaign.league.champion) return;
    const currentMatches = campaign.league.rounds[campaign.league.currentRound] || [];
    const resolved = currentMatches.map((match) => {
      if (match.winner) return match;
      const powerA = calculateTeamPower(match.a);
      const powerB = calculateTeamPower(match.b);
      return { ...match, winner: Math.random() < powerA / (powerA + powerB) ? match.a : match.b };
    });
    const winners = resolved.map((match) => match.winner);
    const isFinal = winners.length === 1;
    setCampaign((current) => current ? { ...current, league: { ...current.league, rounds: isFinal ? current.league.rounds.map((round, index) => index === current.league.currentRound ? resolved : round) : [...current.league.rounds.map((round, index) => index === current.league.currentRound ? resolved : round), createMatches(winners)], currentRound: isFinal ? current.league.currentRound : current.league.currentRound + 1, champion: isFinal ? winners[0] : null } } : current);
  };

  const startTournament = async (asReview = false) => {
    setLoading(true);
    setError("");
    try {
      const userTeam = await Promise.all(team.map(async (pokemon) => {
        const pokemonData = await loadPokemonData(pokemon.id);
        let moves = chosenMoves[pokemon.id] || [];
        if (!moves.length) {
          const available = await loadPokemonMoves(pokemon.id, pokemon.baseId, pokemon.name);
          moves = await chooseRandomBattleMoves(pokemon, available);
        }
        return { ...pokemon, level: 100, stats: getPokemonStats(pokemonData), moves };
      }));
      const opponentCount = tournamentSize - 1;
      const names = buildTrainerNames(opponentCount);
      const availableTrainerSprites = randomItems(await loadTrainerSpritePool(), tournamentSize);
      const opponents = await Promise.all(names.map((name, index) => createRandomOpponent(name, `opponent-${index}`, availableTrainerSprites[index + 1] || trainerSprites[index % trainerSprites.length], pokemonCatalog)));
      const trainers = [{ id: "user", name: "Você", isUser: true, trainerSprite: availableTrainerSprites[0] || trainerSprites[0], team: userTeam }, ...opponents];
      setTournament({ rounds: [createMatches(trainers)], currentRound: 0, champion: null, eliminated: false });
      setReviewMode(asReview);
    } catch (requestError) {
      setError(`Não foi possível preparar o torneio: ${requestError.message}`);
    } finally {
      setLoading(false);
    }
  };

  const simulateRound = () => {
    if (!tournament || tournament.champion || (tournament.eliminated && !reviewMode)) return;
    const currentMatches = tournament.rounds[tournament.currentRound];
    if (!reviewMode && currentMatches.some((match) => !match.winner && (match.a.isUser || match.b.isUser))) {
      setError("Entre na sua batalha antes de avançar a rodada.");
      return;
    }
    const resolved = currentMatches.map((match) => {
      if (match.winner) return match;
      const powerA = calculateTeamPower(match.a);
      const powerB = calculateTeamPower(match.b);
      const chanceA = powerA / (powerA + powerB);
      const winner = Math.random() < chanceA ? match.a : match.b;
      return { ...match, winner };
    });
    const winners = resolved.map((match) => match.winner);
    const isFinal = winners.length === 1;
    setTournament((current) => ({
      ...current,
      rounds: isFinal ? current.rounds.map((round, index) => index === current.currentRound ? resolved : round) : [...current.rounds.map((round, index) => index === current.currentRound ? resolved : round), createMatches(winners)],
      currentRound: isFinal ? current.currentRound : current.currentRound + 1,
      champion: isFinal ? winners[0] : null,
    }));
  };

  const simulateOneMatch = () => {
    if (!tournament || tournament.champion || (tournament.eliminated && !reviewMode)) return;
    const currentMatches = tournament.rounds[tournament.currentRound];
    const target = currentMatches.find((match) => !match.winner && (reviewMode || (!match.a.isUser && !match.b.isUser)));
    if (!target) {
      setError(reviewMode ? "Não há uma luta disponível nesta rodada." : "Não há uma luta de IA disponível nesta rodada.");
      return;
    }
    const winner = Math.random() < calculateTeamPower(target.a) / (calculateTeamPower(target.a) + calculateTeamPower(target.b)) ? target.a : target.b;
    const resolved = currentMatches.map((match) => match.id === target.id ? { ...match, winner } : match);
    if (!resolved.every((match) => match.winner)) {
      setTournament((current) => ({ ...current, rounds: current.rounds.map((round, index) => index === current.currentRound ? resolved : round) }));
      return;
    }
    const winners = resolved.map((match) => match.winner);
    const isFinal = winners.length === 1;
    setTournament((current) => ({
      ...current,
      rounds: isFinal ? current.rounds.map((round, index) => index === current.currentRound ? resolved : round) : [...current.rounds.map((round, index) => index === current.currentRound ? resolved : round), createMatches(winners)],
      currentRound: isFinal ? current.currentRound : current.currentRound + 1,
      champion: isFinal ? winners[0] : null,
    }));
  };

  const reviewNextMatch = () => {
    if (!tournament || activeBattle || tournament.champion || (tournament.eliminated && !reviewMode)) return;
    const match = (tournament.rounds[tournament.currentRound] || []).find((item) => !item.winner && (reviewMode || (!item.a.isUser && !item.b.isUser)));
    if (!match) {
      setError(reviewMode ? "Não há uma luta disponível para revisar nesta rodada." : "Não há uma luta de IA disponível para revisar nesta rodada.");
      return;
    }
    beginReviewBattle(match);
  };

  const beginBattle = (match) => {
    const player = match.a.isUser ? match.a : match.b;
    const enemy = match.a.isUser ? match.b : match.a;
    setError("");
    setPendingBattleSetup({ match, player, enemy });
  };

  const confirmBattleStart = async (playerIndex) => {
    if (!pendingBattleSetup) return;
    const { match, player, enemy } = pendingBattleSetup;
    const enemyIndex = randomTeamIndex(enemy.team);
    if (playerIndex < 0 || enemyIndex < 0) {
      setError("Os dois treinadores precisam ter pelo menos um Pokémon.");
      return;
    }
    setBattleLoading(true);
    setError("");
    setPendingBattleSetup(null);
    try {
      const enrichTrainer = async (trainer) => ({
        ...trainer,
        team: await Promise.all(trainer.team.map(async (pokemon) => {
          const data = await loadPokemonData(pokemon.id);
          let moves = pokemon.moves || [];
          if (!moves.length) {
            const available = await loadPokemonMoves(pokemon.id, pokemon.baseId, pokemon.name);
            moves = await chooseRandomBattleMoves(pokemon, available);
          } else {
            moves = await Promise.all(moves.map((move) => move.url ? loadMove(move.url) : Promise.resolve(move)));
          }
          return { ...pokemon, level: 100, stats: pokemon.stats || getPokemonStats(data), moves };
        })),
      });
      const [enrichedPlayer, enrichedEnemy, battleApiSnapshot] = await Promise.all([enrichTrainer(player), enrichTrainer(enemy), loadBattleApiSnapshot()]);
      const playerPokemon = enrichedPlayer.team[playerIndex];
      const enemyPokemon = enrichedEnemy.team[enemyIndex];
      if (match.campaign) {
        enrichedPlayer.team.campaignBattleLimit = Math.min(match.a.team.length, match.b.team.length);
        enrichedPlayer.team.campaignUsedPlayerIndexes = [playerIndex];
      }
      setActiveBattle({
        matchId: match.id,
        campaign: Boolean(match.campaign),
        campaignLeague: Boolean(match.campaignLeague),
        campaignLeagueMatchId: match.campaignLeagueMatchId,
        campaignOpponentIndex: match.campaignOpponentIndex,
        campaignBattleLimit: match.campaign ? Math.min(match.a.team.length, match.b.team.length) : null,
        campaignUsedPlayerIndexes: match.campaign ? [playerIndex] : null,
        player: enrichedPlayer,
        enemy: enrichedEnemy,
        playerIndex,
        enemyIndex,
        playerHp: getMaxHp(playerPokemon),
        enemyHp: getMaxHp(enemyPokemon),
        faintedPlayer: [],
        faintedEnemy: [],
        playerBoosts: { [playerIndex]: {} },
        enemyBoosts: { [enemyIndex]: {} },
        playerStatuses: { [playerIndex]: emptyStatus() },
        enemyStatuses: { [enemyIndex]: emptyStatus() },
        playerKOs: 0,
        playerSwitchTokens: 0,
        battleApiSnapshot,
        turn: 0,
        animations: [],
        resolving: false,
        log: [`${playerPokemon.name} entrou na batalha contra ${enemyPokemon.name}!`],
        finished: false,
      });
    } catch (requestError) {
      setError(`Não foi possível carregar os golpes da batalha: ${requestError.message}`);
    } finally {
      setBattleLoading(false);
    }
  };

  const beginReviewBattle = async (match) => {
    setBattleLoading(true);
    setError("");
    try {
      const enrichTrainer = async (trainer) => ({
        ...trainer,
        team: await Promise.all(trainer.team.map(async (pokemon) => {
          const data = await loadPokemonData(pokemon.id);
          let moves = pokemon.moves || [];
          if (!moves.length) {
            const available = await loadPokemonMoves(pokemon.id, pokemon.baseId, pokemon.name);
            moves = await chooseRandomBattleMoves(pokemon, available);
          } else {
            moves = await Promise.all(moves.map((move) => move.url ? loadMove(move.url) : Promise.resolve(move)));
          }
          return { ...pokemon, level: 100, stats: pokemon.stats || getPokemonStats(data), moves };
        })),
      });
      const [player, enemy] = await Promise.all([enrichTrainer(match.a), enrichTrainer(match.b)]);
      const playerIndex = randomTeamIndex(player.team);
      const enemyIndex = randomTeamIndex(enemy.team);
      const playerPokemon = player.team[playerIndex];
      const enemyPokemon = enemy.team[enemyIndex];
      setActiveBattle({
        matchId: match.id,
        review: true,
        campaignLeague: Boolean(match.campaignLeague),
        campaignLeagueMatchId: match.campaignLeagueMatchId,
        player,
        enemy,
        playerIndex,
        enemyIndex,
        playerHp: getMaxHp(playerPokemon),
        enemyHp: getMaxHp(enemyPokemon),
        faintedPlayer: [],
        faintedEnemy: [],
        playerBoosts: { [playerIndex]: {} },
        enemyBoosts: { [enemyIndex]: {} },
        playerStatuses: { [playerIndex]: emptyStatus() },
        enemyStatuses: { [enemyIndex]: emptyStatus() },
        playerKOs: 0,
        playerSwitchTokens: 0,
        turn: 0,
        animations: [],
        resolving: false,
        log: [`${playerPokemon.name} entrou na revisão contra ${enemyPokemon.name}!`],
        finished: false,
      });
    } catch (requestError) {
      setError(`Não foi possível revisar essa luta: ${requestError.message}`);
    } finally {
      setBattleLoading(false);
    }
  };

  const finishBattle = (winner) => {
    if (activeBattle.campaignLeague) {
      setCampaign((current) => {
        if (!current?.league) return current;
        const rounds = current.league.rounds.map((round, index) => index === current.league.currentRound ? round.map((match) => match.id === activeBattle.campaignLeagueMatchId ? { ...match, winner } : match) : round);
        return { ...current, league: { ...current.league, rounds } };
      });
      setActiveBattle(null);
      return;
    }
    if (activeBattle.campaign) {
      const playerWon = winner.id === "campaign-player";
      setActiveBattle(null);
      if (!playerWon) {
        const remainingLives = Math.max(0, (campaign?.lives || 0) - 1);
        const lostToGymLeader = campaign?.trainers[activeBattle.campaignOpponentIndex]?.isGymLeader;
        setCampaign((current) => current ? {
          ...current,
          lives: remainingLives,
          wins: current.wins,
          opponentIndex: lostToGymLeader ? 0 : activeBattle.campaignOpponentIndex + 1,
          phase: remainingLives === 0 ? "lost" : "battle",
        } : current);
        return;
      }
      const nextWins = (campaign?.wins || 0) + 1;
      const defeatedGym = campaign?.trainers[activeBattle.campaignOpponentIndex]?.isGymLeader;
      if (defeatedGym) {
        const currentGymIndex = campaign.gymIndex || 0;
        const currentGym = campaignGymDefinitions[currentGymIndex];
        const nextGymIndex = currentGymIndex + 1;
        const nextBadgeCount = campaign.badges.length + (campaign.badges.includes(currentGym.badge) ? 0 : 1);
        const extraLife = nextBadgeCount % 3 === 0 ? 1 : 0;
        const moveReward = nextBadgeCount % 4 === 0;
        if (!campaignGymDefinitions[nextGymIndex]) {
          if (moveReward) setCampaignChoice({ type: "move", options: [], nextReward: false, afterPhase: "league" });
          setCampaign((current) => current ? { ...current, wins: nextWins, lives: current.lives + extraLife, badges: current.badges.includes(currentGym.badge) ? current.badges : [...current.badges, currentGym.badge], phase: moveReward ? "move-choice" : "league-loading" } : current);
          if (!moveReward) {
            setCampaignLoading(true);
            createCampaignLeague().then((league) => setCampaign((current) => current ? { ...current, league, phase: "league" } : current)).catch((requestError) => setError(`Não foi possível preparar a Liga: ${requestError.message}`)).finally(() => setCampaignLoading(false));
          }
          return;
        }
        const rewardAfterGym = (campaign?.trainerPoints || 0) >= 4;
        setCampaign((current) => current ? { ...current, wins: nextWins, lives: current.lives + extraLife, gymIndex: nextGymIndex, opponentIndex: 0, badges: current.badges.includes(currentGym.badge) ? current.badges : [...current.badges, currentGym.badge], trainers: [], phase: "loading-stage" } : current);
        setCampaignChoice(null);
        setCampaignLoading(true);
        createCampaignStage(nextGymIndex).then((trainers) => {
          setCampaign((current) => current ? { ...current, trainers, phase: moveReward ? "move-choice" : rewardAfterGym ? "choice" : "battle" } : current);
          if (moveReward) setCampaignChoice({ type: "move", options: [], nextReward: rewardAfterGym, afterPhase: "battle", advanceOpponent: false });
          else if (rewardAfterGym) setCampaignChoice({ type: "menu", options: [], advanceOpponent: false });
        }).catch((requestError) => {
          setError(`Não foi possível preparar o próximo caminho: ${requestError.message}`);
          setCampaign((current) => current ? { ...current, phase: "battle" } : current);
        }).finally(() => setCampaignLoading(false));
        return;
      }
      const nextTrainerPoints = (campaign?.trainerPoints || 0) + 1;
      setCampaign((current) => current ? { ...current, wins: nextWins, trainerPoints: nextTrainerPoints, phase: nextTrainerPoints >= 4 ? "choice" : "battle" } : current);
      if (nextTrainerPoints >= 4) {
        setCampaignChoice({ type: "menu", options: [], advanceOpponent: true });
      } else {
        setCampaign((current) => current ? { ...current, opponentIndex: activeBattle.campaignOpponentIndex + 1 } : current);
      }
      return;
    }
    const lostAsPlayer = !activeBattle.review && !winner.isUser && winner.id !== "user";
    setTournament((current) => {
      if (!current) return current;
      const rounds = current.rounds.map((round, index) => index === current.currentRound ? round.map((match) => match.id === activeBattle.matchId ? { ...match, winner } : match) : round);
      return { ...current, rounds, eliminated: activeBattle.review ? false : lostAsPlayer };
    });
    if (lostAsPlayer) setReviewMode(true);
    setActiveBattle(null);
  };

  const getDirectTeam = (source, side) => source === "current"
    ? team
    : source === "build"
      ? directCustomTeams[side]
      : savedTeams.find((savedTeam) => String(savedTeam.id) === source)?.team || [];

  const setDirectTeamSource = (side, source) => {
    if (side === "player") setDirectPlayerSource(source);
    else setDirectEnemySource(source);
    if (source === "build") setDirectBuilderSide(side);
  };

  const startDirectBattle = async (watchOnly = false) => {
    // Keep an isolated snapshot so the battle can add HP/status/move data
    // without changing the teams selected in this screen or mixing both sides.
    const cloneTeam = (source, side) => getDirectTeam(source, side).map((pokemon) => ({
      ...pokemon,
      types: [...(pokemon.types || [])],
      moves: pokemon.moves ? pokemon.moves.map((move) => ({ ...move })) : undefined,
    }));
    const playerTeam = cloneTeam(directPlayerSource, "player");
    const enemyTeam = cloneTeam(directEnemySource, "enemy");
    if (!playerTeam.length || !enemyTeam.length) {
      setError("Escolha dois times antes de iniciar a batalha.");
      return;
    }
    const match = {
      id: `direct-${Date.now()}`,
      a: { id: "direct-player", name: directPlayerName.trim() || "Treinador 1", isUser: true, trainerSprite: trainerSprites[0], team: playerTeam },
      b: { id: "direct-enemy", name: directEnemyName.trim() || "Treinador 2", trainerSprite: trainerSprites[1], team: enemyTeam },
    };
    if (watchOnly) await beginReviewBattle(match);
    else await beginBattle(match);
  };

  const playMove = (move) => {
    if (!activeBattle || activeBattle.finished || activeBattle.resolving) return;
    const playerPokemon = activeBattle.player.team[activeBattle.playerIndex];
    const enemyPokemon = activeBattle.enemy.team[activeBattle.enemyIndex];
    playerPokemon.status = activeBattle.playerStatuses[activeBattle.playerIndex] || emptyStatus();
    enemyPokemon.status = activeBattle.enemyStatuses[activeBattle.enemyIndex] || emptyStatus();
    const playerSpeed = getBattleStat(playerPokemon, "speed") * (playerPokemon.status.condition === "par" ? 0.5 : 1) * getStageMultiplier((activeBattle.playerBoosts[activeBattle.playerIndex] || {}).speed);
    const enemySpeed = getBattleStat(enemyPokemon, "speed") * (enemyPokemon.status.condition === "par" ? 0.5 : 1) * getStageMultiplier((activeBattle.enemyBoosts[activeBattle.enemyIndex] || {}).speed);
    const enemyMove = chooseBestBattleMove(enemyPokemon, playerPokemon);
    const actions = playerSpeed >= enemySpeed ? [{ side: "player", move }, { side: "enemy", move: enemyMove }] : [{ side: "enemy", move: enemyMove }, { side: "player", move }];
    let next = { ...activeBattle, turn: (activeBattle.turn || 0) + 1, resolving: true, animations: actions.map((action, index) => ({ id: `${activeBattle.turn}-${index}-${action.move.name}`, side: action.side, type: action.move.type, asset: getAttackEffectAsset(action.move), symbol: animationSymbols[action.move.type] || "✦" })), log: [...activeBattle.log, `--- Turno ${(activeBattle.turn || 0) + 1} ---`], playerBoosts: { ...activeBattle.playerBoosts }, enemyBoosts: { ...activeBattle.enemyBoosts }, playerStatuses: { ...activeBattle.playerStatuses }, enemyStatuses: { ...activeBattle.enemyStatuses } };

    for (const action of actions) {
      const attacker = action.side === "player" ? next.player.team[next.playerIndex] : next.enemy.team[next.enemyIndex];
      const defender = action.side === "player" ? next.enemy.team[next.enemyIndex] : next.player.team[next.playerIndex];
      const attackerIndex = action.side === "player" ? next.playerIndex : next.enemyIndex;
      const statuses = action.side === "player" ? next.playerStatuses : next.enemyStatuses;
      const statusResult = canAct(statuses[attackerIndex] || emptyStatus(), action.move);
      statuses[attackerIndex] = statusResult.status;
      if (statusResult.message) next.log.push(`${attacker.name} ${statusResult.message}`);
      if (!statusResult.allowed) continue;
      const attackerBoosts = action.side === "player" ? (next.playerBoosts[attackerIndex] || {}) : (next.enemyBoosts[attackerIndex] || {});
      const defenderBoosts = action.side === "player" ? (next.enemyBoosts[next.enemyIndex] || {}) : (next.playerBoosts[next.playerIndex] || {});
      const multiplier = getTypeMultiplier(action.move.type, defender.types);
      const damage = getDamage(attacker, action.move, defender, attackerBoosts, defenderBoosts);
      const prefix = action.side === "player" ? "Você" : "Adversário";
      const recipientSide = moveTargetsSelf(action.move) ? action.side : (action.side === "player" ? "enemy" : "player");
      const recipientIndex = recipientSide === "player" ? next.playerIndex : next.enemyIndex;
      const recipientBoosts = recipientSide === "player" ? (next.playerBoosts[recipientIndex] || {}) : (next.enemyBoosts[recipientIndex] || {});
      const boosts = applyStatChanges(recipientBoosts, action.move.statChanges);
      if (recipientSide === "player") next.playerBoosts[recipientIndex] = boosts;
      else next.enemyBoosts[recipientIndex] = boosts;
      next.log.push(`${prefix}: ${attacker.name} usou ${moveLabel(action.move)}${damage ? ` e causou ${damage} de dano.` : "."}`);
      next.log.push(`${getEffectivenessMessage(multiplier)}`);
      if (action.move.statChanges.length) next.log.push(`${recipientSide === action.side ? attacker.name : defender.name}: ${formatBoosts(boosts).join(", ") || "atributos alterados"}.`);
      if (action.side === "player") next.enemyHp = Math.max(0, next.enemyHp - damage);
      else next.playerHp = Math.max(0, next.playerHp - damage);
      const statusTargetSide = moveTargetsSelf(action.move) ? action.side : (action.side === "player" ? "enemy" : "player");
      const targetStatuses = statusTargetSide === "player" ? next.playerStatuses : next.enemyStatuses;
      const targetIndex = statusTargetSide === "player" ? next.playerIndex : next.enemyIndex;
      const newStatus = applyMoveStatus(targetStatuses[targetIndex] || emptyStatus(), action.move);
      if (newStatus.condition !== (targetStatuses[targetIndex] || {}).condition) {
        targetStatuses[targetIndex] = newStatus;
        next.log.push(`${defender.name} ficou ${statusNames[newStatus.condition]} (${statusLabels[newStatus.condition]}).`);
      }
      const targetHp = action.side === "player" ? next.enemyHp : next.playerHp;
      if (targetHp === 0) {
        const targetIsEnemy = action.side === "player";
        next.log.push(`${defender.name} desmaiou!`);
        if (next.campaign && targetIsEnemy && action.side === "player") recordCampaignPokemonStat(attackerIndex, "wins");
        if (next.campaign && !targetIsEnemy) recordCampaignPokemonStat(next.playerIndex, "losses");
        const fainted = targetIsEnemy ? [...next.faintedEnemy, next.enemyIndex] : [...next.faintedPlayer, next.playerIndex];
        const targetTeam = targetIsEnemy ? next.enemy.team : next.player.team;
        next.pendingReplacement = { side: targetIsEnemy ? "enemy" : "player", fainted };
        if (targetIsEnemy) next.faintedEnemy = fainted;
        else next.faintedPlayer = fainted;
        if (targetIsEnemy) {
          next.playerKOs += 1;
          if (next.playerKOs % 2 === 0) next.playerSwitchTokens += 1;
        }
        if (!targetIsEnemy && next.campaign && next.campaignUsedPlayerIndexes.length >= next.campaignBattleLimit && next.campaignUsedPlayerIndexes.every((index) => fainted.includes(index))) {
          next.pendingReplacement = { side: "player", fainted, campaignDefeated: true };
        }
        break;
      }
    }
    if (!next.pendingReplacement) {
      for (const side of ["player", "enemy"]) {
        const index = side === "player" ? next.playerIndex : next.enemyIndex;
        const pokemon = side === "player" ? next.player.team[index] : next.enemy.team[index];
        const statuses = side === "player" ? next.playerStatuses : next.enemyStatuses;
        const currentStatus = statuses[index] || emptyStatus();
        const residual = getResidualDamage(pokemon, currentStatus);
        if (residual) {
          if (side === "player") next.playerHp = Math.max(0, next.playerHp - residual);
          else next.enemyHp = Math.max(0, next.enemyHp - residual);
          next.log.push(`${pokemon.name} sofreu ${residual} de dano por ${statusNames[currentStatus.condition]}.`);
          if (currentStatus.condition === "tox") statuses[index] = { ...currentStatus, toxicTurns: (currentStatus.toxicTurns || 1) + 1 };
          if ((side === "player" ? next.playerHp : next.enemyHp) === 0) {
            next.log.push(`${pokemon.name} desmaiou!`);
            if (next.campaign && side === "player") recordCampaignPokemonStat(index, "losses");
            const fainted = side === "player" ? [...next.faintedPlayer, index] : [...next.faintedEnemy, index];
            if (side === "player") next.faintedPlayer = fainted;
            else next.faintedEnemy = fainted;
            if (side === "enemy") {
              next.playerKOs += 1;
              if (next.playerKOs % 2 === 0) next.playerSwitchTokens += 1;
            }
            next.pendingReplacement = { side, fainted };
            break;
          }
        }
      }
    }
    setActiveBattle(next);
    window.setTimeout(() => {
      if (next.pendingReplacement) {
        const { side, fainted } = next.pendingReplacement;
        const targetTeam = side === "enemy" ? next.enemy.team : next.player.team;
        const campaignPlayerDefeated = side === "player" && next.campaign && next.campaignUsedPlayerIndexes.length >= next.campaignBattleLimit && next.campaignUsedPlayerIndexes.every((index) => fainted.includes(index));
        if (fainted.length === targetTeam.length || campaignPlayerDefeated) {
          finishBattle(side === "enemy" ? next.player : next.enemy);
          return;
        }
        if (side === "player" && !next.review) {
          setActiveBattle((current) => ({ ...current, resolving: false }));
          return;
        }
        const opponent = side === "enemy" ? next.player.team[next.playerIndex] : next.enemy.team[next.enemyIndex];
        const nextIndex = getNextAvailableIndex(targetTeam, fainted, opponent);
        const nextPokemon = targetTeam[nextIndex];
        setActiveBattle((current) => ({ ...current, resolving: false, pendingReplacement: null, ...(side === "enemy" ? { enemyIndex: nextIndex, enemyHp: getMaxHp(nextPokemon), enemyBoosts: { ...current.enemyBoosts, [nextIndex]: {} }, enemyStatuses: { ...current.enemyStatuses, [nextIndex]: emptyStatus() } } : { playerIndex: nextIndex, playerHp: getMaxHp(nextPokemon), playerBoosts: { ...current.playerBoosts, [nextIndex]: {} }, playerStatuses: { ...current.playerStatuses, [nextIndex]: emptyStatus() } }), log: [...current.log, `${nextPokemon.name} entrou na batalha!`] }));
        return;
      }
      setActiveBattle((current) => current ? { ...current, resolving: false } : current);
    }, 900);
  };

  useEffect(() => {
    if (!activeBattle?.review || activeBattle.resolving || activeBattle.finished) return undefined;
    const timer = window.setTimeout(() => {
      const pokemon = activeBattle.player.team[activeBattle.playerIndex];
      const opponent = activeBattle.enemy.team[activeBattle.enemyIndex];
      const move = chooseBestBattleMove(pokemon, opponent);
      if (move) playMove(move);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [activeBattle]);

  const switchPokemon = (nextIndex) => {
    const forcedReplacement = activeBattle?.pendingReplacement?.side === "player";
    const campaignNewPokemon = activeBattle?.campaign && !activeBattle.campaignUsedPlayerIndexes.includes(nextIndex);
    if (!activeBattle || (activeBattle.resolving && !forcedReplacement) || (!forcedReplacement && !activeBattle.campaign && activeBattle.playerSwitchTokens < 1) || (campaignNewPokemon && activeBattle.campaignUsedPlayerIndexes.length >= activeBattle.campaignBattleLimit) || nextIndex === activeBattle.playerIndex || activeBattle.faintedPlayer.includes(nextIndex)) return;
    const nextPokemon = activeBattle.player.team[nextIndex];
    const campaignUsedPlayerIndexes = activeBattle.campaign ? [...new Set([...activeBattle.campaignUsedPlayerIndexes, nextIndex])] : activeBattle.campaignUsedPlayerIndexes;
    if (activeBattle.campaign) activeBattle.player.team.campaignUsedPlayerIndexes = campaignUsedPlayerIndexes;
    if (forcedReplacement) {
      setActiveBattle({
        ...activeBattle,
        playerIndex: nextIndex,
        playerHp: getMaxHp(nextPokemon),
        playerBoosts: { ...activeBattle.playerBoosts, [nextIndex]: {} },
        playerStatuses: { ...activeBattle.playerStatuses, [nextIndex]: emptyStatus() },
        campaignUsedPlayerIndexes,
        pendingReplacement: null,
        resolving: false,
        log: [...activeBattle.log, `${nextPokemon.name} entrou na batalha!`],
      });
      return;
    }
    const enemyPokemon = activeBattle.enemy.team[activeBattle.enemyIndex];
    nextPokemon.status = activeBattle.playerStatuses[nextIndex] || emptyStatus();
    enemyPokemon.status = activeBattle.enemyStatuses[activeBattle.enemyIndex] || emptyStatus();
    const enemyMove = chooseBestBattleMove(enemyPokemon, nextPokemon);
    const enemyBoost = activeBattle.enemyBoosts[activeBattle.enemyIndex] || {};
    const damage = getDamage(enemyPokemon, enemyMove, nextPokemon, enemyBoost, activeBattle.playerBoosts[nextIndex] || {});
    const playerHp = Math.max(0, getMaxHp(nextPokemon) - damage);
    const enemyBoosts = { ...activeBattle.enemyBoosts, [activeBattle.enemyIndex]: applyStatChanges(enemyBoost, enemyMove.statChanges) };
    const playerStatuses = { ...activeBattle.playerStatuses, [nextIndex]: applyMoveStatus(activeBattle.playerStatuses[nextIndex] || emptyStatus(), enemyMove) };
    const log = [...activeBattle.log, `--- Turno ${(activeBattle.turn || 0) + 1} ---`, `Você trocou para ${nextPokemon.name}.`, `Adversário: ${enemyPokemon.name} usou ${moveLabel(enemyMove)} e causou ${damage} de dano.`, getEffectivenessMessage(getTypeMultiplier(enemyMove.type, nextPokemon.types))];
    const animations = [{ id: `${activeBattle.turn}-switch-${enemyMove.name}`, side: "enemy", type: enemyMove.type, asset: getAttackEffectAsset(enemyMove), symbol: animationSymbols[enemyMove.type] || "✦" }];
    if (enemyMove.statChanges.length) log.push(`${enemyPokemon.name}: ${formatBoosts(enemyBoosts[activeBattle.enemyIndex]).join(", ") || "atributos alterados"}.`);
    if (playerHp === 0) {
      const faintedPlayer = [...activeBattle.faintedPlayer, nextIndex];
      if (activeBattle.campaign) recordCampaignPokemonStat(nextIndex, "losses");
      log.push(`${nextPokemon.name} desmaiou!`);
      const campaignPlayerDefeated = activeBattle.campaign && campaignUsedPlayerIndexes.length >= activeBattle.campaignBattleLimit && campaignUsedPlayerIndexes.every((index) => faintedPlayer.includes(index));
      if (faintedPlayer.length === activeBattle.player.team.length || campaignPlayerDefeated) {
        finishBattle(activeBattle.enemy);
        return;
      }
      const fallbackTeam = activeBattle.campaign && campaignUsedPlayerIndexes.length >= activeBattle.campaignBattleLimit
        ? activeBattle.player.team.filter((pokemon, index) => campaignUsedPlayerIndexes.includes(index))
        : activeBattle.player.team;
      const fallbackIndex = activeBattle.campaign && campaignUsedPlayerIndexes.length >= activeBattle.campaignBattleLimit
        ? campaignUsedPlayerIndexes.find((index) => !faintedPlayer.includes(index)) ?? -1
        : getNextAvailableIndex(fallbackTeam, faintedPlayer, enemyPokemon);
      const fallbackPokemon = activeBattle.player.team[fallbackIndex];
      setActiveBattle({ ...activeBattle, turn: (activeBattle.turn || 0) + 1, animations, playerIndex: fallbackIndex, playerHp: getMaxHp(fallbackPokemon), faintedPlayer, enemyBoosts, playerStatuses, playerSwitchTokens: activeBattle.playerSwitchTokens - 1, campaignUsedPlayerIndexes, log: [...log, `${fallbackPokemon.name} entrou na batalha!`] });
      return;
    }
    setActiveBattle({ ...activeBattle, turn: (activeBattle.turn || 0) + 1, animations, playerIndex: nextIndex, playerHp, enemyBoosts, playerStatuses, playerSwitchTokens: activeBattle.playerSwitchTokens - 1, campaignUsedPlayerIndexes, log: [...log, activeBattle.campaign ? `${nextPokemon.name} entrou na batalha.` : `Trocas disponíveis restantes: ${activeBattle.playerSwitchTokens - 1}.`] });
  };

  if (!arenaMode) {
    return <section className="subpage arena-mode-page">
      <div className="subpage-heading"><span className="section-label">Arena</span><h2>Torneio Pokémon</h2><p>Escolha como você quer jogar antes de entrar na arena.</p></div>
      {!team.length && <div className="api-error">Monte ou carregue um time antes de começar.</div>}
      <div className="arena-mode-grid">
        <button className="arena-mode-card" onClick={() => { setArenaMode("campaign"); setCampaignEntryChoice("menu"); }} disabled={campaignLoading}><span className="arena-mode-icon">🌿</span><strong>Campanha Kanto</strong><small>Comece com um inicial, capture Pokémon e enfrente treinadores até Brock.</small></button>
        <button className="arena-mode-card" onClick={() => setArenaMode("competition")} disabled={!team.length}><span className="arena-mode-icon">🏆</span><strong>Competição</strong><small>Jogue com o time selecionado e avance pelas rodadas do torneio.</small></button>
        <button className="arena-mode-card" onClick={() => setArenaMode("review")} disabled={!team.length}><span className="arena-mode-icon">▶</span><strong>Review / Replay</strong><small>Apenas assista às lutas e simule todas ou uma luta por vez.</small></button>
        <button className="arena-mode-card" onClick={() => setArenaMode("battle")} disabled={!team.length}><span className="arena-mode-icon">⚔</span><strong>Batalha</strong><small>Escolha dois times e acompanhe uma batalha individual.</small></button>
      </div>
    </section>;
  }

  if (arenaMode === "battle") {
    const builderTeam = directCustomTeams[directBuilderSide];
    const builderOptions = pokemonCatalog
      .filter((pokemon) => pokemon.name.toLowerCase().includes(directBuilderQuery.toLowerCase()))
      .slice(0, 48);
    const toggleDirectPokemon = (pokemon) => setDirectCustomTeams((current) => {
      const selected = current[directBuilderSide];
      const exists = selected.some((item) => item.id === pokemon.id);
      if (exists) return { ...current, [directBuilderSide]: selected.filter((item) => item.id !== pokemon.id) };
      if (selected.length >= 6) return current;
      return { ...current, [directBuilderSide]: [...selected, pokemon] };
    });
    const sourceNeedsTeam = (source, side) => source === "build" ? directCustomTeams[side].length === 0 : false;
    return <section className="subpage">
      <div className="subpage-heading"><span className="section-label">Arena</span><h2>Batalha individual</h2><p>Escolha os dois times e acompanhe uma batalha.</p></div>
      {error && <div className="api-error">{error}</div>}
      <button className="arena-back-button" onClick={() => { setArenaMode(null); setActiveBattle(null); }}>← Escolher outro modo</button>
      <div className="direct-battle-setup"><h3>Escolha os treinadores</h3><div className="direct-battle-fields">
        <label>Nome do Treinador 1<input value={directPlayerName} onChange={(event) => setDirectPlayerName(event.target.value)} maxLength={24} placeholder="Nome do treinador" /></label>
        <label>Nome do Treinador 2<input value={directEnemyName} onChange={(event) => setDirectEnemyName(event.target.value)} maxLength={24} placeholder="Nome do treinador" /></label>
        <label>Time do Treinador 1<select value={directPlayerSource} onChange={(event) => setDirectTeamSource("player", event.target.value)}><option value="current">Meu time atual</option><option value="build">Montar time nesta página</option>{savedTeams.map((savedTeam) => <option key={savedTeam.id} value={savedTeam.id}>{savedTeam.name}</option>)}</select></label>
        <label>Time do Treinador 2<select value={directEnemySource} onChange={(event) => setDirectTeamSource("enemy", event.target.value)}><option value="current">Meu time atual</option><option value="build">Montar time nesta página</option>{savedTeams.map((savedTeam) => <option key={savedTeam.id} value={savedTeam.id}>{savedTeam.name}</option>)}</select></label>
      </div>{(directPlayerSource === "build" || directEnemySource === "build") && <div className="direct-builder"><div className="direct-builder-tabs"><button className={directBuilderSide === "player" ? "active" : ""} onClick={() => setDirectBuilderSide("player")}>Time do Treinador 1 ({directCustomTeams.player.length}/6)</button><button className={directBuilderSide === "enemy" ? "active" : ""} onClick={() => setDirectBuilderSide("enemy")}>Time do Treinador 2 ({directCustomTeams.enemy.length}/6)</button></div><input value={directBuilderQuery} onChange={(event) => setDirectBuilderQuery(event.target.value)} placeholder="Buscar Pokémon para montar o time..." /><div className="direct-builder-selected">{builderTeam.length ? builderTeam.map((pokemon) => <button key={pokemon.id} onClick={() => toggleDirectPokemon(pokemon)}>{pokemon.name} ×</button>) : <small>Escolha até seis Pokémon abaixo.</small>}</div><div className="direct-builder-grid">{builderOptions.map((pokemon) => <button className={builderTeam.some((item) => item.id === pokemon.id) ? "selected" : ""} key={pokemon.id} onClick={() => toggleDirectPokemon(pokemon)}><img src={pokemon.image} alt="" /><span>{pokemon.name}</span></button>)}</div></div>}<div className="direct-battle-actions"><button className="battle-button" onClick={() => startDirectBattle(false)} disabled={battleLoading || Boolean(activeBattle) || sourceNeedsTeam(directPlayerSource, "player") || sourceNeedsTeam(directEnemySource, "enemy")}>{battleLoading ? "Preparando batalha..." : "Começar batalha"}</button><button className="secondary-button" onClick={() => startDirectBattle(true)} disabled={battleLoading || Boolean(activeBattle) || sourceNeedsTeam(directPlayerSource, "player") || sourceNeedsTeam(directEnemySource, "enemy")}>{battleLoading ? "Preparando..." : "Assistir review"}</button></div></div>
      {pendingBattleSetup && <BattleStartSelection trainer={pendingBattleSetup.player} onSelect={confirmBattleStart} onCancel={() => setPendingBattleSetup(null)} loading={battleLoading} />}
      {activeBattle && <BattleArena battle={activeBattle} onMove={playMove} onSwitch={switchPokemon} />}
    </section>;
  }

  if (arenaMode === "campaign") {
    if (campaignEntryChoice === "menu") {
      return <CampaignEntryScreen hasSavedCampaign={Boolean(savedCampaign)} onNew={() => startCampaign()} onContinue={continueCampaign} onBack={() => { setArenaMode(null); setCampaignEntryChoice(null); }} loading={campaignLoading} />;
    }
    return <CampaignScreen
      campaign={campaign}
      loading={campaignLoading}
      error={error}
      choice={campaignChoice}
      onStart={startCampaign}
      onChoiceMenu={openCampaignChoice}
      onChoose={chooseCampaignOption}
      onSave={saveCampaign}
      hasSavedCampaign={Boolean(savedCampaign)}
      swapIndex={campaignSwapIndex}
      onSwap={swapCampaignRosterPokemon}
      onBattle={beginCampaignBattle}
      onLeagueBattle={beginCampaignLeagueBattle}
      onLeagueReview={beginCampaignLeagueReview}
      onLeagueSimulateOne={simulateCampaignLeagueMatch}
      onLeagueSimulateRound={simulateCampaignLeagueRound}
      onBack={() => { setArenaMode(null); setCampaign(null); setCampaignChoice(null); setCampaignSwapIndex(null); setActiveBattle(null); setPendingBattleSetup(null); }}
      pendingBattleSetup={pendingBattleSetup}
      activeBattle={activeBattle}
      onSelectInitial={confirmBattleStart}
      onCancelInitial={() => setPendingBattleSetup(null)}
      battleLoading={battleLoading}
      onMove={playMove}
      onSwitch={switchPokemon}
    />;
  }

  if (arenaMode === "competition" || arenaMode === "review") {
    const roundNames = ["Quartas de final", "Semifinais", "Grande final"];
    const currentMatches = tournament?.rounds[tournament.currentRound] || [];
    const roundTitle = tournament?.champion ? "Torneio encerrado" : tournament?.eliminated ? "Você foi eliminado" : roundNames[tournament?.currentRound] || `Rodada ${Number(tournament?.currentRound || 0) + 1}`;
    return <section className="subpage">
      <div className="subpage-heading"><span className="section-label">Arena</span><h2>{arenaMode === "review" ? "Review / Replay" : "Torneio Pokémon"}</h2><p>{arenaMode === "review" ? "Assista às lutas e controle o ritmo da competição." : "Compita com seu time e avance pela chave."}</p></div>
      {error && <div className="api-error">{error}</div>}
      <button className="arena-back-button" onClick={() => { setArenaMode(null); setTournament(null); setActiveBattle(null); }}>← Escolher outro modo</button>
      {!tournament && <div className="tournament-size-control"><label>Número de treinadores<select value={tournamentSize} onChange={(event) => setTournamentSize(Number(event.target.value))}>{tournamentSizes.map((size) => <option key={size} value={size}>{size} treinadores</option>)}</select></label><small>{tournamentSize - 1} adversários serão criados automaticamente.</small></div>}
      {!team.length ? <EmptyPage text="Adicione Pokémon ao seu time antes de entrar no torneio." /> : <><div className="tournament-actions"><button className="battle-button" onClick={() => startTournament(arenaMode === "review")} disabled={loading || battleLoading}>{loading ? "Montando torneio..." : tournament ? "Novo torneio" : arenaMode === "review" ? "Montar review" : "Montar torneio"}</button>{tournament && !tournament.champion && (!tournament.eliminated || reviewMode) && <><button className="secondary-button" onClick={() => setReviewMode((current) => !current)}>{reviewMode ? "Sair do modo review" : "Modo review"}</button><button className="secondary-button" onClick={simulateRound}>Simular todas</button><button className="secondary-button" onClick={simulateOneMatch}>Simular uma</button>{reviewMode && <button className="secondary-button" onClick={reviewNextMatch}>Ver próxima luta</button>}</>}</div>{battleLoading && <div className="loading-card">Carregando os golpes da batalha...</div>}{pendingBattleSetup && <BattleStartSelection trainer={pendingBattleSetup.player} onSelect={confirmBattleStart} onCancel={() => setPendingBattleSetup(null)} loading={battleLoading} />}{activeBattle && <BattleArena battle={activeBattle} onMove={playMove} onSwitch={switchPokemon} />}{tournament && !activeBattle && !pendingBattleSetup && <><div className="round-title"><span>{roundTitle}</span><small>{tournament.champion ? `Campeão: ${tournament.champion.name}` : `${currentMatches.length} batalha(s)`}</small></div><div className="tournament-grid">{currentMatches.map((match) => <TournamentMatch key={match.id} match={match} onBattle={beginBattle} reviewMode={reviewMode} onReview={beginReviewBattle} />)}</div>{tournament.champion && <div className="champion-card"><img src={showdownTrainerSprite(tournament.champion.trainerSprite)} alt={tournament.champion.name} /><div><strong>🏆 {tournament.champion.name} venceu o torneio!</strong><span>Equipe vencedora</span><div className="champion-team">{tournament.champion.team.map((pokemon) => <img key={pokemon.id} src={pokemon.image || showdownPokemonSprite(pokemon)} alt={pokemon.name} title={pokemon.name} />)}</div></div></div>}{tournament.eliminated && arenaMode !== "review" && <div className="elimination-card">Seu time foi derrotado. Agora você pode revisar as lutas ou simular as próximas rodadas para descobrir o campeão.</div>}</>}</>}</section>;
  }

  const roundNames = ["Quartas de final", "Semifinais", "Grande final"];
  const currentMatches = tournament?.rounds[tournament.currentRound] || [];
  return <section className="subpage"><div className="subpage-heading"><span className="section-label">Arena</span><h2>Torneio Pokémon</h2><p>Batalhas por turnos inspiradas nos jogos oficiais: escolha golpes, acompanhe o HP, troque Pokémon e avance na chave.</p></div>{error && <div className="api-error">{error}</div>}{!team.length ? <EmptyPage text="Adicione Pokémon ao seu time antes de entrar no torneio." /> : <><div className="tournament-actions"><button className="battle-button" onClick={startTournament} disabled={loading || battleLoading}>{loading ? "Montando torneio..." : tournament ? "Novo torneio" : "Montar torneio"}</button>{tournament && !tournament.champion && !tournament.eliminated && <><button className="secondary-button" onClick={() => setReviewMode((current) => !current)}>{reviewMode ? "Sair do modo review" : "Modo review"}</button><button className="secondary-button" onClick={simulateRound}>Simular todas</button><button className="secondary-button" onClick={simulateOneMatch}>Simular uma</button>{reviewMode && <button className="secondary-button" onClick={reviewNextMatch}>Ver próxima luta</button>}</>}</div>{battleLoading && <div className="loading-card">Carregando os golpes da batalha...</div>}{activeBattle && <BattleArena battle={activeBattle} onMove={playMove} onSwitch={switchPokemon} />}{tournament && !activeBattle && <><div className="round-title"><span>{tournament.champion ? "Torneio encerrado" : tournament.eliminated ? "Você foi eliminado" : roundNames[tournament.currentRound]}</span><small>{tournament.champion ? `Campeão: ${tournament.champion.name}` : `${currentMatches.length} batalha(s)`}</small></div><div className="tournament-grid">{currentMatches.map((match) => <TournamentMatch key={match.id} match={match} onBattle={beginBattle} reviewMode={reviewMode} onReview={beginReviewBattle} />)}</div>{tournament.champion && <div className="champion-card">🏆 <strong>{tournament.champion.name} venceu o torneio!</strong><span>O campeão terminou com uma equipe de {tournament.champion.team.length} Pokémon.</span></div>}{tournament.eliminated && <div className="elimination-card">Seu time foi derrotado. Monte um novo torneio para tentar novamente.</div>}</>}</>}</section>;
}

function BoostDisplay({ boosts }) {
  const activeBoosts = formatBoosts(boosts);
  return activeBoosts.length ? <div className="boost-display">{activeBoosts.map((boost) => <span key={boost}>{boost}</span>)}</div> : null;
}

function StatusDisplay({ status }) {
  if (!status?.condition) return null;
  return <span className={`battle-condition condition-${status.condition}`}>{statusLabels[status.condition]}</span>;
}

function TeamIndicators({ team, fainted, current, limit = team.campaignBattleLimit || team.length, usedIndexes = team.campaignUsedPlayerIndexes || null }) {
  const visibleIndexes = usedIndexes ? Array.from({ length: limit }, (_, indicatorIndex) => usedIndexes[indicatorIndex] ?? null) : team.map((_, index) => index).slice(0, limit);
  return <div className="team-indicators" aria-label={`${limit - visibleIndexes.filter((index) => index !== null && fainted.includes(index)).length} Pokémon disponíveis`}>
    {visibleIndexes.map((teamIndex, indicatorIndex) => { const pokemon = teamIndex === null ? null : team[teamIndex]; return <span className={`${teamIndex !== null && fainted.includes(teamIndex) ? "defeated" : ""} ${teamIndex === current ? "active" : ""} ${teamIndex === null ? "empty" : ""}`} key={`${pokemon?.id || "empty"}-${indicatorIndex}`} title={pokemon ? (fainted.includes(teamIndex) ? `${pokemon.name} derrotado` : pokemon.name) : "Espaço disponível"}>●</span>; })}
  </div>;
}

function StatsSummary({ pokemon }) {
  const stats = pokemon.stats || {};
  return <div className="stats-summary"><span>ATK {stats.attack || "—"}</span><span>DEF {stats.defense || "—"}</span><span>SpA {stats["special-attack"] || "—"}</span><span>SpD {stats["special-defense"] || "—"}</span><span>SPD {stats.speed || "—"}</span></div>;
}

function BattleSprite({ pokemon, enemy = false }) {
  const [fallback, setFallback] = useState(false);
  return <img className={`battle-sprite ${enemy ? "enemy-sprite" : ""}`} src={fallback ? fallbackPokemonSprite(pokemon.id) : showdownPokemonSprite(pokemon)} onError={() => setFallback(true)} alt={pokemon.name} />;
}

function BattleArena({ battle, onMove, onSwitch }) {
  const logRef = useRef(null);
  const [menu, setMenu] = useState("main");
  const playerPokemon = battle.player.team[battle.playerIndex];
  const enemyPokemon = battle.enemy.team[battle.enemyIndex];
  const playerMaxHp = getMaxHp(playerPokemon);
  const enemyMaxHp = getMaxHp(enemyPokemon);
  const forcedReplacement = battle.pendingReplacement?.side === "player";
  const hpPercent = (value, max) => `${Math.max(0, Math.round((value / max) * 100))}%`;
  const hpState = (value, max) => value / max <= 0.2 ? "critical" : value / max <= 0.5 ? "warning" : "healthy";
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [battle.log.length]);
  useEffect(() => setMenu(forcedReplacement ? "pokemon" : "main"), [battle.turn, forcedReplacement]);
  const selectMove = (move) => { setMenu("main"); onMove(move); };
  const selectPokemon = (index) => { setMenu("main"); onSwitch(index); };
  const renderMoveMenu = () => <div className="classic-move-menu"><div className="move-menu-title">Escolha um golpe</div><div className="classic-move-grid">{playerPokemon.moves.map((move) => <button key={move.id || move.name} onClick={() => selectMove(move)}><MoveArtwork move={move} /><span className="move-button-copy"><strong>{moveLabel(move)}</strong><small>{moveTypeNames[move.type] || move.type} · {categoryNames[move.category]} · PP {move.pp || "—"}</small></span></button>)}</div><button className="classic-back" onClick={() => setMenu("main")}>VOLTAR</button></div>;
  const renderPokemonMenu = () => <div className="classic-pokemon-menu"><div className="move-menu-title">{forcedReplacement ? "Escolha o Pokémon que entrará" : "Escolha um Pokémon"} <small>{forcedReplacement ? "Substituição obrigatória" : battle.campaign ? `Troca livre · ${battle.campaignUsedPlayerIndexes.length}/${battle.campaignBattleLimit} usados` : `Trocas disponíveis: ${battle.playerSwitchTokens}`}</small></div><div className="classic-pokemon-grid">{battle.player.team.map((pokemon, index) => { const campaignLimitReached = battle.campaign && !battle.campaignUsedPlayerIndexes.includes(index) && battle.campaignUsedPlayerIndexes.length >= battle.campaignBattleLimit; return <button key={pokemon.id} disabled={(!forcedReplacement && !battle.campaign && battle.playerSwitchTokens < 1) || campaignLimitReached || index === battle.playerIndex || battle.faintedPlayer.includes(index)} onClick={() => selectPokemon(index)}><img src={pokemon.image} alt="" /><span>{pokemon.name}</span><small>{index === battle.playerIndex ? "EM CAMPO" : battle.faintedPlayer.includes(index) ? "DESMAIADO" : campaignLimitReached ? "LIMITE DA LUTA" : !forcedReplacement && !battle.campaign && battle.playerSwitchTokens < 1 ? "AGUARDE 2 KOs" : "DISPONÍVEL"}</small></button>; })}</div>{!forcedReplacement && <button className="classic-back" onClick={() => setMenu("main")}>VOLTAR</button>}</div>;
  const controls = battle.review
    ? <div className="classic-command"><div className="classic-prompt">Revisão automática: as duas IAs estão batalhando...</div></div>
    : forcedReplacement ? renderPokemonMenu()
    : <>{menu === "main" && <div className="classic-command"><div className="classic-prompt">{battle.resolving ? "Aguarde o resultado..." : `O que ${playerPokemon.name} fará?`}</div><button disabled={battle.resolving} onClick={() => setMenu("fight")}>FIGHT</button><button disabled={battle.resolving} onClick={() => setMenu("pokemon")}>POKÉMON</button></div>}{menu === "fight" && renderMoveMenu()}{menu === "pokemon" && renderPokemonMenu()}{menu !== "pokemon" && <div className="classic-switch-row"><strong>{battle.campaign ? `Switch livre · ${battle.campaignUsedPlayerIndexes.length}/${battle.campaignBattleLimit}` : `Switch · ${battle.playerSwitchTokens} disponível(is)`}</strong><div>{battle.player.team.map((pokemon, index) => <button key={pokemon.id} disabled={battle.resolving || (!battle.campaign && battle.playerSwitchTokens < 1) || (battle.campaign && !battle.campaignUsedPlayerIndexes.includes(index) && battle.campaignUsedPlayerIndexes.length >= battle.campaignBattleLimit) || index === battle.playerIndex || battle.faintedPlayer.includes(index)} onClick={() => selectPokemon(index)}><img src={pokemon.image} alt="" /><span>{pokemon.name}</span></button>)}</div></div>}</>;
  return <div className="battle-arena"><div className="battle-header"><span>{battle.player.name}<TeamIndicators team={battle.player.team} fainted={battle.faintedPlayer} current={battle.playerIndex} /></span><strong>VS</strong><span><TeamIndicators team={battle.enemy.team} fainted={battle.faintedEnemy} current={battle.enemyIndex} />{battle.enemy.name}</span></div><div className="battle-layout"><div className="battle-left"><div className="battle-field"><div className={`battle-side enemy-side ${battle.pendingReplacement?.side === "enemy" ? "fainted-side" : ""}`}><div className="battle-status"><strong>{enemyPokemon.name}</strong><StatusDisplay status={battle.enemyStatuses[ battle.enemyIndex ]} /><span>Lv {enemyPokemon.level || 100}</span><span>HP {battle.enemyHp}/{enemyMaxHp}</span><div className="hp-track"><i className={hpState(battle.enemyHp, enemyMaxHp)} style={{ width: hpPercent(battle.enemyHp, enemyMaxHp) }} /></div><BoostDisplay boosts={battle.enemyBoosts[ battle.enemyIndex ]} /></div><BattleSprite pokemon={enemyPokemon} enemy /></div><div className={`battle-side player-side ${battle.pendingReplacement?.side === "player" ? "fainted-side" : ""}`}><BattleSprite pokemon={playerPokemon} /><div className="battle-status"><strong>{playerPokemon.name}</strong><StatusDisplay status={battle.playerStatuses[ battle.playerIndex ]} /><span>Lv {playerPokemon.level || 100}</span><span>HP {battle.playerHp}/{playerMaxHp}</span><div className="hp-track"><i className={hpState(battle.playerHp, playerMaxHp)} style={{ width: hpPercent(battle.playerHp, playerMaxHp) }} /></div><BoostDisplay boosts={battle.playerBoosts[ battle.playerIndex ]} /></div></div>{(battle.animations || []).map((animation, index) => <div className={`battle-fx ${animation.side} type-${animation.type}`} style={{ animationDelay: `${index * 380}ms` }} key={animation.id}>{animation.asset ? <img src={animation.asset} alt="" /> : <span>{animation.symbol}</span>}</div>)}</div><div className="classic-controls">{controls}</div></div><aside className="battle-log-side"><div className="trainer-rail"><div><img src={showdownTrainerSprite(battle.enemy.trainerSprite)} alt="" /><small>{battle.enemy.name}</small></div><div><img src={showdownTrainerSprite(battle.player.trainerSprite)} alt="" /><small>{battle.player.name}</small></div></div><div className="battle-log" ref={logRef}>{battle.log.map((line, index) => <p className={line.startsWith("---") ? "turn-divider" : ""} key={`${line}-${index}`}>{line}</p>)}</div></aside></div></div>;
}

function BattleStartSelection({ trainer, pokemonTeam = trainer.team, onSelect, onCancel, loading }) {
  return <div className="battle-start-selection">
    <div className="battle-start-selection-heading">
      <strong>Escolha seu Pokémon inicial</strong>
      <small>O Pokémon inicial do adversário será sorteado depois da sua escolha.</small>
    </div>
    <div className="battle-start-pokemon-grid">
      {pokemonTeam.map((pokemon, index) => <button key={`${pokemon.id}-${index}`} onClick={() => onSelect(index)} disabled={loading}>
        <PokemonImage pokemon={pokemon} alt="" />
        <span>{pokemon.name}</span>
        <small>Começar com este</small>
      </button>)}
    </div>
    <button className="classic-back" onClick={onCancel} disabled={loading}>CANCELAR</button>
  </div>;
}

function CampaignEntryScreen({ hasSavedCampaign, onNew, onContinue, onBack, loading }) {
  return <section className="subpage campaign-entry-page"><div className="subpage-heading"><span className="section-label">Campanha</span><h2>Campanha Kanto</h2><p>Escolha como deseja entrar na sua jornada.</p></div><div className="campaign-entry-grid"><div className="campaign-entry-card"><span>🌿</span><h3>Nova campanha</h3><p>Comece uma nova jornada e substitua o salvamento atual ao salvar.</p><button className="battle-button" onClick={onNew} disabled={loading}>{loading ? "Preparando..." : "Começar nova"}</button></div><div className="campaign-entry-card"><span>💾</span><h3>Continuar campanha</h3><p>{hasSavedCampaign ? "Retome do ponto salvo anteriormente." : "Nenhuma campanha salva ainda."}</p><button className="secondary-button" onClick={onContinue} disabled={!hasSavedCampaign || loading}>Continuar</button></div></div><button className="arena-back-button" onClick={onBack}>← Escolher outro modo</button></section>;
}

function CampaignMoveSelection({ choice, onChoose, loading }) {
  const currentMoves = choice.pokemon.moves || [];
  const dropMove = (event, currentIndex) => {
    event.preventDefault();
    const newIndex = Number(event.dataTransfer.getData("campaign-move-index"));
    const newMove = choice.newMoves[newIndex];
    if (newMove) onChoose({ action: "replaceMove", currentIndex, newMove });
  };
  return <div className="campaign-choice-card campaign-move-choice"><h3>Escolha como trocar os golpes</h3><p>Arraste um dos 2 golpes novos para cima do golpe antigo que deseja substituir.</p><div className="campaign-move-columns"><div><strong>Golpes atuais</strong><div className="campaign-current-moves">{currentMoves.map((move, index) => <button className="campaign-current-move" key={`${move.name}-${index}`} onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropMove(event, index)}><span>{moveLabel(move)}</span><small>Solte aqui para substituir</small></button>)}</div></div><div><strong>2 golpes novos</strong><div className="campaign-new-moves">{choice.newMoves.map((move, index) => <button className="campaign-new-move" draggable={!loading} onDragStart={(event) => event.dataTransfer.setData("campaign-move-index", String(index))} key={move.name}><span>{moveLabel(move)}</span><small>{move.type}</small></button>)}</div></div></div><button className="classic-back" onClick={() => onChoose({ action: "skipMove" })} disabled={loading}>NÃO MUDAR OS GOLPES</button></div>;
}

function CampaignPokemonStats({ pokemon }) {
  const wins = pokemon.campaignStats?.wins || 0;
  const losses = pokemon.campaignStats?.losses || 0;
  const total = wins + losses;
  const rate = total ? Math.round((wins / total) * 100) : 0;
  return <small className="campaign-pokemon-stats">V: {wins} · D: {losses}<br />Vitórias: {rate}%</small>;
}

function CampaignLeagueScreen({ league, onBattle, onReview, onSimulateOne, onSimulateRound, disabled }) {
  const currentMatches = league.rounds[league.currentRound] || [];
  const roundTitle = league.champion ? "Liga encerrada" : ["Oitavas de final", "Quartas de final", "Semifinais", "Grande final"][league.currentRound] || `Rodada ${league.currentRound + 1}`;
  return <div className="campaign-league-card"><div className="campaign-league-heading"><div><span className="section-label">Liga de Kanto</span><h3>{roundTitle}</h3></div><small>{league.champion ? `Campeão: ${league.champion.name}` : `${currentMatches.length} luta(s) nesta rodada`}</small></div>{!league.champion && <div className="campaign-league-actions"><button className="secondary-button" onClick={onSimulateOne} disabled={disabled}>Simular uma luta</button><button className="battle-button" onClick={onSimulateRound} disabled={disabled}>Simular rodada</button></div>}<div className="tournament-grid">{currentMatches.map((match) => <TournamentMatch key={match.id} match={match} onBattle={onBattle} allowReview onReview={onReview} />)}</div>{league.champion && <div className="campaign-league-champion"><div className="campaign-champion-title">🏆 CAMPEÃO DA LIGA DE KANTO 🏆</div><strong>{league.champion.name} venceu a Liga!</strong><small>Time titular do campeão</small><div className="campaign-champion-team">{league.champion.team.slice(0, 6).map((pokemon, index) => <div key={`${pokemon.id}-${index}`}><PokemonImage pokemon={pokemon} alt="" /><span>{pokemon.name}</span></div>)}</div></div>}</div>;
}

function CampaignScreen({ campaign, loading, error, choice, onStart, onChoiceMenu, onChoose, onSave, hasSavedCampaign, swapIndex, onSwap, onBattle, onLeagueBattle, onLeagueReview, onLeagueSimulateOne, onLeagueSimulateRound, onBack, pendingBattleSetup, activeBattle, onSelectInitial, onCancelInitial, battleLoading, onMove, onSwitch }) {
  const titular = campaign?.playerTeam.slice(0, campaign.titularCount) || [];
  const reserves = campaign?.playerTeam.slice(campaign?.titularCount || 0) || [];
  const rankedTeam = (campaign?.playerTeam || []).map((pokemon, index) => ({ pokemon, index })).sort((a, b) => {
    const aTitular = a.index < (campaign?.titularCount || 0);
    const bTitular = b.index < (campaign?.titularCount || 0);
    if (aTitular !== bTitular) return aTitular ? -1 : 1;
    const aWins = a.pokemon.campaignStats?.wins || 0;
    const bWins = b.pokemon.campaignStats?.wins || 0;
    const aLosses = a.pokemon.campaignStats?.losses || 0;
    const bLosses = b.pokemon.campaignStats?.losses || 0;
    const aRate = aWins + aLosses ? aWins / (aWins + aLosses) : 0;
    const bRate = bWins + bLosses ? bWins / (bWins + bLosses) : 0;
    return bWins - aWins || bRate - aRate;
  });
  const opponent = campaign?.trainers[campaign.opponentIndex];
  const gym = campaignGymDefinitions[campaign?.gymIndex || 0];
  const evolutionOptions = choice?.type === "evolve" ? choice.options : [];
  const hasEvolution = Boolean(campaign?.playerTeam.some((pokemon) => campaignEvolutionMap[pokemon.id] && pokemonList.some((candidate) => candidate.id === campaignEvolutionMap[pokemon.id])));
  const pathProgress = campaign && campaign.opponentIndex < 4
    ? `Treinadores no caminho: ${campaign.opponentIndex + 1}/4 · faltam ${4 - campaign.opponentIndex - 1} até ${gym?.name || "o ginásio"}`
    : `Ginásio ${(campaign?.gymIndex || 0) + 1}/8 · ${gym?.name || "Líder"}`;
  return <section className="subpage campaign-page">
    <div className="subpage-heading"><span className="section-label">Campanha</span><h2>Kanto: caminho até Brock</h2><p>Inicial aleatório, parceiro, capturas e evolução. Sua equipe pode ter até 9 Pokémon: 6 titulares e 3 reservas.</p></div>
    {error && <div className="api-error">{error}</div>}
    <div className="campaign-top-actions"><button className="arena-back-button" onClick={onBack}>← Escolher outro modo</button>{campaign && <button className="secondary-button" onClick={onSave}>💾 Salvar campanha</button>}{hasSavedCampaign && campaign && <small>Campanha salva disponível</small>}</div>
    {!campaign ? <div className="campaign-start-card"><h3>Começar campanha em Kanto</h3><p>Você receberá um inicial aleatório de Kanto e um parceiro aleatório em sua primeira forma.</p><button className="battle-button" onClick={onStart} disabled={loading}>{loading ? "Preparando Kanto..." : "Começar campanha"}</button></div> : <>
      <div className="campaign-progress"><strong>{campaign.phase === "complete" ? "🏆 Kanto concluída!" : campaign.phase === "lost" ? "Campanha encerrada" : campaign.phase === "setup" ? "Escolha sua equipe inicial" : `Vitórias: ${campaign.wins} · pontos: ${campaign.trainerPoints || 0}/4`}</strong><span>{campaign.phase === "complete" ? "Você derrotou todos os líderes de Kanto." : campaign.phase === "lost" ? "Suas quatro vidas acabaram." : campaign.phase === "setup" ? "Escolha um inicial e depois um parceiro." : <>{`Vidas: ${"❤️".repeat(Math.max(0, campaign.lives))}${"🖤".repeat(Math.max(0, 4 - campaign.lives))} · ${pathProgress}`}</>}</span></div>
      <div className="campaign-badges"><div className="campaign-card-heading"><h3>Insígnias de Kanto</h3><small>{campaign.badges.length}/8 conquistadas</small></div><div className="campaign-badge-grid">{[{ id: "boulder", name: "Pedra" }, { id: "cascade", name: "Cascata" }, { id: "thunder", name: "Trovão" }, { id: "rainbow", name: "Arco-íris" }, { id: "soul", name: "Alma" }, { id: "marsh", name: "Pântano" }, { id: "volcano", name: "Vulcão" }, { id: "earth", name: "Terra" }].map((badge) => <div className={`campaign-badge ${campaign.badges.includes(badge.id) ? "unlocked" : "locked"}`} key={badge.id} title={badge.name}><span>◆</span><small>{badge.name}</small></div>)}</div></div>
      <div className="campaign-team-card"><div className="campaign-card-heading"><h3>Sua equipe ({campaign.playerTeam.length}/9)</h3><small>{titular.length}/6 titulares · {reserves.length}/3 reservas</small></div><p className="campaign-roster-hint">Titulares aparecem primeiro, ordenados por vitórias e depois por porcentagem de vitória. Arraste uma reserva para cima de um titular para trocar os dois.</p><div className="campaign-team-grid">{rankedTeam.map(({ pokemon, index }) => <button className={`campaign-pokemon ${index >= campaign.titularCount ? "reserve" : ""} ${swapIndex === index ? "swap-selected" : ""}`} key={`${pokemon.id}-${index}`} draggable={index >= campaign.titularCount} onDragStart={(event) => { if (index >= campaign.titularCount) event.dataTransfer.setData("campaign-roster-index", String(index)); }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const draggedIndex = Number(event.dataTransfer.getData("campaign-roster-index")); if (Number.isInteger(draggedIndex)) onSwap(index, draggedIndex); }} onClick={() => onSwap(index)}><PokemonImage pokemon={pokemon} alt="" /><strong>{pokemon.name}</strong><small>{index >= campaign.titularCount ? "Reserva · arraste" : "Titular · solte aqui"}</small><CampaignPokemonStats pokemon={pokemon} /></button>)}</div></div>
      {(choice?.type === "starter" || choice?.type === "partner") && <div className="campaign-choice-modal" role="dialog" aria-modal="true" aria-labelledby="campaign-choice-title"><div className="campaign-choice-card"><span className="campaign-choice-step">{choice.type === "starter" ? "ETAPA 1 DE 2" : "ETAPA 2 DE 2"}</span><h3 id="campaign-choice-title">{choice.type === "starter" ? "Escolha seu Pokémon inicial" : "Escolha seu parceiro"}</h3><p>{choice.type === "starter" ? "Sorteamos três Pokémon de Kanto, em formas aleatórias e sem lendários. Nenhum entra no time até você escolher." : "Sorteamos três parceiros. Escolha apenas um para entrar no seu time."}</p><div className="campaign-options-grid">{choice.options.map((pokemon) => <button key={pokemon.id} onClick={() => onChoose(pokemon)} disabled={loading}><PokemonImage pokemon={pokemon} alt="" /><strong>{pokemon.name}</strong><small>{formatTypes(pokemon.types || [])}</small></button>)}</div></div></div>}
      {campaign.phase === "loading-stage" && <div className="campaign-next-card"><h3>Preparando o próximo caminho...</h3><p>Os quatro treinadores e o próximo líder de ginásio estão sendo sorteados.</p></div>}
      {campaign.phase === "battle" && !activeBattle && !pendingBattleSetup && <div className="campaign-next-card"><h3>{opponent?.name} <small>{opponent?.campaignLabel} · {opponent?.team.length} Pokémon{opponent?.isGymLeader ? ` · Tipo ${opponent.gymType}` : ""}</small></h3><p>Escolha seus titulares iniciais antes de revelar o Pokémon adversário.</p><button className="battle-button" onClick={onBattle} disabled={loading}>Enfrentar {opponent?.name}</button></div>}
      {campaign.phase === "choice" && !choice && <div className="campaign-choice-card"><h3>Recompensa após 3 vitórias</h3><p>Escolha uma nova captura ou evolua um Pokémon da sua equipe.</p><div className="campaign-choice-actions"><button className="battle-button" onClick={() => onChoiceMenu("capture")} disabled={loading}>Escolher novo Pokémon</button><button className="secondary-button" onClick={() => onChoiceMenu("evolve")} disabled={loading || !evolutionOptions.length}>Evoluir um Pokémon</button></div></div>}
      {choice?.type === "menu" && <div className="campaign-choice-card"><h3>Recompensa após 3 vitórias</h3><p>Escolha uma nova captura ou evolua um Pokémon da sua equipe.</p><div className="campaign-choice-actions"><button className="battle-button" onClick={() => onChoiceMenu("capture")} disabled={loading}>Escolher novo Pokémon</button><button className="secondary-button" onClick={() => onChoiceMenu("evolve")} disabled={loading || !hasEvolution}>Evoluir um Pokémon</button></div></div>}
      {choice?.type === "capture" && <div className="campaign-choice-card"><h3>Escolha 1 dos 3 Pokémon</h3><div className="campaign-options-grid">{choice.options.map((pokemon) => <button key={pokemon.id} onClick={() => onChoose(pokemon)} disabled={loading}><PokemonImage pokemon={pokemon} alt="" /><strong>{pokemon.name}</strong><small>{formatTypes(pokemon.types || [])}</small></button>)}</div></div>}
      {choice?.type === "replace" && <div className="campaign-choice-card"><h3>Escolha qual Pokémon substituir</h3><p>Seu time já tem 9 Pokémon. O novo Pokémon escolhido foi <strong>{choice.newPokemon.name}</strong>.</p><div className="campaign-options-grid campaign-replace-grid">{campaign.playerTeam.map((pokemon, index) => <button key={`${pokemon.id}-${index}`} onClick={() => onChoose({ index })} disabled={loading}><PokemonImage pokemon={pokemon} alt="" /><strong>Trocar {pokemon.name}</strong><small>{index < campaign.titularCount ? "Titular" : "Reserva"}</small></button>)}</div></div>}
      {choice?.type === "move" && <div className="campaign-choice-card"><h3>Escolha um Pokémon para receber novos golpes</h3><p>Selecione um Pokémon da sua equipe para sortear 2 golpes novos.</p><div className="campaign-options-grid campaign-move-pokemon-grid">{campaign.playerTeam.map((pokemon, index) => <button key={`${pokemon.id}-${index}`} onClick={() => onChoose({ index })} disabled={loading}><PokemonImage pokemon={pokemon} alt="" /><strong>{pokemon.name}</strong><small>{(pokemon.moves || []).length} golpes atuais</small></button>)}</div></div>}
      {choice?.type === "move-select" && <CampaignMoveSelection choice={choice} onChoose={onChoose} loading={loading} />}
      {choice?.type === "evolve" && <div className="campaign-choice-card"><h3>Escolha quem evoluir</h3><div className="campaign-options-grid">{choice.options.map((option) => <button key={option.index} onClick={() => onChoose(option)} disabled={loading}><PokemonImage pokemon={option.pokemon} alt="" /><span>→</span><PokemonImage pokemon={option.next} alt="" /><strong>{option.pokemon.name} → {option.next.name}</strong></button>)}</div></div>}
      {campaign.phase === "league-loading" && <div className="campaign-next-card"><h3>Preparando a Liga de Kanto...</h3><p>Os 15 adversários estão recebendo apenas Pokémon em forma final.</p></div>}
      {campaign.phase === "league" && campaign.league && <CampaignLeagueScreen league={campaign.league} onBattle={onLeagueBattle} onReview={onLeagueReview} onSimulateOne={onLeagueSimulateOne} onSimulateRound={onLeagueSimulateRound} disabled={Boolean(activeBattle || pendingBattleSetup || loading)} />}
      {campaign.phase === "complete" && <div className="campaign-complete-card"><strong>🏆 Kanto foi concluída!</strong><span>Você derrotou todos os líderes de ginásio.</span></div>}
      {campaign.phase === "lost" && <div className="campaign-complete-card"><strong>A campanha terminou nesta tentativa.</strong><button className="battle-button" onClick={onStart} disabled={loading}>{loading ? "Recomeçando..." : "Recomeçar campanha"}</button></div>}
      {pendingBattleSetup && <BattleStartSelection trainer={pendingBattleSetup.player} pokemonTeam={pendingBattleSetup.player.team.slice(0, campaign.titularCount)} onSelect={onSelectInitial} onCancel={onCancelInitial} loading={battleLoading} />}
      {activeBattle && <BattleArena battle={activeBattle} onMove={onMove} onSwitch={onSwitch} />}
    </>}
  </section>;
}

function TournamentMatch({ match, onBattle, reviewMode, allowReview = false, onReview }) {
  const trainer = (candidate) => <div className={`trainer ${match.winner?.id === candidate.id ? "winner" : ""}`}><div className="trainer-heading"><strong>{candidate.name}{candidate.isUser ? " (você)" : ""}</strong><small>{candidate.team.length} Pokémon</small></div><div className="fighter-list">{candidate.team.map((pokemon) => <div key={pokemon.id}><PokemonImage pokemon={pokemon} alt="" /><span>{pokemon.name}<small>{(pokemon.moves || []).slice(0, 4).map(moveLabel).join(", ")}</small></span></div>)}</div></div>;
  return <article className="tournament-match">{trainer(match.a)}<div className="versus">VS</div>{trainer(match.b)}{match.winner ? <div className="match-result">Vencedor: {match.winner.name}</div> : reviewMode || (allowReview && !match.a.isUser && !match.b.isUser) ? <button className="match-battle-button" onClick={() => onReview(match)}>Revisar luta</button> : (match.a.isUser || match.b.isUser) ? <button className="match-battle-button" onClick={() => onBattle(match)}>Batalhar</button> : null}</article>;
}

function TeamSlot({ pokemon, onClick }) {
  return (
    <button
      className={`team-slot ${pokemon ? "filled" : ""}`}
      onClick={onClick}
      disabled={!pokemon}
    >
      {pokemon ? (
        <>
          <img src={pokemon.image} alt={pokemon.name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackPokemonSprite(pokemon.id); }} />
          <span>
            {pokemon.name}
            <small><TypeSprites types={pokemon.types} /></small>
          </span>
        </>
      ) : (
        <>
          <div className="egg">
            <i />
          </div>
          <span>???</span>
        </>
      )}
    </button>
  );
}

function TeamAnalysis({ team }) {
  if (!team.length)
    return (
      <div className="analysis">
        Selecione Pokémon para analisar sua equipe.
      </div>
    );
  const icons = {
    Normal: "◉",
    Fire: "✹",
    Water: "♦",
    Electric: "ϟ",
    Grass: "♣",
    Ice: "❄",
    Fighting: "✚",
    Poison: "♟",
    Ground: "◆",
    Flying: "◢",
    Psychic: "●",
    Bug: "♣",
    Rock: "⬟",
    Ghost: "♣",
    Dragon: "♢",
    Dark: "●",
    Steel: "⬢",
    Fairy: "✦",
  };
  return (
    <div className="analysis">
      <div className="analysis-heading">Team Defense</div>
      <div className="defense-grid">
        {allTypes.map((type) => {
          const advantages = team.filter((pokemon) =>
            pokemon.types.some((attack) =>
              typeAdvantages[attack]?.includes(type),
            ),
          );
          const weaknesses = team.filter((pokemon) =>
            pokemon.types.some((defense) =>
              typeAdvantages[type]?.includes(defense),
            ),
          );
          const state =
            advantages.length === 0 && weaknesses.length === 0
              ? "neutral"
              : advantages.length >= weaknesses.length
                ? "covered"
                : "weak";
          const bars = [
            ...advantages.map((pokemon) => (
              <i className="advantage-bar" key={`a-${pokemon.id}`} />
            )),
            ...weaknesses.map((pokemon) => (
              <i className="weakness-bar" key={`w-${pokemon.id}`} />
            )),
          ];
          while (bars.length < 6) bars.push(<i key={`n-${bars.length}`} />);
          return (
            <div
              className={`defense-type ${state}`}
              key={type}
              title={`${typeNames[type]}: ${advantages.length} vantagem(ns) e ${weaknesses.length} fraqueza(s)`}
            >
              <div className="type-orb">{icons[type]}</div>
              <div className="defense-bars">{bars}</div>
              <small>{typeNames[type]}</small>
            </div>
          );
        })}
      </div>
      <div className="legend">
        <span>
          <i className="legend-blue" /> Vantagem
        </span>
        <span>
          <i className="legend-red" /> Fraqueza
        </span>
        <span>
          <i className="legend-gray" /> Neutro
        </span>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
