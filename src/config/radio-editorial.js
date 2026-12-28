// Links are spoken during live mode as short station inserts. The copy describes Rustfang's fictional city.
import { DIAL } from './radio.js';

const anchors = ['the overnight expressway', 'the observatory rooftop', 'the castle approach',
  'the archives downtown', 'the test track', 'the river path', 'the college quad', 'the last exit',
  'the repair yard', 'the backlot', 'the theatre entrance', 'the late-night counter', 'the old signal station',
  'the arena gates', 'the evidence locker', 'the transmitter hill', 'the public square', 'the neighborhood corner',
  'the club basement'];

const copy = {
  id: [
    'If you can see @, you can hear us. This is #.',
    'Keep one hand on the dial until you find @. You are listening to #.',
    'The light over @ means we are live. Welcome to #.',
    'From @ to the far side of the city, you are tuned to #.',
    'Local voices from a little booth near @. Stay with #.',
    'Across town tonight, all roads lead past @. This is #.',
    'The city has a thousand sounds. This one is #, broadcasting from @.',
    'For the people still up around @, this is #.',
    'We have the window open at @. That is Rustfang outside, and this is #.',
    'Take the next turn if you are looking for @. Stay here if you are looking for #.',
    'There is a light on by @. The name on the door is #.',
    'You found the signal out by @. You have #.',
  ],
  link: [
    'I have twenty seconds until the next program. That is exactly how long it takes to cross @ at this hour.',
    'Somebody left a note on the desk. It just says meet me at @. What a way to start a shift.',
    'They used to shut the lights off at @ after sundown. Now the lights wait for us.',
    'I walked past @ before the show. The windows were dark but I could hear laughing inside.',
    'We have listeners as close as @ and as far away as the end of the antenna cable.',
    'The station clock says a quarter past. The clock by @ says it is still yesterday.',
    'A regular at @ asked what we put on when nobody writes in. The answer is whatever we wanted to hear anyway.',
    'If you are waiting on somebody by @, tell them you heard about it here first.',
    'Look up when you next pass @. There is a sign over the door that nobody ever reads.',
    'The parking meter at @ ran out while I was talking. The next voice belongs to someone with better timing.',
    'A late shift at @ can feel like the whole city has shut down. We will keep you company.',
    'They painted a line around @ to keep people from cutting through. People took it as a shortcut map.',
    'I keep a postcard of @ on the mixing desk. It looks different when the buses have stopped.',
    'If you hear a knock outside @, it probably means the next shift is early for once.',
    'There are two ways to get to @. The long one is worth it if you have the window cracked.',
    'Somebody changed the sign at @ from closed to almost. That feels right for this time of night.',
    'The cashier by @ keeps a list of good stories under the register. One of them starts about like this.',
    'I took the quiet way past @. Turns out the quiet way has its own very particular noise.',
    'Someone at @ asked us to slow things down for a minute. I think we can do better than that.',
    'We have time for one more before the lights go out at @. I am glad you stayed.',
  ],
  weather: [
    'Wet pavement near @ tonight. Ease through the corners and watch for reflections.',
    'The sun is coming up behind @. The first light is right at windshield height.',
    'Fog has settled around @. Count the next streetlight before you commit to the turn.',
    'The underpass by @ is holding water. Take the open road if you can.',
    'A bright stretch over @ is about to give way to a fast shower. Put your helmet visor down.',
    'The wind has picked up around @. Give the bridges a little more room tonight.',
    'The pavement is cooling fast near @. Anyone still running warm tires should know.',
    'Street crews are out by @. Follow the cones until you are clear of the work.',
    'The rain has let up at @. Keep your lights on until the mist clears.',
    'The lights by @ are switching to their overnight pattern. Expect a longer wait at the first crossing.',
    'There is a crowd clearing out of @. Give people time to get across.',
    'We have slick patches in the shade near @, even where the open road looks dry.',
  ],
  comedy: [
    'I put my lucky wrench down at @. Pardon the noise. It has started its own show.',
    'They asked me to announce a prize winner at @. It turns out I was reading a parking ticket.',
    'I saw someone parallel park outside @ in a single move. They were on foot.',
    'We have a lost and found notice from @. If you lost the word found, call back.',
    'The big sign by @ says next exit. It has said that through three exits.',
    'A listener at @ wanted to know what my favorite gear was. Fifth, because it never asks questions.',
    'The manager of @ told me to keep it brief. I think the full size is supposed to arrive Tuesday.',
    'I bought a folding map near @. It got me home, but it has not folded since.',
    'The clock at @ is five minutes slow. There are worse ways to get a longer lunch.',
    'Our remote van is outside @. It is technically moving, but only when we take our foot off the brake.',
  ],
  return: [
    'Back on # after a short stop at @. Here is what is next.',
    'The station light is back on at @. Thanks for waiting with us.',
    'That is the end of our break. The sound of @ is still coming to you on #.',
    'We have the line back from @. Let us get right to it.',
    'If you came in during the break, settle in. This is #, straight from @.',
    'Back at the desk by @. Someone found the next tape.',
    'We are through the break, and @ is still wide awake.',
    'A quick nod to everybody just joining us from @. Here comes the next segment.',
  ],
};

