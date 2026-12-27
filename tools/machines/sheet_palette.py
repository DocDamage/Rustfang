# Paint, metal binding and highlight chosen from each half of the turnaround.
SWATCHES={
'hellblock':('f36b16 e7a638 ffeece','3d4049 dd5723 f5e7cf'),
'sawtooth':('ffca14 e7e7ce 656676','22756c d3c3a0 fbf5dc'),
'pallbearer':('e7ddc8 98865c fff5dc','452f55 bfae99 fcebd4'),
'gallows':('2370d8 c2d0d7 f39a30','4c575f e6ac4c fdd880'),
'guttermaw':('a3ce21 75851c f7ee66','716337 e3b453 ffdd87'),
'greasetrap':('f83a8a efe0cd fff6de','902821 d18932 ffcd56'),
'tombhaul':('7b37bc e5d5be fbf8e2','63252c d2b992 fff2d0'),
'skidrift':('dc2733 eedbcd ff945d','272539 f34761 ffc5bb'),
'skyreaver':('58affb d6edff f2fcff','405478 f4b751 fff2bf'),
'blacktop':('a65a33 d7b083 f5dfac','30323c be743c eed9b7'),
'machwraith':('0ac6ab b3fff8 efffff','642e88 38ecd7 c485ff'),
'warbringer':('52633c 9c995a e5dcad','822720 e0a344 ffd57a'),
'earthmover':('e5a331 4f483d fff5bd','fbbd22 282a2e fce9a6'),
'railreaper':('ad4243 f1cf9a fff3d7','364962 dca652 fde8b0'),
'frostbite':('4bacb6 b5e5ed f1ffff','dcecfa 7aafd8 ffffff'),
'backdraft':('ef593b f5d574 fff4dc','80212a edb752 ffdfa0'),
'skyhook':('d67d27 9dc4eb fbd376','ae7123 d6c9a6 fde085'),
'undertow':('1e867e b6c7ad e3f6f1','1d354e 36b9ac f4d698'),
'lowblow':('f35c98 cdd3de fff2ed','782d52 e0b780 fceac2'),
'graveworm':('9c5934 d4a166 f8d79b','20585b c89755 f1cf8d'),
'iron-tithe':('292831 c7963f fddc78','582937 dea640 fff0a7'),
'prismwrit':('b28cdf e6d5ff ffffff','474472 70ebf5 a293f4'),
'till':('a43427 eab046 f9e9b6','15483e e0ac41 fff0aa')}
def pigments(key,alt):
    colors=SWATCHES[key][int(alt)].split()+['211e29','8a8790']
    return {'folio'+k:{'hex':int(v,16),'shine':.38 if k=='Paint' else .62,'wear':.54,'skin':'scuffs'}
            for k,v in zip(['Paint','Edge','Bright','Dark','Steel'],colors)}
