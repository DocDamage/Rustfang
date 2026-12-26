## I. Integrate existing procedural cues and local media

> **Mandatory update:** Apply [complete voice coverage (L)](07-complete-voice-coverage.md) and
> [RTX 3060 offline profile (M)](08-rtx3060-local-production.md). Those sections override
> narrower scope, blanket pack exclusions, hard-coded models and weaker release checks below.


**src/audio/voice-remaster.js**. Use URL allowlist, immutable OGG files, no arbitrary URL requests.
Small bounds for recipe overrides; never decode whole podcasts into RAM. Map private local media
URLs only if exact path is approved. Missing/corrupt assets use existing originals, warn in dev.
Load one manifest per session; do not expose private receipts/evidence to browser.

~~~javascript
const ROOT = new URL('../../', import.meta.url);
const HOME = new URL('../../assets/voice-remaster/', import.meta.url);
const FILE = /^[a-f0-9]{64}\.ogg$/;
const CUES = new Set(['roar', 'chuckle', 'mutter', 'ghost1', 'ghost2', 'scream1',
  'scream2', 'scream3', 'yelp1', 'yelp2', 'gulp', 'burp']);

export function createVoiceRemaster(fetcher = fetch) {
  let data = { recipes: {}, media: {}, radio: {} };
  let pending;
  function safe(entry) {
    return entry && FILE.test(entry.file) && Number.isFinite(entry.seconds) && entry.seconds > 0;
  }
  function file(entry) {
    return safe(entry) ? new URL(entry.file, HOME) : null;
  }
  function load() {
    if (!pending) pending = (async () => {
      try {
        const response = await fetcher(new URL('manifest.json', HOME), { cache: 'no-cache' });
        if (!response.ok) return false;
        const j = await response.json();
        if (j.schema !== 1 || !j.recipes || !j.media || !j.radio) return false;
        data = j;
        return true;
      } catch (err) {
        console.warn('Voice manifest unavailable', err);
        return false;
      }
    })();
    return pending;
  }
  async function applyRecipes(sounds, reader) {
    await load();
    for (const [key, entry] of Object.entries(data.recipes)) {
      if (!CUES.has(key) || !sounds.has(key) || !safe(entry) || entry.seconds > 3) continue;
      try {
        const reply = await fetcher(file(entry));
        if (!reply.ok) continue;
        const bytes = await reply.arrayBuffer();
        if (bytes.byteLength > 1024 * 1024) continue;
        const buffer = await reader.decodeAudioData(bytes);
        if (buffer.numberOfChannels !== 1 || buffer.duration > 3) continue;
        if (Math.abs(buffer.duration - entry.seconds) > .05) continue;
        sounds.set(key, buffer);
      } catch (err) {
        console.warn('Retaining legacy vocal cue', key, err);
      }
    }
  }
  function resolveMedia(original) {
    const u = new URL(original, ROOT);
    if (u.origin !== ROOT.origin || !u.pathname.startsWith(ROOT.pathname)) return u;
    const rel = decodeURIComponent(u.pathname.slice(ROOT.pathname.length));
    if (rel.startsWith('assets/music/') || rel.startsWith('assets/sfx/')) return u;
    return file(data.media[rel]) ?? u;
  }
  const radioEntries = () => Object.entries(data.radio)
    .filter(([, e]) => safe(e)).map(([id, e]) => ({ ...e, id }));
  return { load, applyRecipes, resolveMedia, radioEntries, radio: (key) => file(data.radio[key]) };
}
~~~

Patch **src/audio/bank.js**:
- Import createVoiceRemaster from './voice-remaster.js'.
- Change signature to createBank(remaster = createVoiceRemaster()).
- Inside load(), immediately AFTER await Promise.all([make(), fetchAll()]); add
  await remaster.applyRecipes(sounds, new Offline(1, 1, RATE));
- Keep makeup/fetch logic, recording enumeration and fallback behavior. Do not edit CUE_LIST,
  procedural RECIPES, or names in existing handlers. Do not replace decoded sounds before make().
- In src/audio/audio.js instantiate one shared remaster, pass to createBank(remaster), expose
  remaster in return object. For private audio player call await remaster.load() before playback.
