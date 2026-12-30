/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { AudioSlotId } from './audio';

export const GATOLA_IMAGE_URL = '/assets/aistudio/image_ed021dda.png';
export const GATOLA_MUSIC_URL =
  '/assets/aistudio/Musica_do_Catola_da_cartola_VS._O_jogador__2a263413.mp3';

export interface SubtitleEvent {
  id: number;
  speaker: string;
  text: string;
  tone: 'normal' | 'warning' | 'boss' | 'secret';
  durationMs: number;
}

export interface SubtitleEntry {
  speaker: string;
  text: string;
  tone?: 'normal' | 'warning' | 'boss' | 'secret';
  durationMs?: number;
}

/**
 * Normaliza nomes de arquivos com espaços, underlines, hífens, acentos,
 * extensões (.mp3/.wav) e maiúsculas para comparação universal.
 * Ex.: "mateo clue 1.mp3" -> "mateo_clue_1"
 *      "sfx_ambience.wav" -> "sfx_ambience"
 */
export function normalizeAudioKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/^.*[/\\]/, '')
    .replace(/\.(mp3|wav|ogg|m4a)$/i, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

const SLOT_PREFIX_MATCHERS: Array<{ match: RegExp; slot: AudioSlotId }> = [
  // Mateo O. Algo
  { match: /^mateo_clue(_\d+)?$/, slot: 'mateo_clue' },
  { match: /^mateo_spotted(_\d+)?$/, slot: 'mateo_spotted' },
  { match: /^mateo_key(_\d+)?$/, slot: 'mateo_key' },
  { match: /^mateo_escape(_\d+)?$/, slot: 'mateo_escape' },
  { match: /^mateo_jumpscare(_\d+)?$/, slot: 'mateo_jumpscare' },
  { match: /^mateo_gameover(_\d+)?$/, slot: 'mateo_gameover' },
  // Grimace
  { match: /^grimace_warp(_\d+)?$/, slot: 'grimace_warp' },
  { match: /^grimace_jumpscare(_\d+)?$/, slot: 'grimace_jumpscare' },
  { match: /^grimace_gameover(_\d+)?$/, slot: 'grimace_gameover' },
  // Lixeira Freddy Fazbear
  { match: /^freddy_shout(_\d+)?$/, slot: 'freddy_shout' },
  { match: /^freddy_escape(_\d+)?$/, slot: 'freddy_escape' },
  { match: /^freddy_jumpscare(_\d+)?$/, slot: 'freddy_jumpscare' },
  { match: /^freddy_gameover(_\d+)?$/, slot: 'freddy_gameover' },
  // OIIAIOIIIAI
  { match: /^oiia_spin(_\d+)?$/, slot: 'oiia_spin' },
  { match: /^oiia_escape(_\d+)?$/, slot: 'oiia_escape' },
  { match: /^oiia_jumpscare(_\d+)?$/, slot: 'oiia_jumpscare' },
  { match: /^oiia_gameover(_\d+)?$/, slot: 'oiia_gameover' },
  // Skibidi Toilet
  { match: /^skibidi_telegraph(_\d+)?$/, slot: 'skibidi_telegraph' },
  { match: /^skibidi_flush(_\d+)?$/, slot: 'skibidi_flush' },
  { match: /^skibidi_escape(_\d+)?$/, slot: 'skibidi_escape' },
  { match: /^skibidi_jumpscare(_\d+)?$/, slot: 'skibidi_jumpscare' },
  { match: /^skibidi_gameover(_\d+)?$/, slot: 'skibidi_gameover' },
  // Smurf Cat
  { match: /^smurf_jumpscare(_\d+)?$/, slot: 'smurf_jumpscare' },
  { match: /^smurf_gameover(_\d+)?$/, slot: 'smurf_gameover' },
  // Nugget / GEGAGEDIGEDAGEDAGO
  { match: /^nugget_escape(_\d+)?$/, slot: 'nugget_escape' },
  { match: /^nugget_jumpscare(_\d+)?$/, slot: 'nugget_jumpscare' },
  { match: /^nugget_gameover(_\d+)?$/, slot: 'nugget_gameover' },
  // Meowl
  { match: /^meowl_call(_\d+)?$/, slot: 'meowl_call' },
  { match: /^meowl_escape(_\d+)?$/, slot: 'meowl_escape' },
  { match: /^meowl_jumpscare(_\d+)?$/, slot: 'meowl_jumpscare' },
  { match: /^meowl_gameover(_\d+)?$/, slot: 'meowl_gameover' },
  // Strawberry Elephant
  { match: /^strawberry_arrival(_\d+)?$/, slot: 'strawberry_arrival' },
  { match: /^strawberry_escape(_\d+)?$/, slot: 'strawberry_escape' },
  { match: /^strawberry_jumpscare(_\d+)?$/, slot: 'strawberry_jumpscare' },
  { match: /^strawberry_gameover(_\d+)?$/, slot: 'strawberry_gameover' },
  // Aparição & Secretos
  { match: /^apparition_spawn(_\d+)?$/, slot: 'apparition_spawn' },
  { match: /^apparition_dissolve(_\d+)?$/, slot: 'apparition_dissolve' },
  { match: /^apparition_jumpscare(_\d+)?$/, slot: 'apparition_jumpscare' },
  { match: /^apparition_gameover(_\d+)?$/, slot: 'apparition_gameover' },
  { match: /^secret_troll(_\d+)?$/, slot: 'secret_troll' },
  { match: /^secret_nyan(_\d+)?$/, slot: 'secret_nyan' },
  { match: /^secret_doge(_\d+)?$/, slot: 'secret_doge' },
  { match: /^secret_pepe(_\d+)?$/, slot: 'secret_pepe' },
  { match: /^secret_cheems(_\d+)?$/, slot: 'secret_cheems' },
  { match: /^secret_big_knuckles(_\d+)?$/, slot: 'secret_big_knuckles' },
  // Gatola da Cartola (8º Secreto / Chefão Final)
  { match: /^locutor_6am_fake(_\d+)?$/, slot: 'locutor_6am_fake' },
  { match: /^gatola_intro(_\d+)?$/, slot: 'gatola_intro' },
  { match: /^secret_gatola_music(_\d+)?$/, slot: 'secret_gatola_music' },
  { match: /catola_da_cartola|gatola_da_cartola/, slot: 'secret_gatola_music' },
  { match: /^gatola_choice(_\d+)?$/, slot: 'gatola_choice' },
  { match: /^gatola_coward(_\d+)?$/, slot: 'gatola_coward' },
  { match: /^secret_gatola_laugh(_\d+)?$|^gatola_laugh(_\d+)?$/, slot: 'secret_gatola_laugh' },
  { match: /^secret_gatola_jumpscare(_\d+)?$|^gatola_jumpscare(_\d+)?$/, slot: 'secret_gatola_jumpscare' },
  { match: /^gatola_gameover(_\d+)?$/, slot: 'gatola_gameover' },
  // Efeitos sonoros reais
  { match: /^sfx_ambience(_\d+)?$/, slot: 'sfx_ambience' },
  { match: /^sfx_footstep_heavy(_\d+)?$/, slot: 'sfx_footstep_heavy' },
  { match: /^sfx_footstep(_\d+)?$/, slot: 'sfx_footstep' },
  { match: /^sfx_door_creak(_\d+)?$/, slot: 'sfx_door_creak' },
  { match: /^sfx_door_locked(_\d+)?$/, slot: 'sfx_door_locked' },
  { match: /^sfx_flashlight(_\d+)?$/, slot: 'sfx_flashlight' },
  { match: /^sfx_heartbeat(_\d+)?$/, slot: 'sfx_heartbeat' },
  { match: /^sfx_cam_static(_\d+)?$/, slot: 'sfx_cam_static' },
  { match: /^sfx_horror_cue(_\d+)?$/, slot: 'sfx_horror_cue' },
  { match: /^sfx_horror_stinger(_\d+)?$/, slot: 'sfx_horror_stinger' },
  { match: /^sfx_pickup(_\d+)?$/, slot: 'sfx_pickup' },
  { match: /^sfx_trash_feed(_\d+)?$/, slot: 'sfx_trash_feed' },
  { match: /^sfx_punch(_\d+)?$/, slot: 'sfx_punch' },
  { match: /^sfx_vital_warning(_\d+)?$/, slot: 'sfx_vital_warning' },
  { match: /^sfx_victory(_\d+)?$/, slot: 'sfx_victory' },
  { match: /^sfx_ui_click(_\d+)?$/, slot: 'sfx_ui_click' },
];

/**
 * Descobre automaticamente o slot de áudio de qualquer nome de arquivo
 * (seja separado por espaço, underline, hífen ou numerado).
 */
export function resolveAudioSlotFromFilename(filename: string): AudioSlotId | null {
  const key = normalizeAudioKey(filename);
  if (!key) return null;
  for (const entry of SLOT_PREFIX_MATCHERS) {
    if (entry.match.test(key)) return entry.slot;
  }
  return null;
}

/**
 * Tabela completa de legendas PT/EN/ES correspondentes a cada slot/fala do jogo.
 * Exibidas tanto quando o áudio real (.mp3/.wav) toca quanto quando usa o som reserva.
 */
export const SUBTITLE_SCRIPTS: Partial<Record<AudioSlotId, SubtitleEntry[]>> = {
  // 1. Mateo O. Algo
  mateo_clue: [
    { speaker: 'Mateo O. Algo', text: 'Será que você acha o que eu escondi...?' },
    { speaker: 'Mateo O. Algo', text: 'Escucha la radio... ¿dónde está la llave?' },
    { speaker: 'Mateo O. Algo', text: 'Deixei meu crachá aí de lembrança. Não mexe nele.' },
  ],
  mateo_spotted: [
    { speaker: 'Mateo O. Algo', text: 'Ei... eu te vi. Não finge que não me viu.', tone: 'warning' },
    { speaker: 'Mateo O. Algo', text: 'No te muevas... te estoy mirando.', tone: 'warning' },
  ],
  mateo_key: [
    { speaker: 'Mateo O. Algo', text: 'Opa, chave bonita essa sua... agora é minha.', tone: 'warning' },
    { speaker: 'Mateo O. Algo', text: 'Sem chave mestra, sem saída. Regras são regras!', tone: 'warning' },
  ],
  mateo_escape: [
    { speaker: 'Mateo O. Algo', text: 'Tsc... achou a chave rápido demais, segurança.' },
  ],
  mateo_jumpscare: [
    { speaker: 'Mateo O. Algo', text: 'Achou que ia sair sem falar comigo?!', tone: 'warning' },
  ],
  mateo_gameover: [
    { speaker: 'Mateo O. Algo', text: 'Relatório concluído: a loja agora tem um novo funcionário... para sempre.', tone: 'warning', durationMs: 4600 },
  ],

  // 2. Grimace
  grimace_warp: [
    { speaker: 'Grimace', text: 'Feliz aniversário... experimenta meu shake roxo.', tone: 'warning' },
    { speaker: 'Grimace', text: 'Um golinho só... e você nunca mais volta pro escritório.', tone: 'warning' },
  ],
  grimace_jumpscare: [
    { speaker: 'Grimace', text: 'Happy birthday to you!', tone: 'warning' },
    { speaker: 'Grimace', text: 'Achou que o vazio roxo tinha saída?!', tone: 'warning' },
  ],
  grimace_gameover: [
    { speaker: 'Grimace', text: 'Você tomou o último gole... bem-vindo ao vazio roxo para sempre!', tone: 'warning', durationMs: 4500 },
    { speaker: 'Grimace', text: 'A festa acabou, segurança. Agora você faz parte da bebida.', tone: 'warning', durationMs: 4300 },
  ],

  // 3. Lixeira Freddy Fazbear
  freddy_shout: [
    { speaker: 'Lixeira Freddy Fazbear', text: 'O cholera, czy to Freddy Fazbear?!', tone: 'warning' },
    { speaker: 'Lixeira Freddy Fazbear', text: 'Har, har, har-har, har! Cadê o lixo que eu pedi?!', tone: 'warning' },
  ],
  freddy_escape: [
    { speaker: 'Lixeira Freddy Fazbear', text: 'Hmm... lixo limpo. Você escapou dessa vez.' },
  ],
  freddy_jumpscare: [
    { speaker: 'Lixeira Freddy Fazbear', text: 'O cholera, czy to Freddy Fazbear?!', tone: 'warning' },
  ],
  freddy_gameover: [
    { speaker: 'Lixeira Freddy Fazbear', text: 'Faltou reciclagem... agora o lixo é você!', tone: 'warning' },
    { speaker: 'Lixeira Freddy Fazbear', text: 'Hora de fechar a tampa da lixeira... com você dentro!', tone: 'warning' },
  ],

  // 4. OIIAIOIIIAI
  oiia_spin: [
    { speaker: 'OIIAIOIIIAI', text: 'O-I-I-A-I-O-I-I-I-A-I!' },
    { speaker: 'OIIAIOIIIAI', text: 'Gira, gira, gira... não adianta correr!' },
  ],
  oiia_escape: [
    { speaker: 'OIIAIOIIIAI', text: 'Ugh... girei demais. Na próxima eu te alcanço!' },
  ],
  oiia_jumpscare: [
    { speaker: 'OIIAIOIIIAI', text: 'OIIAIOIIIAI!', tone: 'warning' },
  ],
  oiia_gameover: [
    { speaker: 'OIIAIOIIIAI', text: 'Você não segurou o giro... tchauzinho!', tone: 'warning' },
    { speaker: 'OIIAIOIIIAI', text: 'Tonto? Porque pra mim o turno acabou!', tone: 'warning' },
  ],

  // 5. Skibidi Toilet
  skibidi_telegraph: [
    { speaker: 'Skibidi Toilet', text: 'Brrr Skibidi dop dop dop yes yes!' },
    { speaker: 'Skibidi Toilet', text: 'Tem alguém usando o banheiro aí fora?' },
  ],
  skibidi_escape: [
    { speaker: 'Skibidi Toilet', text: 'Glub... glub... essa descarga não me vence para sempre!' },
  ],
  skibidi_jumpscare: [
    { speaker: 'Skibidi Toilet', text: 'Brrr Skibidi dop dop YES YES!', tone: 'warning' },
  ],
  skibidi_gameover: [
    { speaker: 'Skibidi Toilet', text: 'Você foi puxado pela descarga, segurança!', tone: 'warning' },
    { speaker: 'Skibidi Toilet', text: 'Direto pelo encanamento... fim do seu turno!', tone: 'warning' },
  ],

  // 6. Smurf Cat
  smurf_jumpscare: [
    { speaker: 'Smurf Cat', text: 'We live... we love... we LIE!', tone: 'warning' },
    { speaker: 'Smurf Cat', text: 'Você olhou direto nos meus olhos pela câmera...', tone: 'warning' },
  ],
  smurf_gameover: [
    { speaker: 'Smurf Cat', text: 'Shailushai... você demorou demais para fechar o monitor!', tone: 'warning' },
    { speaker: 'Smurf Cat', text: 'Na floresta azul, ninguém ouve você gritar.', tone: 'warning' },
  ],

  // 7. GEGAGEDIGEDAGEDAGO / Nugget
  nugget_escape: [
    { speaker: 'Gegagedi Nugget', text: 'Não, por favor! Você pegou o nugget certo... sortudo!' },
    { speaker: 'Gegagedi Nugget', text: 'Ei! Não me deixa aqui na máquina sozinho!' },
  ],
  nugget_jumpscare: [
    { speaker: 'Gegagedi Nugget', text: 'Gegagedigedagedago! Wrong nugget!', tone: 'warning' },
  ],
  nugget_gameover: [
    { speaker: 'Gegagedi Nugget', text: 'Mmm... sabor frango vingativo!', tone: 'warning' },
    { speaker: 'Gegagedi Nugget', text: 'Você mordeu o nugget errado, segurança!', tone: 'warning' },
  ],

  // 8. Meowl
  meowl_call: [
    { speaker: 'Meowl', text: 'Miau... hu-hu... tô com fome aqui fora.' },
    { speaker: 'Meowl', text: 'Miaaau! Minha tigela tá vazia faz tempo!' },
  ],
  meowl_escape: [
    { speaker: 'Meowl', text: 'Nham, nham... tá bom, dessa vez eu deixo você passar.' },
  ],
  meowl_jumpscare: [
    { speaker: 'Meowl', text: 'MRRREOW-HOOOO!', tone: 'warning' },
  ],
  meowl_gameover: [
    { speaker: 'Meowl', text: 'A tigela ficou vazia... e você ficou sem turno!', tone: 'warning' },
    { speaker: 'Meowl', text: 'MRRREOW! Quem não alimenta o gato vira o jantar!', tone: 'warning' },
  ],

  // 9. Strawberry Elephant
  strawberry_arrival: [
    { speaker: 'Strawberry Elephant', text: 'Sente o peso do morango...', tone: 'warning' },
    { speaker: 'Strawberry Elephant', text: 'Trombete soando... o chão vai tremer!', tone: 'warning' },
  ],
  strawberry_escape: [
    { speaker: 'Strawberry Elephant', text: 'Ai! Esse pé de cabra dói! Eu volto na próxima noite!' },
  ],
  strawberry_jumpscare: [
    { speaker: 'Strawberry Elephant', text: 'FUUUU-ROOOOM!', tone: 'warning' },
  ],
  strawberry_gameover: [
    { speaker: 'Strawberry Elephant', text: 'Amassei você feito geleia de morango!', tone: 'warning' },
    { speaker: 'Strawberry Elephant', text: 'Ninguém para o elefante sem um pé de cabra!', tone: 'warning' },
  ],

  // 10. A Aparição & Os 7 Secretos
  apparition_spawn: [
    { speaker: 'Presença Desconhecida', text: 'Fica parado... não respira...', tone: 'secret' },
  ],
  apparition_dissolve: [
    { speaker: 'Cara Virando Pó', text: 'Aaaaah... estou virando poeira...', tone: 'secret' },
  ],
  apparition_jumpscare: [
    { speaker: 'Presença Desconhecida', text: 'Você se mexeu no escuro!', tone: 'warning' },
  ],
  apparition_gameover: [
    { speaker: 'Presença Desconhecida', text: 'Eu falei para apagar a lanterna!', tone: 'warning' },
  ],
  secret_troll: [
    { speaker: 'Troll Face', text: 'Problem? Hehehehe...', tone: 'secret' },
  ],
  secret_nyan: [
    { speaker: 'Nyan Cat', text: 'Nyan nyan nyan nyan!', tone: 'secret' },
  ],
  secret_doge: [
    { speaker: 'Doge', text: 'Woof! Much dark. Very scare. Wow.', tone: 'secret' },
  ],
  secret_pepe: [
    { speaker: 'Pepe the Frog', text: 'Feels bad, man... boa sorte nessa noite.', tone: 'secret' },
  ],
  secret_cheems: [
    { speaker: 'Cheems', text: 'Bonk! Nãom se amssusta.', tone: 'secret' },
  ],
  secret_big_knuckles: [
    { speaker: 'Big Knuckles', text: 'Do you know de wae?', tone: 'secret' },
  ],

  // 11. Gatola da Cartola — 8º Secreto / Chefão Final
  locutor_6am_fake: [
    {
      speaker: 'Locutor',
      text: 'Eu acho que você conseguiu finalmente zerar essa sexta noite... Espera aí! O que está acontecendo?!',
      tone: 'warning',
      durationMs: 5200,
    },
  ],
  gatola_intro: [
    {
      speaker: 'Gatola da Cartola',
      text: 'Olá, pequeno guarda... Me arrancaram de um desenho inocente e me prenderam neste pesadelo. E agora vamos brincar de mestre mandou... onde quem perde não volta para casa!',
      tone: 'boss',
      durationMs: 7200,
    },
  ],
  gatola_choice: [
    {
      speaker: 'Gatola da Cartola',
      text: 'Chega de correr! Pegue a arma e enfrente o pesadelo que você acordou!',
      tone: 'boss',
      durationMs: 4600,
    },
  ],
  gatola_coward: [
    {
      speaker: 'Gatola da Cartola',
      text: 'O mestre mandou... não fugir!',
      tone: 'boss',
      durationMs: 3600,
    },
  ],
  secret_gatola_laugh: [
    { speaker: 'Gatola da Cartola', text: 'HAHAHAHAHAHA!', tone: 'boss', durationMs: 2600 },
  ],
  secret_gatola_jumpscare: [
    {
      speaker: 'Gatola da Cartola',
      text: 'HAHAHAHAHAHA! O MESTRE MANDOU... MORRER!',
      tone: 'boss',
      durationMs: 3600,
    },
  ],
  gatola_gameover: [
    {
      speaker: 'Gatola da Cartola',
      text: 'A cortina se fecha e o monstro devora a plateia!',
      tone: 'boss',
      durationMs: 4800,
    },
  ],
};
