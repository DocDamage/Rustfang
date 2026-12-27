// Small hand-selected changes on the native transforming bones. Wheels, pivots and hitboxes stay stock.
import { nightly } from '../config/nightmares.js';
import { box, plate, rod, row } from '../parts/pieces.js';
const b=(size,at)=>box('bossEdge',size,at,{cut:.014});
const fin=(size,at)=>plate('bossEdge',[[0,0],[size*.8,0],[size*.4,size],[-size*.3,size*.5]],
  [.035,.008,'z'],at);
const bolts=(span,at)=>row(3,[span,0,0],rod('bossEdge',[.055,.055,.07,'z',6],at));
const ribs=(span,at)=>row(3,[span,0,0],b([.10,.075,.25],at));

export const CAST_VARIANT_PARTS={
  ...nightly(()=>({
    grille:[1.08],bonnet:[1.05],trunk:[1.06],crown:[1.1],load:[1.08],doorL:[1.04],doorR:[1.04],
    wingL:[1.08,...bolts(.16,[.1,.16,0])],wingR:[1.08,...bolts(.16,[.1,.16,0])],bumperL:[1.1],bumperR:[1.1],
  })),
  hellblock:{
    hoodL:[1.045],hoodR:[1.045],spoiler:[1.09,b([1.65,.065,.13],[0,.085,0])],
    helmet:[1.045,fin(.18,[0,.27,.04])],frontBumperL:[1.075],frontBumperR:[1.075],blower:[1.08],
  },
  sawtooth:{
    dorsalFin:[1.17],tailFin:[1.13],tankL:[1.04],tankR:[1.04],
    lidTop:[1.10],forkBladeL:[1.1],forkBladeR:[1.1],sidecarScales:[1.07],sawBar:[1.05],
  },
  pallbearer:{
    grilleShell:[1.045],roofOuterL:[1.035],roofOuterR:[1.035],mourningRailL:[1.10],mourningRailR:[1.10],
    moonSeal:[1.12,rod('bossEdge',[.145,.145,.045,'z',12],[0,.014,.09])],moonBlade:[1.07],
  },
  gallows:{
    bonnetL:[1.04],bonnetR:[1.04],lampGantry:[1.09,b([.46,.08,.14],[.30,.53,0])],
    helmet:[1.045],towYoke:[1.10],pushBumperL:[1.07],pushBumperR:[1.07],
  },
  guttermaw:{
    brow:[1.055],hopperL:[1.045],hopperR:[1.045],sludgeFinL:[1.14],sludgeFinR:[1.14],
    cheekFilterL:[1.08],cheekFilterR:[1.08],hopperScraperL:[1.08],hopperScraperR:[1.08],
  },
  greasetrap:{
    crown:[1.045,...ribs(.33,[0,.24,-.03])],heatShieldL:[1.09,...bolts(.23,[0,.25,.15])],
    heatShieldR:[1.09,...bolts(.23,[0,.25,.15])],stoveGrille:[1.07],cleaverSign:[1.10],kilnApron:[1.06],
  },
  skidrift:{
    beak:[1.045],finL:[1.15],finR:[1.15],helmet:[1.04,fin(.15,[0,.26,-.02])],
    barBladeL:[1.09],barBladeR:[1.09],podL:[1.05],podR:[1.05],
  },
  skyreaver:{
    crest:[1.15],wingL:[1.075],wingR:[1.075],canardL:[1.09],canardR:[1.09],
    nose:[1.035],bladeL:[1.08],bladeR:[1.08],
  },
  blacktop:{
    bonnetL:[1.04],bonnetR:[1.04],shutterL:[1.10],shutterR:[1.10],
    helmet:[1.045],pleatsL:[1.09],pleatsR:[1.09],spikes:[1.10],
  },
  machwraith:{
    crestL:[1.15],crestR:[1.15],beakL:[1.04],beakR:[1.04],podFinL:[1.14],podFinR:[1.14],
    halo:[1.06],sodeL:[1.08],sodeR:[1.08],
  },
  railreaper:{
    nose:[1.045],finsL:[1.13],finsR:[1.13],helmet:[1.045,fin(.19,[0,.48,.03])],
    pilotL:[1.09],pilotR:[1.09],redSignal:[1.08],roofL:[1.035],roofR:[1.035],
  },
  frostbite:{
    rimeCrown:[1.14],snowWingL:[1.075,...bolts(.29,[.65,-.12,.07])],
    snowWingR:[1.075,...bolts(.29,[.65,-.12,.07])],kabuto:[1.05],glacierSpine:[1.09],glacierLip:[1.08],
  },
  backdraft:{
    maedate:[1.14],sodeL:[1.08,...bolts(.25,[0,.27,.06])],sodeR:[1.08,...bolts(.25,[0,.27,.06])],
    toolChestL:[1.045],toolChestR:[1.045],lightBarL:[1.09],lightBarR:[1.09],bumperL:[1.06],bumperR:[1.06],
  },
  skyhook:{
    maedate:[1.13],counterweightL:[1.08],counterweightR:[1.08],
    sodeL:[1.08,...bolts(.22,[0,.26,.06])],sodeR:[1.08,...bolts(.22,[0,.26,.06])],
    crescent:[1.09],crossbeamL:[1.06],crossbeamR:[1.06],
  },
  undertow:{
    vaneL:[1.09],vaneR:[1.09],breaker:[1.13],kabuto:[1.045],
    bowInlayL:[1.09],bowInlayR:[1.09],rudderSaberL:[1.08],rudderSaberR:[1.08],
  },
  lowblow:{
    crown:[1.14],hood0L:[1.06],hood0R:[1.06],helmet:[1.04],
    wingL:[1.09],wingR:[1.09],diamond:[1.12],bumperL:[1.07],bumperR:[1.07],
  },
  till:{
    topper:[1.10],epauletL:[1.09,...bolts(.15,[0,.17,.07])],epauletR:[1.09,...bolts(.15,[0,.17,.07])],
    friezeL:[1.045],friezeR:[1.045],awning:[1.06],waistcoat:[1.04],whiskers:[1.09],
  },
  punchline:{
    tent:[1.06],ruff:[1.1],nose:[1.05],doorL:[1.04],doorR:[1.04],bumperL:[1.06],bumperR:[1.06],
    wingL:[1.06,...bolts(.2,[.1,.16,0])],wingR:[1.06,...bolts(.2,[.1,.16,0])],
  },
  highwire:{
    maskHelm:[1.06],ring:[1.07],truss:[1.05],hornL:[1.1],hornR:[1.1],coatL:[1.08],coatR:[1.08],
    quarterL:[1.06],quarterR:[1.06],
  },
};
