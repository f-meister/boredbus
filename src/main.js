import './style.css';
import { createScene } from './scene.js';
import { Game } from './game.js';

const $ = (selector) => document.querySelector(selector);
const show = (selector, visible) => $(selector).classList.toggle('hidden', !visible);
const app = $('#app');
let phoneOpen = false;
let game;

function openPhone() {
  if (!game || game.state.phase !== 'waiting') return;
  phoneOpen = true;
  const frame = $('#phone-frame');
  if (frame.getAttribute('src') === 'about:blank') frame.src = 'https://track.numpang.net';
  show('#phone-view', true);
  $('#return').focus();
}
function closePhone() {
  phoneOpen = false;
  show('#phone-view', false);
}
const scene = createScene($('#world'), {
  onPhone: openPhone,
  onBusReady: () => game?.busReady(),
  onBusDeparted: () => game?.busDeparted(),
});
game = new Game((state) => {
  const active = state.phase !== 'menu';
  app.classList.toggle('playing', active);
  show('#menu', !active);
  show('#hud', active && state.phase !== 'ending');
  show('#bus-modal', state.phase === 'bus');
  show('#ending', state.phase === 'ending');
  scene.setUnlocked(state.unlocked);
  scene.setPeople?.(state.people);
  scene.showBus(['arriving', 'bus', 'departing', 'forced-arriving', 'forced', 'ending'].includes(state.phase));
  if (state.phase === 'departing') scene.departBus();
  $('#people-count').textContent = `${state.people} ${state.people === 1 ? 'PERSON' : 'PEOPLE'}`;
  $('#status').textContent = ['arriving', 'forced-arriving'].includes(state.phase)
    ? 'Here comes your bus!'
    : state.phase === 'departing' ? 'There goes your bus.'
    : state.phase === 'forced' ? 'A full stop! Your ride is here.'
    : state.unlocked ? 'A few new friends have joined the wait.' : 'Your bus is on its way. Probably.';
  if (state.phase !== 'waiting' && phoneOpen) closePhone();
});

$('#start').addEventListener('click', () => game.start());
$('#about').addEventListener('click', () => { show('#about-modal', true); $('#about-modal .close').focus(); });
document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => show(`#${button.dataset.close}`, false)));
$('#board').addEventListener('click', () => game.board());
$('#stay').addEventListener('click', () => game.stay());
$('#restart').addEventListener('click', () => game.start());
$('#phone-shortcut').addEventListener('click', openPhone);
$('#return').addEventListener('click', closePhone);
$('.brand').addEventListener('click', (event) => event.preventDefault());
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (phoneOpen) closePhone();
    else show('#about-modal', false);
  }
});
window.addEventListener('resize', () => scene.resize());
