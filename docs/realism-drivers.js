// Each outfit supplies two arena comparisons and three studio views.
const driverReviews = [
  {id:'vivi',name:'Vivi Gnash',
    note:'Vivi’s grin and fin-shaped hair carry across her racing leathers and Reef Ripper’s teal tailcoat.',
    outfits:[['vivi','Sawtooth'],['reef','Reef Ripper']]},
  {id:'silas',name:'Silas Wake',
    note:'Look for the fitted mourning veil, Silas’s teeth mid-shout, and the coffin frame on Black Requiem.',
    outfits:[['pallbearer','Pallbearer'],['pallbearer-alt','Black Requiem']]},
  {id:'hank',name:'Hank Hitch',
    note:'Hank’s tow chain crosses blue workwear. Chain Marshal wears a weathered duster with a lamp and winch.',
    outfits:[['gallows','Gallows'],['gallows-alt','Chain Marshal']]},
  {id:'muck',name:'Muck Mulligan',
    note:'Guttermaw wears goggles and brush shoulders. Sludge Baron wears a crown, draped cape and torn waders.',
    outfits:[['guttermaw','Guttermaw'],['guttermaw-alt','Sludge Baron']]},
  {id:'gino',name:'Gino Gristle',
    note:'The same boar face sits under Grease Trap’s cloth toque and Inferno Chef’s visor and furnace fittings.',
    outfits:[['greasetrap','Grease Trap'],['greasetrap-alt','Inferno Chef']]},
  {id:'bubba',name:'Bubba Crypt',
    note:'Tombhaul wears battered tire armor and a wrestling bib. Bone Crusher has rib plates and bone greaves.',
    outfits:[['tombhaul','Tombhaul'],['tombhaul-alt','Bone Crusher']]},
  {id:'nell',name:'Nell Switch',
    note:'Skidrift wears a checked racing jacket and goggles. Redline Phantom adds a smoked visor and shoulder wing.',
    outfits:[['skidrift','Skidrift'],['skidrift-alt','Redline Phantom']]},
  {id:'kite',name:'Major Kite',
    note:'Skyreaver wears a flight jacket and scarf. Storm Kestrel pairs the same feathered face with a storm coat.',
    outfits:[['skyreaver','Skyreaver'],['skyreaver-alt','Storm Kestrel']]},
  {id:'leon',name:'Leon Lacquer',
    note:'Blacktop wears copper pinstripes and paint-stained turn-ups. Midnight Ronin has a sash and copper plates.',
    outfits:[['blacktop','Blacktop'],['blacktop-alt','Midnight Ronin']]},
  {id:'jet',name:'Jet Hollow',
    note:'Machwraith wears a checked flight suit and trailing scarf. Neon Revenant adds long violet coat tails.',
    outfits:[['machwraith','Machwraith'],['machwraith-alt','Neon Revenant']]},
  {id:'ida',name:'Ida Barrage',
    note:'Warbringer wears an olive quilted mantle. Siege Commander pairs a peaked cap with a tank-track shoulder.',
    outfits:[['warbringer','Warbringer'],['warbringer-alt','Siege Commander']]},
  {id:'gus',name:'Gus Grade',
    note:'Earthmover wears worn work gear. The Excavator adds a bucket-plate helmet over the same stone face.',
    outfits:[['earthmover','Earthmover'],['earthmover-alt','The Excavator']]},
  {id:'della',name:'Della Delay',
    note:'Railreaper wears a red conductor’s coat. Iron Express adds a monocle, peaked cap and punched brass tails.',
    outfits:[['railreaper','Railreaper'],['railreaper-alt','Iron Express']]},
];

function renderDriverReviews(reviews,{comparison,frame,path}){
  const template=document.getElementById('driver-review');
  const index=document.getElementById('driver-index');
  const studio=[['angle','Portrait'],['shout','Shout'],['stance','Costume']];
  for(const {id,name,note,outfits} of reviews){
    const section=template.content.firstElementChild.cloneNode(true);
    section.id=id;
    section.querySelector('h2').textContent=name;
    section.querySelector('p').textContent=note;
    template.before(section);
    const link=document.createElement('a');
    link.href='#'+id;
    link.textContent=name;
    index.append(link);
    const labels={};
    for(const [key,title] of outfits){
      labels[key+'-arena']=title+' face';
      labels[key+'-outfit']=title+' costume';
    }
    comparison(id,labels);
    for(const [shot,label] of studio){
      for(const [key,title] of outfits)frame(id,`${path}${key}-${shot}.jpg`,`${title} · ${label}`,'');
    }
  }
}