const ads = [
  'Gallows Towing. When your arrival becomes a departure, our night crew has you covered.',
  'Grease Trap Kitchen. Get a hot meal before your radiator gets the same idea.',
  'Mister Till’s coat check. Stubs go in your pocket. Secrets stay in yours.',
  'Last Light Auto Glass. We put the world back where your windshield used to be.',
  'Rime’s Roadside Warmers. A hot drink and two dry gloves. Pairs are available on request.',
  'Backlot Bearing Company. Less squeal in the wheel. Save the drama for the grandstand.',
  'The Courtesy Clutch. We serve decaf until the drivers stop making that face.',
  'South Span Shoe Repair. Bring the boot in, leave the floor where you found it.',
  'The Night Shift Locksmith. Locked out of your own toolbox? We are awake.',
  'Midway Umbrella Exchange. Return any umbrella you recognize.',
  'The Second Lane Driver School. Learn to keep your eyes up and your elbows in.',
  'Till Street Tailors. We can take in a jacket or let out an entire pit crew.',
  'Paint by Eddy. Every color of the tide, including the alarming ones.',
  'Switchyard Shoe Shine. Platform two all night. The shine lasts past your last train.',
  'The Fair Haven Turntable. If a table is missing, we probably put it on a record.',
  'Deep Cut Dent Repair. The hollow sound is free. The estimate is also free.',
  'Brake Dance Lessons. We provide the floor. You provide the stopping distance.',
  'The Pocket Chalk Company. Make a mark, change your mind, try again.',
  'Big Tread Pet Wash. The attendant has been asked to specify which client gets the hose.',
  'The Swan Neck Diner. Free refill on coffee, advice, or a measured combination of both.',
  'North Pier Rainwear. The forecast says chance of weather. We carry the whole range.',
  'The Late Bell Gym. First round starts at six. Pick whichever six you can make.',
  'The Velez Stitch Shop. Lost a button? We have a drawer full of suspects.',
  'The Empty Booth Photo Studio. Smile like they just waved the green flag.',
  'One More Exit Travel Service. We specialize in weekends that start on Thursday.',
  'Crosswind Laundry. We return everything except the reason you brought it in.',
  'Signal Hill Courier. We take small parcels and surprisingly large apologies.',
  'The West Haven Folding Chair Company. Guaranteed to stay open until you sit down.',
  'Night Depot Snacks. Get something salty before you salt the driveway.',
  'Streetlight Battery Service. Let us know which one of you needs the jump.',
];

const skits = [
  ['lost-wrench', [
    ['host-0', 'Did you call Gallows Towing about your car?', 0.12, 4.5],
    ['host-2', 'About my wrench. The car brought it along.', 4.7, 9.5],
  ]],
  ['last-chair', [
    ['host-1', 'Why are you carrying a folding chair to the garage?', 0.12, 4.9],
    ['host-3', 'The race is on the radio. I promised myself a front row.', 5.1, 10.8],
  ]],
  ['coat-check', [
    ['host-2', 'One jacket for the coat check, please.', 0.12, 4.2],
    ['host-0', 'Of course. Keep the ticket until the jacket recognizes you.', 4.45, 10.4],
  ]],
];

function radioSketches() {
  return skits.map(([key, entries]) => {
    const turns = entries.map(([persona, text, start, end]) => ({ persona, text, start, end }));
    return { id: 'skit-' + key, station: null, category: 'ad', slot: 'ad', delivery: 'radio', persona: 'ensemble',
      text: turns.map((line) => line.text).join(' '), seconds: turns.at(-1).end + 0.12, turns };
  });
}

const stationEdits = {
  'dj-dominion-comedy-8': 'The clock by the castle gate runs five minutes slow. '
    + 'There are worse ways to get a longer lunch.',
};

export function radioEditorial() {
  const stations = DIAL.slice(1).flatMap((station, i) => Object.entries(copy).flatMap(([slot, lines]) =>
    lines.map((text, j) => ({
      id: 'dj-' + station.id + '-' + slot + '-' + j, station: station.id,
      persona: 'host-' + (station.index % 4), category: 'dj', slot, delivery: 'radio',
      text: stationEdits['dj-' + station.id + '-' + slot + '-' + j]
        ?? text.replaceAll('#', station.name).replaceAll('@', anchors[i]),
    }))));
  return [...stations, ...radioSketches(), ...ads.map((text, i) => ({
    id: 'fictional-ad-' + i, persona: 'host-' + (i % 4), category: 'ad',
    slot: 'ad', station: null, text, delivery: 'radio',
  }))];
}
