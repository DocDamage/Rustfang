import { driverOf } from '../drivers/roster.js';
// Main menu and the roster. The selected machine stays live during selection.
import { appearances, appearanceKey } from '../modes/appearance.js';
import { BOOTH_QUOTES, BOOTH_TICKETS as NAMES } from '../audio/voice-lines.js';
import { PAIRS } from '../contestants/roster.js';
import { reducedMotion } from '../core/input/accessibility.js';
import { FIGHTERS } from '../config/fighters.js';
import { drivers } from '../core/storage.js';
import { PAD } from '../core/input/bindings.js';
import { padButtonName } from '../core/input/pad-type.js';
import { css, fill, make, textSetter } from './dom.js';
import { nightly } from '../config/nightmares.js';

const BIOS = {
  ...nightly((row) => row.line),
  'punchline': 'Everybody sees it coming. That is the joke.',
  'highwire': 'Has never once looked down.',
  'till': 'Six tickets, one winner.',
  'earthmover': 'A road should outlive its builder.',
  'railreaper': 'Never once delayed. Never once early.',
  'frostbite': 'Keeps a winter in the glovebox.',
  'backdraft': 'First to the fire. Last to leave.',
  'skyhook': 'Inspects the skyline from above.',
  'undertow': 'Smells the tide under the asphalt.',
  'lowblow': 'Moves to a private metronome.',
  'graveworm': 'Hears the street through a mile of stone.',
  'iron-tithe': 'Every wish leaves a balance due.',
  'prismwrit': 'Proofreads yesterday for a living.',
  hellblock: 'An escaped engine with a score to settle.',
  sawtooth: 'Brings two wheels and a saw to a fistfight.',
  pallbearer: 'Always keeps one seat open in the back.',
  gallows: 'Tows away the losers. Sometimes in pieces.',
  guttermaw: 'Cleans up the streets one mouthful at a time.',
  greasetrap: 'Runs a kitchen with a very short menu.',
  tombhaul: 'Jumps the graveyard fence to collect debts.',
  skidrift: 'Cuts corners faster than a crooked dealer.',
  skyreaver: 'Lost the runway. Kept the missiles.',
  blacktop: 'Collects pink slips and unpaid grudges.',
  machwraith: 'Outruns the sound of the starting gun.',
  warbringer: 'The last tank left on the wrong side of town.',
};
const button = (cls, text, run) => {
  const b = make('button', cls, text);
  b.onclick = run;
  return b;
};