- Local existing dialogue/radio files: at actual path resolution call remaster.resolveMedia(originalURL).
  On OG decode/play failure retry original URL once. NEVER rewrite the manifest of existing recorded
  episodes. Do not remaster assets/music; original tracks stay exactly as they are.
- In src/audio/voices.js existing pitch changes also affect vocal samples; audition these.
  If unnatural, add an explicit optional vocal flag per cue and clamp pitch to .94–1.06 for
  intelligible dialogue only, preserving mechanical and nonverbal pitch for legacy effect cues.
  Do not radically change spatial mixer. For long lines use media element, not SFX bank.

The local radio implementation was not present in Git; inspect privately installed
src/audio/radio.js (if any) and tools/test-radio.mjs BEFORE adding hooks. If nonexistent,
implement small additive adapter below for original DJ/ad segments; integrate with existing
music scheduler only when real radio installed. Do not invent a radio.js that silently
breaks ZIP imports or replaces existing rights-screened manifest.

## J. DJ LINKS AND FICTIONAL ADVERTISEMENTS — new material

### Radio content architecture

Production target per station: 12 station IDs, 20 generic DJ links, 12 weather/traffic-style
fictional in-game links, 10 comedy bits, 8 transitions/returns; 30 ads across all stations initially.
Executable seed library below contains 16 complete lines per station and 8 complete ads;
expand editorial pool to those quotas before release, with distinct scripts, not placeholders.
Scale toward 100 station-specific links + 100 ads by adding approved scripts, not duplicating
the same recording with pitch changes. Never claim real-world news or real emergency warnings.
Ad copy uses fictional shops/products; clearly within Rustfang universe. Example brands are
proposals, screen commercial name conflicts. No real licensed jingles or clips. Music is not
generated by this plan. Optional car stereo filter/advert mastering on voices, separate from
game's existing music. No voice entry identifies an actual song unless credits/metadata verified.

Scheduler rules: play station ID upon tune if available, then program/track; generic link after
2 completed tracks/program segments, ad break after 4; maintain recent 4 IDs per station;
no ads over active talk episodes or cutscenes; never cut archival episodes. For long shows use
segment boundaries or wait until finish, not a wall-clock interrupt. No repeat until pool exhausted,
8–25s links, 15–35s ads target (actual script/time enforced at review), two-person ads assembled
from dry speech stems; space for natural breaths. Radio volume separate from SFX; avoid double
ducking. Pause on title/garage/results or visibility hide; on station change cancel pending
loads and avoid old voice leaks. Announcer must not obscure important gameplay voice or cues.
The following scripts are original examples and functional generation logic, not audio placeholders.

**tools/voice/radio_jobs.py** — create fully written original sample scripts and jobs from an
explicit station config. Each ID has a complete script, usable in a test station. Expand template
combination pool after editorial review; do not randomly synthesize incorrect song names.
Config .voice-work/radio-config.json: object "stations" containing array of records with "id",
"spoken_name", "persona"; "personas" mapping persona to approved reference, reference_sha256,
ref_text, evidence; include one approved ad-merchant persona. User selects station IDs to match
actual radio manifest. No fabricated local path. Owner reviews all text and commercial name rights
before copying generated jobs into approved job list.

~~~python
import json
from inventory import WORK, write_json, inside, sha