function renderGearReviews(comparison){
  const signatureSets=[
    ['hellblock','Hellblock','Ash Marauder',
      ['Bell Ringer','Cutman','Ringside Special','Piston Mitt','Title Belt','Corner Iron']],
    ['sawtooth','Sawtooth','Reef Ripper',
      ['Chum Gun','Reef Spray','Jawbreaker','Saw Spur','Fin Knife','Chain Flail']],
    ['pallbearer','Pallbearer','Black Requiem',
      ['Last Word','Wake Call','Six Feet','Casket Key','Grave Spade','Lily Scythe']],
    ['gallows','Gallows','Chain Marshal',
      ['Repo Ratchet','Yard Dog','Late Fee','Tow Hook','Yoke Bar','Axle Wrench']],
    ['tombhaul','Tombhaul','Bone Crusher',
      ['Grave Pop','Mud Shower','Big Air','Tire Maul','Crypt Club','Crowd Pleaser']],
    ['skidrift','Skidrift','Redline Phantom',
      ['Hairpin','Apex Burst','Tail Slide','Split Baton','Curb Blade','Spin Staff']],
    ['skyreaver','Skyreaver','Storm Kestrel',
      ['Gust','Flak Choir','Dive Bell','Talon','Wing Spar','Air Brake']],
    ['blacktop','Blacktop','Midnight Ronin',
      ['Pinstripe','Tar Storm','Wet Paint','Kerb Cutter','Striper Sword','Road Roller']],
    ['machwraith','Machwraith','Neon Revenant',
      ['Contrail','Echo Swarm','Afterburn','Ghost Foil','Mach Rod','Turbine Claw']],
    ['warbringer','Warbringer','Siege Commander',
      ['Roll Call','Ration Tin','Armistice','Medal Knuckles','Parade Saber','Track Hammer']],
    ['earthmover','Earthmover','The Excavator',
      ['Surveyor','Gravel Pit','Bedrock','Bucket Fist','Breaker Bar','Pile Driver']],
    ['railreaper','Railreaper','Iron Express',
      ['Punch Clock','Platform Six','Last Stop','Signal Wand','Rail Pike','Coupler']],
    ['guttermaw','Guttermaw','Sludge Baron',
      ['Drain Snake','Silt Spitter','Overflow','Bristle Club','Grate Rake','Gum Scraper']],
    ['greasetrap','Grease Trap','Inferno Chef',
      ['Order Up','Gravy Boat','Deep Fryer','Meat Press','Flat Top','Bone Cleaver']],
  ];
  const gallery=document.getElementById('gear'),index=document.getElementById('gear-index');
  const template=document.getElementById('driver-review');
  for(const [key,stock,alt,moves] of signatureSets)for(const [suffix,title] of [['',stock],['-alt',alt]]){
    const model=key+suffix,section=template.content.firstElementChild.cloneNode(true);
    section.id='gear-'+model;
    section.classList.replace('driver-review','gear-review');
    section.querySelector('h2').textContent=title;
    section.querySelector('p').remove();
    gallery.append(section);
    const link=document.createElement('a');
    link.href='#'+section.id;
    link.textContent=title;
    index.append(link);
    const labels=Object.fromEntries(moves.map((name,i)=>['armory-'+model+'-0'+(i+1),name]));
    comparison(section.id,labels);
    section.querySelector('.grid').remove();
  }
}

const toolRepairs={
  'armory-whistlestop-05':'Boat Pole',
  'armory-dock-brawler-05':'Boat Oar',
  'armory-whistlestop-ii-05':'Deck Mop',
  'armory-blue-note-05':'Slide Trombone',
  'armory-scent-trail-05':'Leg Bone',
  'armory-ranger-05':'Marrow Bone',
  'armory-honey-run-05':'Fishing Rod',
  'armory-bramble-05':'Shepherd Crook',
  'armory-baker-street-05':'Singlestick',
};

const toolNotes={
  'armory-whistlestop-05':'A tapered wooden pole with a wrapped grip and a brass tip.',
  'armory-dock-brawler-05':'Five lapped boards fan out into the oar blade.',
  'armory-whistlestop-ii-05':'Frayed cloth strands gather into a bound mop head.',
  'armory-blue-note-05':'Braced slide tubes, a tuning loop and a flared brass bell.',
  'armory-scent-trail-05':'Uneven joint ends and worn patches along the shaft.',
  'armory-ranger-05':'Cut ends expose dark marrow inside the thicker bone.',
  'armory-honey-run-05':'A mounted reel feeds line through five guides along the tapered rod.',
  'armory-bramble-05':'A curved timber hook with metal ferrules and a rope grip.',
  'armory-baker-street-05':'A woven basket guard encloses the grip.',
};