export function createTitleScreen(act, input, pause) {
  const { rounds, locker, profile } = act;
  const root = make('section', 'title open');
  const counter = make('div', 'counter');
  const sign = make('h1', '', 'RUSTFANG');
  const nameplate=fill(make('div','nameplate'),make('b','','01'),make('span','','HELLBLOCK'));
  const board = make('div', 'board');
  const help = make('p', 'ticket-help');
  const setHelp = textSetter(help);
  let index = 0;
  let picking = false;
  let mode;
  let shown = '', cursor = '', entries = [];
  const tickets = NAMES.map((label, i) => {
    const status = i === 4 && !profile.storyCleared ? 'Locked' : '';
    const ticket = fill(button('ticket', '', () => punch(i)), make('i', '', String(i + 1).padStart(2, '0')),
      make('b', '', label), make('small', '', status));
    ticket.classList.toggle('locked', Boolean(status));
    ticket.onmouseenter = () => focus(i);
    ticket.onfocus = () => focus(i);
    return ticket;
  });
  fill(board, make('div', 'sign', 'Main menu'), ...tickets);
  fill(counter, sign, nameplate, board, help);
  const rack = make('div', 'rack');
  const covers = make('div', 'covers');
  const chapter = make('h2');
  const issue = make('span');
  const bio = make('div', 'bio');
  const bar = fill(make('div', 'browse'),
    button('', '◀', () => change(-6)), issue, button('', '▶', () => change(6)));
  fill(rack, fill(make('div', 'volume'), chapter, bar), covers, bio);
  const choose=button('accept', 'Choose  ►', accept);
  const pick = fill(make('div', 'selection'), rack, fill(make('div', 'pick-bar'),
    button('', 'Back', back), choose));
  const tip = make('small', 'rack-tip');
  pick.append(tip);
  const setTip = textSetter(tip);
  const splash = make('div', 'spill');
  const loading = make('strong', 'preparing');
  fill(root, counter, pick, splash, loading);
  function focus(i) {
    index = (i + tickets.length) % tickets.length;
    tickets.forEach((node, n) => node.classList.toggle('selected', n === index));
  }

  function driverTag() {
    try { tickets[9].querySelector('small').textContent = drivers()?.active().name ?? ''; }
    catch { tickets[9].querySelector('small').textContent = ''; }
  }
  driverTag();

  function open(name) {
    root.classList.add('under');
    pause.show('', name, () => {
      pause.hide();
      root.classList.remove('under');
      driverTag();
      if (picking) pick.querySelector('.accept').focus();
      else tickets[index].focus();
    });
  }

  function punch(i) {
    focus(i);
    if (tickets[i].classList.contains('locked')) {
      act.speak(BOOTH_QUOTES[2]);
      return;
    }
    const ticket = tickets[i];
    if (input.options.flashes && !reducedMotion(input.options)) {
      const stub = ticket.cloneNode(true);
      const { x, y, width, height } = ticket.getBoundingClientRect();
      Object.assign(stub.style, { left: x + 'px', top: y + 'px', width: width + 'px', height: height + 'px' });
      stub.classList.add('punched');
      stub.tabIndex = -1;
      stub.disabled = true;
      splash.replaceChildren(stub);
      splash.animate([{ opacity: 1, clipPath: 'circle(14% at 72% 50%)' },
        { opacity: 1, clipPath: 'circle(110% at 72% 50%)', offset: 0.45 }, { opacity: 0 }], 360);
    }
    if (i === 2) return act.garage();
    if (i === 9) return open('profiles');
    if (i === 10) return open('modes');
    if (i === 8) return location.assign(new URL('showroom.html', location.href));
    act.speak(NAMES[i]);
    if (i >= 5) return open(['album', 'settings', 'credits'][i - 5]);
    mode = i === 3 ? 'story' : i === 1 ? 'training' : 'setup';
    rounds.select('classic'); rounds.career.active = null;
    rounds.endless = i === 4;
    if (rounds.endless) act.pickArena(rounds.city);
    if (i === 0) rounds.restore();
    picking = true;
    chapter.textContent = NAMES[i].toUpperCase();
    root.classList.add('picking');
    shown = '';
    entries=appearances(act.roster(),profile);
    cursor=appearanceKey(rounds.fighter,profile.records[rounds.fighter]?.alt);
    if(!entries.some(e=>e.key===cursor))cursor=entries[0].key;
    browse(cursor);
    choose.focus();
  }

  function back(restoreFocus = true) {
    if(picking)act.pick(rounds.fighter);
    picking = false;
    rounds.endless = false;
    root.classList.remove('picking');
    if (restoreFocus) tickets[index].focus();
  }
  function browse(key) {
    const entry=entries.find(e=>e.key===key);
    if(!entry)return;
    cursor=key;
    act.previewAppearance(entry.id,entry.alt);
    draw();
  }
  function accept() {
    const entry=entries.find(e=>e.key===cursor);
    if(!entry||!act.selectAppearance(entry.id,entry.alt))return;
    open(mode);
  }
  function change(delta) {
    const at=entries.findIndex(e=>e.key===cursor);
    let to=(at+delta+entries.length)%entries.length;
    if(Math.abs(delta)===6){
      const pages=Math.ceil(entries.length/6);
      const page=(Math.floor(at/6)+Math.sign(delta)+pages)%pages;
      to=Math.min(entries.length-1,page*6+at%6);
    }
    browse(entries[to].key);
  }
  function draw() {
    const at=entries.findIndex(e=>e.key===cursor),entry=entries[at], f=FIGHTERS[entry.id];
    const page=Math.floor(at/6), rackKey=page+'-'+entries.length;
    if(shown!==rackKey){
      shown=rackKey;
      issue.textContent='Page '+(page+1)+' / '+Math.ceil(entries.length/6);
      covers.replaceChildren(...entries.slice(page*6,page*6+6).map((e,n)=>{
        const art=make('img');
        art.src='assets/roster/'+e.key+'.webp';art.alt='';
        const cover=fill(button('cover','',()=>{browse(e.key);accept();}),art,
          make('i','','#'+String(page*6+n+1).padStart(2,'0')),make('b','',e.name));
        cover.dataset.appearance=e.key;
        cover.setAttribute('aria-label',e.name);
        if(e.alt){
          cover.classList.add('alternate');cover.style.setProperty('--accent',css(e.edge));
          cover.append(make('small','variant-stamp','ALT'));
        }
        cover.onmouseenter=()=>browse(e.key);
        return cover;
      }));
    }
    [...covers.children].forEach((node,n)=>node.classList.toggle('selected',n===at%6));
    const partner = PAIRS[f.id];
    const build = partner ? partner.name + ' • U to exit or board' : 'Build '+(locker.at(f.id)+1)+' / 5';
    bio.replaceChildren(fill(make('div'),make('b','',entry.name),
      make('span','',driverOf(f.id,entry.alt).name+' • '+build)),
      make('p','',entry.alt?entry.detail:BIOS[f.id]),
      make('strong','',f.armor+' ARMOR     /     '+Math.round(f.topSpeed*3.6)+' KM/H     /     '+f.flipTime+'s FLIP'));
  }
  focus(0);
  return {
    root,
    get coversStage() { return !picking && !root.classList.contains('under'); },
    show(on) {
      root.classList.toggle('open', on);
      if (on) {
        tickets[4].classList.toggle('locked', !profile.storyCleared);
        tickets[4].querySelector('small').textContent = profile.storyCleared ? '' : 'Locked';
        root.classList.remove('under');
        driverTag();
        back(false);
        tickets[0].focus();
      }
    },
    step() {
      const m = input.menu;
      if (pause.root.classList.contains('open')) return pause.update(false);
      if (!picking) {
        const direction = m.down || m.right ? 1 : m.up || m.left ? -1 : 0;
        if (direction) tickets[(index + direction + tickets.length) % tickets.length].focus();
        if (input.keys.fresh.has('KeyG') || m.button === PAD.Y) punch(2);
        else if (m.confirm) punch(index);
      } else if (m.back) back();
      else if (m.confirm) accept();
      else if (m.button === PAD.LB || m.button === PAD.RB) {
        change(m.button === PAD.LB ? -6 : 6);
      }
      else if (m.left || m.right || m.up || m.down) change(m.left ? -1 : m.right ? 1 : m.up ? -3 : 3);
    },
    update() {
      const pad = input.device === 'pad';
      const confirm = input.options.menuNintendo && input.pad.type === 'nintendo' ? PAD.B : PAD.A;
      setTip(pad ? [PAD.LB, PAD.RB].map((k) => padButtonName(input.padType, k)).join(' / ') + '   Switch page'
        : 'Tab   /   Browse controls');
      setHelp(pad ? 'Stick to browse   /   ' + padButtonName(input.padType, confirm) + ' to select'
        : 'Arrows to browse   /   Enter to select');
      loading.textContent = rounds.waiting ? 'Building rivals… ' + Math.round(rounds.ready * 100) + '%' : '';
    },
  };
}