LINKS = [
    ("id", "You're tuned to {station}. Keep the wheels turning. We're staying with you tonight."),
    ("id", "This is {station}, broadcasting from the wrong side of the tracks."),
    ("return", "And we're back. Hope your suspension survived that little break."),
    ("link", "Night's young. Gas tank's not. Let's keep this city moving."),
    ("link", "You hear that rattling? Either it's your dashboard or the city applauding."),
    ("link", "Somebody just called in to report a perfectly normal evening. We don't believe them."),
    ("link", "If your ride has more dents than doors, congratulations. You've got character."),
    ("link", "Hang on to that steering wheel. We've got another stretch of road ahead."),
    ("traffic", "In the Rustfang world, the eastern service roads look rough tonight. Pick your route wisely."),
    ("traffic", "Fictional city traffic update: the garage district is loud, crowded, and entirely itself."),
    ("weather", "Here's the forecast from our busted studio window: dark clouds and dirty wind."),
    ("comedy", "The station coffee machine transformed again. Apparently it wants a rematch."),
    ("comedy", "Our producer says the studio chair is a collectible. That's why it has no wheels."),
    ("return", "That's enough business. Back to your regularly scheduled questionable decisions."),
    ("link", "You don't need a shiny paint job to make an impression. Sometimes the dents tell the story."),
    ("link", "It's another long night out there. Wherever you're headed, we're riding along."),
]
ADS = [
    ("bolt-bucket", "Try Bolt Bucket Salvage, the in-world yard where spare parts find a second life. "
     "From mismatched bumpers to suspiciously shiny bolts, there's always something worth a look. "
     "Bolt Bucket Salvage. Your car has history. We probably have the missing pieces."),
    ("midnight-muffin", "Hungry after a long night behind the wheel? Midnight Muffin is serving "
     "fictional garage snacks until the last wrench hits the floor. Try the Brake Dust brownie. "
     "It's chocolate, we promise. Midnight Muffin. Good food for terrible parking."),
    ("dent-district", "At Dent District Detailing, we don't ask where the scratches came from. "
     "We just make the rest of your paint look like it belongs with them. "
     "Dent District. A little polish goes a long way in Rustfang."),
    ("gasket-cafe", "Welcome to Gasket Cafe, where the coffee is hot and the seats are made from "
     "old upholstery. Bring a friend, bring your stories, leave the engine outside. "
     "Gasket Cafe. Fresh coffee, secondhand furniture, first-rate gossip."),
    ("chrome-thread", "Chrome Thread Outfitters. Fictional work jackets with enough pockets "
     "for all those bits you swear you'll put back tomorrow. Find your color, find your fit. "
     "Chrome Thread. Built for the garage, comfortable enough for the couch."),
    ("last-lap-laundry", "Last Lap Laundry knows your jacket smells like a repair shop. "
     "We've got a washer with your name on it, in very tiny handwriting. "
     "Last Lap Laundry. Get the grease out, keep the memories."),
    ("tin-can-theater", "The Tin Can Theater presents another night of in-world films and "
     "questionable popcorn. No fancy seats, just big pictures and a little local pride. "
     "Tin Can Theater. The cheapest seat in town is still a seat."),
    ("rusty-rooster", "Rusty Rooster Repair. If it squeaks, rattles or makes a noise "
     "you can't describe, tell us about it. Our fictional mechanics have heard worse. "
     "Rusty Rooster. We'll listen before we reach for a wrench."),
]
def job(id_, text, persona, personas, category, station, brand=None):
    ref = personas[persona]
    if sha(inside(ref["reference"])) != ref["reference_sha256"]:
        raise ValueError("reference changed")
    return {"id": id_, "key": id_, "delivery": "radio", "kind": "speech", "route": "qwen",
            "provenance": "original-script", "permission": "review-required",
            "evidence": ref["evidence"], "evidence_sha256": sha(inside(ref["evidence"])),
            "reference": ref["reference"],
            "reference_sha256": ref["reference_sha256"], "ref_text": ref["ref_text"],
            "text": text, "style": "radio", "persona": persona,
            "category": category, "station": station, "brand": brand, "seed": 1234}

def main():
    cfg = json.loads((WORK / "radio-config.json").read_text(encoding="utf-8-sig"))
    personas = cfg["personas"]
    rows = []
    for st in cfg["stations"]:
        for i, (category, text) in enumerate(LINKS):
            rows.append(job(f'{st["id"]}-{category}-{i+1}', text.format(station=st["spoken_name"]),
                            st["persona"], personas, category, st["id"]))
    for brand, text in ADS:
        rows.append(job("ad-" + brand, text, "ad-merchant", personas, "ad", "*", brand))
    write_json(WORK / "radio-jobs-review.json", rows)
    print("Authored", len(rows), "complete scripts; review permissions before rendering")

if __name__ == "__main__":
    main()
~~~

For real intro/outro specificity, add reviewed local track metadata to an owner-owned JSON catalog
(id, title, artist, rights_verified). Generate a link only if rights_verified and actual upcoming
track is known, e.g. "Coming up next, {title} by {artist}." Use producer-approved pronunciation.
Save link metadata for beforeTrack/afterTrack constraints; scheduler filters by actual upcoming ID.
Generic links shown above require no song metadata. No scripted claim that a song is playing
when not. Script-only name references are not authorization to fetch or reconstruct music.

