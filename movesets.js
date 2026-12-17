// Attack poses, command moves, combos, hit logic (the specials are in specials.js)
const MS={brawler:'jab cross kick uppercut smash headbutt',boxer:'jab cross bodyblow uppercut smash backfist',karate:'jab cross kick flip smash roundhouse',muay:'jab cross kick knee smash roundhouse',capoeira:'backfist sweep kick flip axe roundhouse',drunken:'jab bodyblow sweep uppercut headbutt backfist',cocky:'slash jab kick uppercut smash backfist',taekwondo:'jab sidekick roundhouse flip axe sweep',kungfu:'jab palm sidekick uppercut smash sweep',arnis:'slash abaniko kick uppercut smash sweep',wrestler:'jab clothesline bodyblow uppercut elbowdrop headbutt',sumo:'palm headbutt bodyblow uppercut stomp clothesline',ninja:'chop slash sweep flip hammer hurricane',kickbox:'jab cross kick uppercut axe hurricane',wingchun:'jab cross sidekick risingk chop dpalm',lucha:'chop clothesline dropkick risingk elbowdrop tackle'};
for(const k in ST)ST[k].m=MS[k].split(' ');
const CROUCH={by:40,tr:18,ts:.9,hx:8,h1x:34,h1y:-82,h1r:-70,h2x:48,h2y:-62,h2r:-70,f1x:-46,f2x:38};
const MOVE={
 walk:(f,d)=>{const p=f.c*10*d,a=ST[f.style].idle(0),c=Math.sin(p),u=Math.cos(p);return{...a,by:(a.by||0)+2-Math.abs(c)*8,tr:6+d*4,h1x:a.h1x+c*10,h2x:a.h2x-c*10,f1x:-14+c*28,f1y:-Math.max(0,u)*18,f1r:-Math.max(0,u)*20,f2x:16-c*28,f2y:-Math.max(0,-u)*18,f2r:-Math.max(0,-u)*20}},
 run:f=>{const p=f.c*17,c=Math.sin(p),u=Math.cos(p);return{by:4-Math.abs(c)*16,tr:30,ts:1+Math.abs(c)*.08,hx:10,h1x:6-c*56,h1y:-98+c*26,h1r:c*40,h2x:24+c*56,h2y:-98-c*26,h2r:-c*40,f1x:c*52,f1y:-Math.max(0,u)*44,f1r:-c*35,f2x:-c*52,f2y:-Math.max(0,-u)*44,f2r:c*35}},
 squat:()=>({by:34,ts:.74,tr:16,h1x:-40,h1y:-70,h2x:20,h2y:-76,f1x:-42,f2x:40}),
 jump:f=>f.vy>150?{by:-18,ts:1.2,tr:-4,h1x:-26,h1y:-170,h2x:40,h2y:-176,h2r:-70,f1x:-16,f1y:-8,f1r:30,f2x:18,f2y:-30}:f.vy>-250?{by:2,ts:.9,tr:14,h1x:-44,h1y:-130,h2x:58,h2y:-134,f1x:-26,f1y:-58,f1r:-20,f2x:34,f2y:-50}:{by:-6,ts:1.08,tr:2,h1x:-50,h1y:-166,h2x:56,h2y:-158,f1x:-30,f1y:-8,f2x:30,f2y:-22},
 ko:()=>({by:34,tr:-78,hx:-20,hr:-30,h1x:-60,h1y:-14,h2x:-30,h2y:-8,f1x:40,f2x:62})};
const J=[[70,{bx:-6,tr:-4,hx:-4,h1x:20,h1y:-125,h2x:24,h2y:-112,h2r:-20,f1x:-36,f2x:30}],[45,{bx:14,tr:12,ts:.94,hx:12,h1x:18,h1y:-122,h2x:122,h2y:-118,h2r:0,f1x:-34,f2x:42},'h2']],
 Cr=[[85,{bx:-10,tr:-12,hx:-8,h1x:-40,h1y:-108,h2x:44,h2y:-124,f1x:-30,f2x:30}],[50,{bx:22,tr:18,ts:.92,hx:16,h1x:128,h1y:-114,h2x:14,h2y:-132,h2r:-20,f1x:-12,f1y:-6,f2x:44},'h1']],
 Kk=[[110,{tr:-6,by:6,h1x:-50,h1y:-92,h2x:22,h2y:-122,f1x:-30,f2x:8,f2y:-52,f2r:-35}],[55,{bx:-10,tr:-20,ts:1.06,hx:-16,h1x:-74,h1y:-128,h1r:-30,h2x:-10,h2y:-104,f1x:-40,f2x:126,f2y:-74,f2r:-8},'f2']],
 Up=[[110,{by:20,tr:14,ts:.82,h1x:14,h1y:-58,h1r:20,h2x:44,h2y:-122,f1x:-38,f2x:32}],[55,{by:-30,tr:-12,ts:1.18,hx:6,hy:-8,h1x:62,h1y:-196,h1r:-85,h2x:30,h2y:-110,f1x:-26,f1y:-24,f2x:30,f2y:-30},'h1']];
const Sm=[[130,{by:-6,tr:-16,ts:1.1,hr:-10,h1x:-12,h1y:-200,h1r:-90,h2x:8,h2y:-206,h2r:-90,f1x:-34,f2x:30}],[60,{by:18,tr:26,ts:.84,hx:14,h1x:92,h1y:-58,h1r:60,h2x:102,h2y:-64,h2r:60,f1x:-40,f2x:46},'h2!']],
 Sl=[[100,{tr:-12,hx:-6,h1x:10,h1y:-120,h2x:-16,h2y:-176,h2r:-130,f1x:-36,f2x:30}],[35,{tr:4,bx:8,h1x:10,h1y:-120,h2x:96,h2y:-150,h2r:-60,f1x:-36,f2x:34}],[40,{tr:20,hx:10,bx:16,h1x:14,h1y:-118,h2x:96,h2y:-46,h2r:50,f1x:-34,f2x:44},'h2']],
 Bf=[[90,{fl:-1,tr:-8,bx:-6,h1x:30,h1y:-118,h2x:30,h2y:-128,f1x:-30,f2x:28}],[55,{fl:1,bx:18,tr:10,hx:10,h1x:128,h1y:-122,h1r:-20,h2x:20,h2y:-130,f1x:-20,f2x:40},'h1']],
 Bb=[[90,{by:16,tr:20,hx:6,h1x:-34,h1y:-84,h2x:40,h2y:-128,f1x:-40,f2x:34}],[45,{by:18,bx:16,tr:28,ts:.9,hx:14,h1x:100,h1y:-66,h1r:10,h2x:36,h2y:-130,f1x:-34,f2x:44},'h1']],
 Rh=[[100,{tr:-8,by:4,h1x:-30,h1y:-110,h2x:40,h2y:-126,f1x:-40,f1y:-30,f2x:24}],[45,{tr:-26,hx:-10,h1x:-60,h1y:-120,h2x:-20,h2y:-110,f1x:40,f1y:-120,f1r:-70,f2x:20}],[45,{tr:-34,hx:-18,bx:-6,ts:1.05,h1x:-74,h1y:-104,h2x:-30,h2y:-96,f1x:108,f1y:-112,f1r:-20,f2x:16},'f1']];
const Kn=[[80,{by:10,tr:10,h1x:60,h1y:-150,h2x:70,h2y:-150,f1x:-30,f2x:20}],[45,{bx:24,by:-14,tr:-16,h1x:40,h1y:-100,h2x:56,h2y:-96,f1x:-24,f2x:86,f2y:-82,f2r:50},'f2']],
 Sw=[[100,{by:36,tr:20,h1x:-30,h1y:-20,h2x:40,h2y:-110,f1x:-40,f2x:10}],[55,{by:46,tr:-14,bx:6,h1x:-56,h1y:-12,h2x:20,h2y:-100,f1x:-36,f2x:124,f2y:-2},'f2']],
 Hb=[[120,{tr:-30,hx:-18,hr:-30,h1x:-50,h1y:-120,h2x:-20,h2y:-120,...base}],[60,{bx:34,by:10,tr:44,hx:44,hr:35,h1x:-50,h1y:-80,h2x:-30,h2y:-80,...base},'h!']],
 Jp=[[60,{tr:-8,h1x:-30,h1y:-150,h2x:20,h2y:-170,f1y:-40,f2y:-30}],[50,{tr:24,h1x:96,h1y:-60,h1r:40,h2x:0,h2y:-130,f1x:-30,f1y:-40,f2y:-20},'h1']],
 Dv=[[60,{tr:-6,f1y:-50,f2y:-60,h1x:-40,h1y:-140,h2x:40,h2y:-150}],[50,{tr:-26,h1x:-60,h1y:-130,h2x:0,h2y:-150,f1x:-40,f1y:-60,f2x:104,f2y:-14,f2r:30},'f2']];
const Pm=[[90,{tr:-10,h1x:-10,h1y:-110,h2x:10,h2y:-104,...base}],[50,{bx:26,tr:14,h1x:100,h1y:-106,h1r:-90,h2x:112,h2y:-128,h2r:-90,...base},'h2']],
 Ax=[[110,{tr:-22,f1x:-30,f2x:74,f2y:-165,f2r:-80,h1x:-50,h1y:-110,h2x:30,h2y:-120}],[70,{tr:18,bx:18,f1x:-30,f2x:104,f2y:-6,f2r:20,h1x:-40,h1y:-100,h2x:40,h2y:-110},'f2']],
 Fl=[[90,{by:30,ts:.8,tr:20,...base}],[75,{by:-44,tr:-42,f1x:10,f1y:-60,f2x:80,f2y:-170,f2r:-90,h1x:-60,h1y:-80,h2x:-20,h2y:-90},'f2']],
 Sk=[[90,{tr:-14,f1x:-30,f2x:22,f2y:-66,h1x:10,h1y:-120,h2x:40,h2y:-124}],[50,{tr:-30,bx:8,hx:-14,f1x:-34,f2x:132,f2y:-86,f2r:-20,h1x:-50,h1y:-120,h2x:10,h2y:-110},'f2']],
 Cl=[[110,{fl:-1,tr:-8,h1x:20,h1y:-110,h2x:-40,h2y:-130,...base}],[75,{fl:1,bx:44,tr:16,h1x:-60,h1y:-120,h2x:114,h2y:-136,...base},'h2']],
 Ed=[[150,{by:-44,tr:-12,h1x:20,h1y:-170,h2x:10,h2y:-214,f1y:-30,f2y:-34}],[70,{by:34,tr:52,hx:20,h1x:30,h1y:-40,h2x:90,h2y:-36,...base},'h2']],
 Sp=[[140,{tr:-12,f1x:-30,f2x:44,f2y:-112,h1x:-50,h1y:-140,h2x:50,h2y:-150}],[60,{by:24,ts:.84,tr:10,f1x:-40,f2x:84,f2y:0,h1x:-60,h1y:-90,h2x:60,h2y:-100},'f2']],
 Ab=[[80,{h2x:20,h2y:-175,h2r:-150,h1x:10,h1y:-120,...base}],[40,{bx:14,tr:12,h2x:108,h2y:-116,h2r:20,h1x:10,h1y:-120,...base},'h2'],[60,{h2x:30,h2y:-160,h2r:-110,...base}],[40,{bx:22,tr:14,h2x:108,h2y:-100,h2r:45,...base},'h2']];
const El=[[75,{fl:-1,tr:-6,h1x:-20,h1y:-110,h2x:10,h2y:-130,...base}],[45,{fl:1,bx:30,tr:20,hx:12,h1x:-30,h1y:-110,h2x:74,h2y:-128,h2r:-90,f1x:-30,f2x:48},'h2']],
 Hm=[[140,{by:-14,tr:-20,ts:1.12,h1x:-30,h1y:-190,h2x:-6,h2y:-214,h2r:-120,...base}],[65,{by:22,bx:14,tr:34,ts:.86,hx:16,h1x:80,h1y:-70,h2x:108,h2y:-62,h2r:80,...base},'h2']],
 Dp=[[130,{by:14,tr:-10,h1x:-50,h1y:-104,h2x:-34,h2y:-96,...base}],[50,{bx:30,by:10,tr:16,h1x:104,h1y:-96,h1r:-90,h2x:116,h2y:-124,h2r:-90,f1x:-48,f2x:50},'h2']],
 Tk=[[130,{by:26,tr:24,h1x:-40,h1y:-80,h2x:10,h2y:-90,...base}],[80,{bx:56,by:16,tr:46,hx:20,h1x:84,h1y:-96,h2x:70,h2y:-72,f1x:-44,f2x:30},'h1']],
 Dk=[[110,{by:20,ts:.84,tr:12,...base}],[80,{by:-30,bx:24,tr:-60,h1x:-60,h1y:-60,h2x:-40,h2y:-40,f1x:96,f1y:-70,f1r:-30,f2x:118,f2y:-84,f2r:-20},'f2']],
 Hu=[[80,{fl:-1,by:8,h1x:-40,h1y:-120,h2x:30,h2y:-130,f1x:-20,f2x:20,f2y:-50}],[55,{fl:1,by:-16,tr:-18,h1x:-70,h1y:-120,h2x:-10,h2y:-110,f1x:-14,f1y:-20,f2x:122,f2y:-90,f2r:-10},'f2'],[60,{fl:-1,by:-18,tr:-14,f2x:70,f2y:-80,f1y:-24}],[55,{fl:1,by:-14,tr:-20,h1x:-70,h1y:-110,h2x:-10,h2y:-100,f1y:-20,f2x:126,f2y:-96,f2r:-10},'f2']],
 Rk=[[90,{by:24,ts:.84,tr:12,...base}],[55,{by:-34,tr:-10,ts:1.12,h1x:-40,h1y:-90,h2x:30,h2y:-130,f1x:-20,f1y:-20,f2x:66,f2y:-124,f2r:40},'f2']],
 Ch=[[90,{tr:-14,h2x:-10,h2y:-180,h2r:-100,h1x:20,h1y:-116,...base}],[45,{bx:16,tr:16,h2x:106,h2y:-112,h2r:30,h1x:10,h1y:-120,...base},'h2']],
 Th=[[100,{by:8,tr:14,h1x:70,h1y:-110,h2x:86,h2y:-104,...base}],[50,{bx:20,tr:12,h1x:92,h1y:-116,h2x:104,h2y:-108,...base},'h2'],[150,{by:-12,tr:-22,h1x:20,h1y:-190,h2x:36,h2y:-200,f1x:-34,f2x:30}],[90,{by:26,tr:36,h1x:90,h1y:-50,h2x:106,h2y:-44,...base}]];
// ---------- attack animations: every move has its own wind-up, strike and follow-through ----------
// each key is [time ms, pose, limb that hits, easing]. rz spins the whole body (+ is forward), ly lifts it off the floor
const g0={f1x:-36,f2x:30},guard={h1x:26,h1y:-132,h2x:46,h2y:-128};
const ANIM={
 // short and straight: the body barely moves
 jab:[[70,{...guard,...g0,bx:-4,h2x:20,h2y:-132},0,'io'],[45,{...g0,bx:12,tr:7,h1x:20,h1y:-136,h2x:126,h2y:-134,h2r:0,f2x:44},'h2'],[50,{...guard,...g0,bx:4,h2x:60}]],
 // long rear hand: hips turn and the back heel lifts
 cross:[[85,{fl:.72,bx:-18,tr:-16,hx:-10,h1x:-54,h1y:-118,h2x:52,h2y:-132,f1x:-34,f2x:30},0,'io'],[50,{bx:34,by:8,tr:30,ts:.92,hx:22,hr:8,h1x:142,h1y:-120,h2x:-8,h2y:-112,f1x:-30,f1y:-16,f1r:40,f2x:58},'h1'],[70,{bx:28,tr:38,hx:24,h1x:104,h1y:-86,h2x:-14,h2y:-112,f1x:-18,f1y:-10,f2x:56}]],
 // drop under and dig into the ribs
 bodyblow:[[90,{by:42,ts:.78,tr:30,hx:14,hr:10,h1x:-48,h1y:-44,h2x:40,h2y:-118,f1x:-48,f2x:42},0,'io'],[45,{by:34,bx:30,tr:36,ts:.9,hx:24,h1x:104,h1y:-64,h1r:-20,h2x:14,h2y:-124,f1x:-40,f2x:52},'h1'],[80,{by:14,bx:24,tr:8,h1x:66,h1y:-134,h1r:-70,h2x:18,h2y:-118,f1x:-30,f2x:46}]],
 // coil to the floor, explode straight up and leave the ground
 uppercut:[[110,{by:46,ts:.72,tr:26,hx:8,h1x:-22,h1y:-26,h1r:30,h2x:42,h2y:-108,f1x:-46,f2x:36},0,'io'],[55,{by:-20,ly:26,tr:-14,ts:1.24,hx:2,hy:-10,hr:-24,bx:16,h1x:62,h1y:-214,h1r:-90,h2x:6,h2y:-86,f1x:-20,f1y:-20,f2x:28,f2y:-46},'h1'],[150,{by:-18,ly:62,tr:-22,ts:1.1,rz:-16,hr:-20,h1x:26,h1y:-224,h1r:-100,h2x:-30,h2y:-90,f1x:-30,f1y:-14,f2x:24,f2y:-50},0,'io']],
 // full turn with the arm swinging like a whip
 backfist:[[70,{fl:-1,tr:6,by:8,h1x:44,h1y:-122,h2x:18,h2y:-118,...g0},0,'io'],[40,{fl:.05,tr:0,ly:10,h1x:-96,h1y:-134,h2x:12,h2y:-110,...g0},0,'lin'],[45,{fl:1,bx:22,tr:10,hx:10,h1x:136,h1y:-132,h1r:-20,h2x:-34,h2y:-104,f1x:-22,f2x:46},'h1','lin'],[80,{fl:1,bx:18,tr:16,h1x:54,h1y:-168,h1r:-80,h2x:-30,h2y:-100,f1x:-22,f2x:44}]],
 // diagonal cut from high behind the shoulder down to the far knee
 slash:[[100,{tr:-20,by:-4,hx:-10,h1x:30,h1y:-118,h2x:-48,h2y:-184,h2r:-140,...g0},0,'io'],[35,{tr:2,bx:12,h1x:10,h1y:-116,h2x:70,h2y:-190,h2r:-60,...g0},0,'in'],[40,{tr:34,by:20,bx:20,hx:16,h1x:-30,h1y:-96,h2x:104,h2y:-52,h2r:60,f1x:-40,f2x:54},'h2','lin'],[90,{tr:40,by:28,bx:18,hx:14,h1x:-44,h1y:-110,h2x:30,h2y:-18,h2r:120,f1x:-40,f2x:52}]],
 // two fists overhead with a hop, then the whole weight comes down
 smash:[[130,{by:-12,ly:46,tr:-28,ts:1.14,hr:-18,h1x:-20,h1y:-206,h1r:-100,h2x:-4,h2y:-214,h2r:-100,f1x:-30,f1y:-28,f2x:24,f2y:-44},0,'io'],[60,{by:40,tr:44,ts:.76,hx:26,hr:18,bx:14,h1x:90,h1y:-52,h1r:70,h2x:102,h2y:-58,h2r:70,f1x:-52,f2x:54},'h2!','in'],[90,{by:44,tr:48,ts:.78,hx:26,h1x:84,h1y:-20,h2x:96,h2y:-24,f1x:-52,f2x:54}]],
 // one arm swings a full windmill
 hammer:[[80,{tr:8,h2x:-58,h2y:-44,h2r:140,h1x:34,h1y:-118,...g0},0,'io'],[80,{by:-12,tr:-24,ts:1.14,fl:.8,h2x:-22,h2y:-220,h2r:-120,h1x:54,h1y:-132,...g0},0,'lin'],[45,{by:30,bx:22,tr:38,ts:.84,hx:22,h2x:112,h2y:-70,h2r:80,h1x:-46,h1y:-100,f1x:-40,f2x:52},'h2','in'],[90,{by:34,bx:20,tr:46,hx:22,h2x:66,h2y:-12,h1x:-52,h1y:-110,f1x:-40,f2x:52}]],
 // knife hand from the ear into the neck
 chop:[[90,{fl:.8,tr:-16,hx:-8,h2x:-22,h2y:-168,h2r:-90,h1x:58,h1y:-124,h1r:-40,f1x:-44,f2x:40},0,'io'],[45,{by:18,bx:18,tr:14,hx:12,h2x:112,h2y:-132,h2r:20,h1x:-20,h1y:-84,f1x:-52,f2x:52},'h2'],[90,{by:20,bx:16,tr:20,h2x:60,h2y:-72,h2r:50,h1x:-24,h1y:-84,f1x:-52,f2x:52}]],
 // grounded stance, one open hand pushes out from the hip
 palm:[[90,{by:28,bx:-14,tr:-6,h2x:-30,h2y:-78,h2r:-90,h1x:52,h1y:-116,h1r:-60,f1x:-54,f2x:48},0,'io'],[50,{by:30,bx:32,tr:12,hx:10,h2x:122,h2y:-108,h2r:-90,h1x:-40,h1y:-76,f1x:-62,f2x:60},'h2'],[100,{by:30,bx:30,tr:12,h2x:118,h2y:-108,h2r:-90,h1x:-40,h1y:-76,f1x:-62,f2x:60}]],
 dpalm:[[130,{by:24,bx:-22,tr:-18,hx:-10,h1x:-58,h1y:-96,h2x:-40,h2y:-82,h1r:-60,h2r:-60,f1x:-56,f2x:46},0,'io'],[50,{bx:36,by:18,tr:20,hx:16,h1x:110,h1y:-82,h1r:-90,h2x:122,h2y:-138,h2r:-90,f1x:-62,f2x:60},'h2'],[110,{bx:34,by:18,tr:20,h1x:112,h1y:-82,h1r:-90,h2x:124,h2y:-138,h2r:-90,f1x:-62,f2x:60}]],
 // folded arm, shoulder first, sliding in
 elbow:[[75,{by:22,bx:-20,tr:6,h2x:-4,h2y:-118,h1x:-30,h1y:-100,f1x:-30,f2x:24},0,'io'],[45,{by:22,bx:44,tr:34,ts:.94,hx:8,hr:12,h2x:80,h2y:-138,h2r:-150,h1x:-58,h1y:-84,f1x:-70,f1y:-8,f1r:30,f2x:62},'h2'],[90,{by:20,bx:40,tr:28,h2x:66,h2y:-146,h2r:-150,h1x:-50,h1y:-86,f1x:-56,f2x:60}]],
 // turning lariat with both arms straight out
 clothesline:[[90,{fl:-1,tr:-6,h1x:-70,h1y:-134,h2x:66,h2y:-134,...g0},0,'io'],[45,{fl:.05,bx:20,ly:14,h1x:-100,h1y:-138,h2x:96,h2y:-138,...g0},0,'lin'],[50,{fl:1,bx:50,tr:14,ly:8,h1x:-104,h1y:-132,h2x:118,h2y:-140,f1x:-44,f2x:48},'h2','lin'],[110,{fl:1,bx:54,tr:26,h1x:-90,h1y:-108,h2x:78,h2y:-96,f1x:-40,f2x:56}]],
 // head goes first, arms thrown back
 headbutt:[[120,{by:6,tr:-36,hx:-28,hr:-40,bx:-14,h1x:38,h1y:-90,h2x:56,h2y:-96,...g0},0,'io'],[60,{bx:40,by:14,tr:48,ts:1.06,hx:56,hy:8,hr:45,h1x:-70,h1y:-108,h2x:-52,h2y:-124,f1x:-50,f2x:44},'h!','in'],[100,{bx:36,by:20,tr:40,hx:44,hr:20,h1x:-60,h1y:-84,h2x:-44,h2y:-96,f1x:-50,f2x:44}]],
 // jump high, lay the body flat and drive the elbow down
 elbowdrop:[[150,{by:-20,ly:120,tr:-6,rz:10,ts:1.1,h2x:-10,h2y:-214,h2r:-100,h1x:40,h1y:-150,f1x:-30,f1y:-50,f2x:30,f2y:-58},0,'io'],[70,{ly:6,by:24,tr:20,rz:62,hx:12,h2x:74,h2y:-60,h2r:110,h1x:-40,h1y:-150,f1x:-56,f1y:-20,f2x:14,f2y:-30},'h2','in'],[140,{by:36,tr:40,rz:48,h2x:70,h2y:-30,h1x:-30,h1y:-110,...g0}]],
 // knee up to the chest, then crush downward
 stomp:[[140,{by:-10,ly:20,tr:-10,f1x:-18,f2x:34,f2y:-140,f2r:-20,h1x:-66,h1y:-150,h2x:52,h2y:-176},0,'io'],[60,{by:30,ts:.82,tr:18,bx:10,f1x:-46,f2x:88,f2y:0,f2r:0,h1x:-74,h1y:-80,h2x:44,h2y:-74},'f2','in'],[100,{by:34,ts:.86,tr:22,bx:10,f1x:-46,f2x:88,f2y:0,h1x:-70,h1y:-76,h2x:42,h2y:-72}]],
 // two quick fan strikes, high then low
 abaniko:[[80,{h2x:-6,h2y:-188,h2r:-170,h1x:30,h1y:-122,...g0},0,'io'],[40,{bx:16,tr:10,h2x:112,h2y:-146,h2r:30,h1x:8,h1y:-118,...g0},'h2'],[60,{fl:.85,by:14,tr:-4,h2x:-16,h2y:-80,h2r:110,h1x:40,h1y:-140,...g0},0,'io'],[40,{bx:26,by:18,tr:24,h2x:114,h2y:-72,h2r:-30,h1x:0,h1y:-132,f1x:-40,f2x:48},'h2']],
 // chamber the knee, push the sole straight forward
 kick:[[110,{by:2,tr:-4,h1x:-20,h1y:-110,h2x:36,h2y:-130,f1x:-28,f2x:28,f2y:-86,f2r:30},0,'io'],[55,{bx:4,tr:-22,hx:-14,h1x:-56,h1y:-120,h2x:18,h2y:-118,f1x:-36,f2x:134,f2y:-84,f2r:-70},'f2'],[90,{tr:-8,h1x:-20,h1y:-118,h2x:34,h2y:-126,f1x:-30,f2x:40,f2y:-72,f2r:20}]],
 // swing the back leg in a high circle and follow all the way through
 roundhouse:[[100,{fl:.75,tr:4,by:8,h1x:44,h1y:-132,h2x:-20,h2y:-110,f1x:-74,f1y:-44,f1r:50,f2x:14},0,'io'],[45,{fl:.6,tr:-24,ly:8,hx:-8,h1x:-10,h1y:-120,h2x:-54,h2y:-110,f1x:50,f1y:-170,f1r:-60,f2x:10},0,'lin'],[45,{fl:1,tr:-38,hx:-22,bx:-4,ly:10,h1x:-60,h1y:-104,h2x:-64,h2y:-92,f1x:116,f1y:-142,f1r:-10,f2x:4},'f1','lin'],[110,{fl:.8,tr:-6,bx:14,by:14,h1x:-64,h1y:-100,h2x:52,h2y:-112,f1x:70,f1y:-20,f1r:30,f2x:-20}]],
 // turn side-on and piston the heel out, body laid back
 sidekick:[[90,{fl:.55,tr:-10,by:6,h1x:28,h1y:-118,h2x:36,h2y:-126,f1x:-20,f2x:20,f2y:-104,f2r:-30},0,'io'],[50,{tr:-52,bx:6,hx:-30,hr:24,h1x:-66,h1y:-96,h2x:46,h2y:-92,h2r:30,f1x:-30,f1r:30,f2x:148,f2y:-112,f2r:-85},'f2'],[130,{tr:-50,bx:6,hx:-30,hr:22,h1x:-64,h1y:-96,h2x:46,h2y:-94,f1x:-30,f2x:146,f2y:-112,f2r:-85}]],
 // grab the head, pull it down into a jumping knee
 knee:[[80,{by:14,tr:18,hx:10,h1x:84,h1y:-164,h2x:96,h2y:-160,f1x:-40,f2x:14},0,'io'],[45,{bx:30,by:-20,ly:22,tr:-20,hx:-4,h1x:46,h1y:-82,h2x:60,h2y:-78,f1x:-20,f1y:-4,f1r:35,f2x:88,f2y:-104,f2r:80},'f2'],[100,{bx:26,by:-12,ly:16,tr:-14,h1x:40,h1y:-72,h2x:52,h2y:-70,f1x:-20,f2x:70,f2y:-88,f2r:70}]],
 // drop on one hand and scythe the ankles
 sweep:[[100,{fl:-1,by:52,ts:.86,tr:34,h1x:40,h1y:-14,h2x:-30,h2y:-100,f1x:-30,f2x:56},0,'io'],[55,{fl:1,by:56,tr:-30,bx:-4,hx:-12,h1x:-72,h1y:-2,h2x:18,h2y:-116,f1x:-28,f2x:140,f2y:0,f2r:-10},'f2','lin'],[70,{fl:.3,by:56,tr:-24,h1x:-66,h1y:-4,h2x:40,h2y:-100,f1x:-30,f2x:96,f2y:-10},0,'lin'],[70,{fl:-.6,by:46,h1x:30,h1y:-40,h2x:-20,h2y:-100,f1x:-30,f2x:60},0,'lin']],
 // straight leg to the sky, then the heel drops like an axe
 axe:[[110,{tr:-24,ly:14,by:-10,f1x:-26,f2x:48,f2y:-212,f2r:-95,h1x:-62,h1y:-118,h2x:20,h2y:-106},0,'io'],[70,{tr:26,by:20,bx:22,hx:12,f1x:-36,f2x:112,f2y:-4,f2r:25,h1x:-58,h1y:-92,h2x:36,h2y:-92},'f2','in'],[100,{tr:30,by:26,bx:22,f1x:-36,f2x:110,f2y:0,h1x:-50,h1y:-90,h2x:34,h2y:-88}]],
 // real backflip: the kicking foot leads the whole body over
 flip:[[100,{by:40,ts:.78,tr:22,h1x:-40,h1y:-60,h2x:20,h2y:-60,f1x:-34,f2x:28},0,'io'],[70,{by:-10,ly:44,rz:-40,tr:-10,ts:1.1,h1x:-50,h1y:-110,h2x:-20,h2y:-120,f1x:-10,f1y:-20,f2x:50,f2y:-110,f2r:-40},0,'lin'],[55,{by:-14,ly:80,rz:-110,tr:-8,ts:1.1,h1x:-40,h1y:-100,h2x:-10,h2y:-110,f1x:-14,f1y:-60,f1r:30,f2x:98,f2y:-168,f2r:-90},'f2','lin'],[70,{by:-8,ly:92,rz:-210,ts:1.04,h1x:-30,h1y:-80,h2x:10,h2y:-80,f1x:-20,f1y:-60,f2x:40,f2y:-70},0,'lin'],[70,{by:0,ly:58,rz:-310,ts:1,h1x:-30,h1y:-90,h2x:20,h2y:-90,f1x:-30,f1y:-40,f2x:34,f2y:-40},0,'lin'],[110,{by:26,ts:.88,ly:0,rz:-360,tr:14,h1x:-40,h1y:-80,h2x:30,h2y:-80,f1x:-38,f2x:34},0,'io']],
 // spinning in the air, two kicks
 hurricane:[[80,{fl:-1,by:14,h1x:-40,h1y:-120,h2x:30,h2y:-130,f1x:-20,f2x:20,f2y:-40},0,'io'],[55,{fl:1,ly:44,tr:-22,h1x:-70,h1y:-124,h2x:-10,h2y:-112,f1x:-18,f1y:-44,f2x:126,f2y:-104,f2r:-10},'f2','lin'],[60,{fl:-1,ly:58,tr:-16,h1x:-30,h1y:-140,h2x:30,h2y:-140,f1x:-16,f1y:-52,f2x:64,f2y:-70},0,'lin'],[55,{fl:1,ly:46,tr:-24,h1x:-70,h1y:-110,h2x:-10,h2y:-100,f1x:-18,f1y:-40,f2x:132,f2y:-116,f2r:-10},'f2','lin'],[80,{fl:-.4,ly:10,by:12,h1x:-40,h1y:-110,h2x:30,h2y:-120,...g0},0,'lin']],
 // flying knee, body straight as a rocket
 risingk:[[90,{by:42,ts:.76,tr:24,h1x:-40,h1y:-50,h2x:20,h2y:-60,...g0},0,'io'],[55,{by:-36,ly:70,tr:-8,ts:1.2,hy:-8,h1x:-44,h1y:-60,h2x:20,h2y:-206,h2r:-90,f1x:-12,f1y:-2,f1r:40,f2x:70,f2y:-128,f2r:70},'f2'],[130,{by:-24,ly:96,tr:-14,h1x:-40,h1y:-80,h2x:8,h2y:-200,f1x:-20,f1y:-20,f2x:48,f2y:-100},0,'io']],
 // both feet, body flat in the air, lands on the back
 dropkick:[[110,{by:36,ts:.8,tr:22,h1x:-50,h1y:-70,h2x:20,h2y:-80,...g0},0,'io'],[80,{ly:56,rz:-78,bx:20,h1x:-50,h1y:-150,h2x:-20,h2y:-170,f1x:72,f1y:-84,f1r:-30,f2x:92,f2y:-112,f2r:-30},'f2'],[120,{ly:4,by:22,rz:-84,h1x:-40,h1y:-160,h2x:-10,h2y:-170,f1x:56,f1y:-60,f2x:70,f2y:-90},0,'in'],[130,{by:30,rz:-16,tr:14,...guard,...g0}]],
 // low shoulder charge with both arms wrapping
 tackle:[[130,{by:34,bx:-24,tr:30,ts:.88,h1x:-44,h1y:-60,h2x:10,h2y:-70,f1x:-40,f2x:20},0,'io'],[80,{bx:66,by:30,rz:34,tr:40,hx:20,h1x:96,h1y:-104,h2x:92,h2y:-62,f1x:-80,f1y:-10,f1r:40,f2x:10,f2y:-20},'h1','in'],[120,{bx:72,by:38,rz:44,tr:40,h1x:70,h1y:-100,h2x:66,h2y:-56,f1x:-76,f2x:6}]],
 // overhand punch thrown downward in the air
 jpunch:[[60,{tr:-18,h1x:-44,h1y:-184,h1r:-120,h2x:36,h2y:-140,f1x:-24,f1y:-52,f2x:26,f2y:-40},0,'io'],[50,{tr:36,rz:18,hx:14,h1x:108,h1y:-64,h1r:50,h2x:-40,h2y:-140,f1x:-44,f1y:-46,f2x:4,f2y:-24},'h1']],
 // diagonal flying kick
 dive:[[60,{tr:6,f1x:-20,f1y:-62,f2x:22,f2y:-72,h1x:-30,h1y:-150,h2x:40,h2y:-150},0,'io'],[50,{tr:-30,rz:24,h1x:-72,h1y:-140,h2x:-20,h2y:-160,f1x:-44,f1y:-66,f1r:40,f2x:118,f2y:-24,f2r:35},'f2']]};
const SEQ={elbow:El,hammer:Hm,dpalm:Dp,tackle:Tk,dropkick:Dk,hurricane:Hu,risingk:Rk,chop:Ch,throw:Th,palm:Pm,axe:Ax,flip:Fl,sidekick:Sk,clothesline:Cl,elbowdrop:Ed,stomp:Sp,abaniko:Ab,jab:J,cross:Cr,bodyblow:Bb,uppercut:Up,backfist:Bf,slash:Sl,smash:Sm,kick:Kk,roundhouse:Rh,knee:Kn,sweep:Sw,headbutt:Hb,jpunch:Jp,dive:Dv};
const NAME={palm:'Palm strike',axe:'Axe kick',flip:'Flip kick',sidekick:'Side kick',clothesline:'Clothesline',elbowdrop:'Elbow drop',stomp:'Stomp',abaniko:'Abaniko',jab:'Jab',cross:'Cross',bodyblow:'Body blow',uppercut:'Uppercut',backfist:'Backfist',slash:'Slash',smash:'Overhead',kick:'Front kick',roundhouse:'Roundhouse',knee:'Knee',sweep:'Sweep',headbutt:'Headbutt',jpunch:'Air punch',dive:'Dive kick',special:'Special',elbow:'Dash elbow',hammer:'Hammer fist',dpalm:'Double palm',tackle:'Tackle',dropkick:'Drop kick',hurricane:'Hurricane kick',risingk:'Rising knee',chop:'Chop',throw:'Throw'};
const KEY={j:0,k:1,l:2,u:3,o:4,h:5,y:6,p:7},LET='JKLUOHIP'; // Y is the ultimate (letter I in combo strings), I is the dash
const mv=(f,i)=>i==6?'special':i==7?'throw':ST[f.style].m[i];
// command moves per style: toward+J, toward+K, away+J, away+K
const CMD={brawler:'elbow tackle backfist roundhouse',boxer:'elbow bodyblow uppercut backfist',karate:'dpalm sidekick chop hurricane',muay:'elbow knee uppercut risingk',capoeira:'dropkick hurricane flip axe',drunken:'headbutt tackle backfist flip',cocky:'elbow dropkick slash flip',taekwondo:'sidekick dropkick axe hurricane',kungfu:'dpalm hurricane chop flip',arnis:'abaniko dropkick slash risingk',wrestler:'tackle dropkick hammer clothesline',sumo:'tackle dpalm hammer stomp',ninja:'elbow dropkick risingk flip',kickbox:'elbow risingk uppercut roundhouse',wingchun:'dpalm sidekick chop flip',lucha:'tackle hurricane clothesline flip'};
for(const k in CMD)CMD[k]=CMD[k].split(' ');
const cmdMove=(f,i,d)=>i<2&&d?CMD[f.style][(d>0?0:2)+i]:null;
// signature strings: the last button turns into a multi-hit finisher
const SIG={
 brawler:[['Kanto Rush','JJJ','jab cross hammer'],['Bar Fight','JKK','elbow tackle'],['Street Sweeper','LLU','sweep uppercut']],
 boxer:[['One-Two-Three','JJJ','jab cross uppercut'],['Liver Shot','JLL','bodyblow bodyblow backfist'],['Bolo Rush','KKJK','backfist bodyblow backfist uppercut']],
 karate:[['Triple Strike','JJJ','chop dpalm'],['Dojo Wind','LLL','sidekick hurricane'],['Black Belt','JKLK','kick roundhouse axe']],
 muay:[['Eight Limbs','JJJ','elbow knee elbow'],['Clinch Knees','LLL','knee knee risingk'],['Tiger Charge','KKU','elbow risingk']],
 capoeira:[['Samba Spin','JJJ','backfist hurricane'],['Roda','LLL','sweep flip hurricane'],['Carnival','KLKL','kick roundhouse flip']],
 drunken:[['Bottoms Up','JJJ','bodyblow headbutt'],['Tumble Home','LLL','sweep flip'],['Hiccup','KKK','headbutt backfist headbutt']],
 cocky:[['Hair Flip','JJJ','slash backfist slash'],['Spotlight','LLL','kick hurricane'],['Encore','KKU','slash dropkick']],
 taekwondo:[['Triple Kick','KKK','sidekick roundhouse axe'],['Hurricane','LLL','roundhouse hurricane'],['Gold Medal','JJK','kick flip']],
 kungfu:[['Crane Wing','JJJ','chop dpalm'],['Dragon Tail','LLL','sidekick sweep flip'],['Five Animals','JKJK','palm chop palm dpalm']],
 arnis:[['Redonda','JJJ','slash abaniko slash'],['Heaven Six','KKK','abaniko slash abaniko hammer'],['Disarm','JKL','chop sweep']],
 wrestler:[['Powerhouse','JJJ','chop clothesline'],['Suplex Setup','LLL','bodyblow bodyblow tackle'],['Main Event','KKU','clothesline elbowdrop']],
 sumo:[['Slap Storm','JJJ','palm palm palm dpalm'],['Mountain','KKK','headbutt tackle'],['Earthquake','LLO','bodyblow stomp']],
 ninja:[['Shadow Cuts','JJJ','chop slash chop slash'],['Silent Leaf','LLL','sweep risingk flip'],['Kunai Dance','KKJK','slash hurricane dropkick']],
 kickbox:[['Combo Four','JJJ','cross kick roundhouse'],['Low-Mid-High','KKK','sweep kick hurricane'],['Finisher','JKLU','uppercut axe']],
 wingchun:[['Chain Punch','JJJ','jab cross jab cross palm'],['Wooden Man','KKK','chop palm dpalm'],['Sticky Hands','JKL','chop risingk']],
 lucha:[['Tope','JJJ','chop dropkick'],['Rudo Rush','KKK','clothesline hurricane'],['Tecnico','LLU','dropkick risingk']]};
// u launches upward, d slams downward
const FLAG={smash:'od!',headbutt:'o!',jpunch:'o',dive:'od',sweep:'l',uppercut:'u',knee:'u',flip:'u!',axe:'od!',elbowdrop:'od!',stomp:'ld!',roundhouse:'!',clothesline:'!',hammer:'od!',dpalm:'!',tackle:'!',dropkick:'!',hurricane:'!',risingk:'u',chop:'o'};
const COMBOS={JO:'Hammer Time',JKO:'Skull Crusher',JJL:'Rude Greeting',JKU:'Rocket Chain',JUO:'Sky Slam',KUO:'Meteor Drop',LHO:'Floor Show',JKH:'Fiesta Finish',UO:'Up and Down',JLU:'Ladder',JKL:'Triple Threat',JKLH:'Full Course',JJK:'Double Tap',KLU:'Skyline',JUH:'Air Mail',KJO:'Pile Driver',LKUO:'Grand Slam',JKUHO:'Super Rave',JKI:'Overdrive',UI:'Sky Judgement'};
function frames(list){const out=[];
 list.forEach((m,i)=>{(ANIM[m]||SEQ[m]).forEach(([d,p,h,e])=>out.push([d,p,h&&h.replace('!',''),h&&m,e]));out.push([i<list.length-1?55:90,'H'])});out.push([170,null]);return out}
const jump=f=>{if(!f.y&&!f.state&&!(f.sq>0)&&f.stun<=0&&f.hp>0&&!f.atk)f.sq=55};
const ease=u=>1-Math.pow(1-u,4);
// key easing: default snaps out, 'in' accelerates (slams), 'io' is a smooth wind-up, 'lin' keeps spins even
const EASE={in:u=>u*u*u,io:u=>u*u*(3-2*u),lin:u=>u};
function atkPose(f,pb){const A=f.atk,fr=[pb];for(const [d,p] of A.def)fr.push(p=='H'?fr[fr.length-1]:p?full(p):pb);
 let t=A.t;for(let i=0;i<A.def.length;i++){const [d,,j,m]=A.def[i];if(t<d){let a=fr[i];const b=fr[i+1],e=(EASE[A.def[i][4]]||ease)(t/d),o={};
  // no smear during wind-up or recovery
  A.smear=A.def[i][4]!='io'&&!!A.def[i][1]&&A.def[i][1]!='H';
  if(!A.def[i][1]&&Math.abs(a.rz)>180)a={...a,rz:a.rz-360*Math.sign(a.rz)};KEYS.forEach(k=>o[k]=a[k]+(b[k]-a[k])*e);return o}
  if(j&&!A.hit[i]){A.hit[i]=1;A.done=1;A.more=A.def.slice(i+1).some(d=>d[2]);if(/^(stomp|elbowdrop|smash|axe|hammer|spike|vault|yami|smashkick)$/.test(m)&&!f.y){const r=resolve(fr[i+1]),k=f.scr.dir*(r[j[0]+(j[1]||'')+'x']+14);smashGround(f.p.x+(mode=='play'?k:k*.8),f.p.z,m=='smash'||m=='axe'?.55:.7);shake=Math.max(shake,12)}hit(f,fr[i+1],j,m,fr[i])}
  if(A.done&&A.q!=null&&!A.fin&&A.n!='special'){const q=A.q;f.atk=null;start(f,q);return pb}t-=d}
 f.atk=null;return pb}
function start(f,i,cmd){if(i==6&&mode=='play'&&!train){if(f.meter<100)return;f.meter=0}
 f.chain.push(LET[i]);f.ct=700;const seq=f.chain.join(''),sig=SIG[f.style].find(s=>s[1]==seq),n=sig?'finisher':cmd||(f.style=='freedom'&&i==2?['downkick','facekick','straightkick'][Math.min(3,/L+$/.exec(seq)[0].length)-1]:mv(f,i));
 f.atk={n,def:i==6?[]:frames(sig?sig[2].split(' '):[n]),t:0,hit:{},fin:!!sig};if(i!=6)swingSfx();
 const c=sig?sig[0]:COMBOS[seq]||(cmd&&NAME[cmd]);if(c){f.banner=c.toUpperCase();f.bt=1200}
 if(sig){f.vx=170;beep(520,.16,'sawtooth')}else if(n=='flowhand')f.vx=190;else if(n=='flowcombo')f.vx=210;else if(n=='downkick'||n=='facekick')f.vx=170;else if(n=='straightkick')f.vx=210;else if(n=='spinkick')f.vx=200;else if(n=='slipbody'){f.safe=Math.max(f.safe||0,230);f.vx=150}else if(cmd&&/elbow|tackle|dpalm|dropkick|sidekick|abaniko|headbutt/.test(cmd))f.vx=260;
 if(i==6){f.chain=[];beginUlt(f)}}
// i is the button (0-7), dir is 1 toward the opponent, -1 away, 0 neutral
function attack(f,i,dir=0,auto=0){if(ULT&&!auto)return;if(f.stun>0||f.state||f.hp<=0||(f.blk&&mode=='play'))return;
 if(f.y>0){if(f.atk||i>5)return;const n=/kick|knee|sweep|house|dive|axe|flip|stomp|hurricane/.test(mv(f,i))?'dive':'jpunch';f.chain=[];f.atk={n,def:frames([n]),t:0,hit:{}};return}
 const A=f.atk;if(A){if(i!=7&&canChain(f,A,LET[i]))A.q=i;return}f.chain=[];f.ct=0;start(f,i,cmdMove(f,i,dir))}
function canChain(f,A,L){if(A.n=='special'||A.fin||A.n=='throw'||f.chain.length>=7)return false;const seq=f.chain.join('')+L;
 if(f.style=='freedom'&&L=='L'&&/L$/.test(f.chain.join(''))&&!/LLL$/.test(f.chain.join('')))return true;
 if(SIG[f.style].some(s=>s[1].startsWith(seq))||Object.keys(COMBOS).some(c=>c.startsWith(seq)))return true;
 if((FLAG[A.n]||'').includes('d'))return false;return L=='J'?f.chain.length<2:!f.chain.includes(L)}
function playString(f,keys){if(f.atk||f.auto.length)return;f.blk=0;f.pv=null;f.auto=[...keys].map(c=>LET.indexOf(c))}
function hit(f,p,j,m,prev){const flag=FLAG[m]||'',big=flag.includes('!'),r=resolve(p),o=f.opp,S=f.scr,px=r[j+'x'],py=r[j+'y']-f.y,at=px+16;
 // direction the fist or foot is travelling on screen, used to aim the sparks
 const r0=resolve(prev||p),mx=Math.max(8,r[j+'x']-r0[j+'x']),my=flag.includes('u')?-mx*1.8-30:flag.includes('d')?mx*.9+30:(r[j+'y']-r0[j+'y'])*.7,ang=Math.atan2(my,mx*S.dir);
 if(!o){burst(S.x+S.dir*px*S.sc,S.gy+py*S.sc,'#ffd23f',big,big?'KA-BLAM!':'POW!',ang,S.gy,S.sc);shake=big?14:6;sfx(big?'heavyhit':'hit')||beep(big?150:260,.14);return}
 const dx=o.p.x-f.p.x,dz=o.p.z-f.p.z,al=dx*f.fv.x+dz*f.fv.z,lat=Math.abs(dz*f.fv.x-dx*f.fv.z);
 if(m=='throw'){if(o.hp<=0||o.state||o.safe>0||o.y>0||al<-10||al>120||lat>46){beep(500,.05,'triangle');return}
  const d=Math.round(10+ST[f.style].pow);f.cn++;f.cdmg+=d;f.meter=Math.min(100,f.meter+d*2);o.hp=Math.max(0,o.hp-d);o.atk=null;o.auto=[];o.blk=0;o.sq=0;o.stun=700;o.hurt=160;o.state='slam';o.heavy=1;o.vy=720;o.y=2;o.air=0;o.vx=-260;
  o.dizzy=0;burst(o.scr.x,o.scr.gy-90*o.scr.sc,'#ffd23f',1,'THROW!',ang,o.scr.gy,o.scr.sc);shake=20;freeze=140;sfx('heavyhit')||beep(110,.3);if(o.hp<=0){freeze=420;flash=1;punch=.18}return}
 if(o.hp<=0||o.state=='down'||o.state=='crit'||o.state=='skid'||o.safe>0||al<-15||al>at+44||lat>38||py<-o.y-220||(flag[0]=='l'?o.y>20:py>-o.y+(o.state?170:30))){beep(500,.05,'triangle');return}
 const x=o.scr.x-S.dir*12*o.scr.sc,y=o.scr.gy+Math.min(py,-o.y-20)*o.scr.sc,front=o.fv.x*dx+o.fv.z*dz<0;
 if(o.blk&&front&&!(flag[0]=='l'&&!o.low)&&!(flag[0]=='o'&&o.low)){burst(x,y,'#5ef2ff',0,'BLOCK',ang,o.scr.gy,o.scr.sc);o.vx=-170;o.hp=Math.max(1,o.hp-1);freeze=50;shake=5;sfx('block')||beep(700,.08);return}
 f.cn++;const counter=!!o.atk,rage=f.hp<30,more=f.atk&&f.atk.more&&f.atk.fin,crit=!more&&((f.atk&&f.atk.fin)||Math.random()<(counter?CRIT.counter:CRIT.chance)),dmg=Math.max(2,Math.round((big?11:6)*(.7+ST[f.style].pow*.1)*Math.max(.4,1-(f.cn-1)*.1)*(counter?1.3:1)*(rage?1.2:1)*(more?.7:1)*(crit?CRIT.damage:1)));if(counter){f.banner='COUNTER!';f.bt=900}o.auto=[];f.cdmg+=dmg;f.meter=Math.min(100,f.meter+dmg*2);
 o.hp=Math.max(0,o.hp-dmg);o.stun=big||flag[0]=='l'?520:400;o.vx=-(big?380:150);o.hurt=140;o.atk=null;o.sq=0;o.av=null;
 if(more){o.vx=-50;o.stun=620;if(o.state||o.y>0){o.state='air';o.vy=Math.max(o.vy,420);o.y=Math.max(o.y,2);o.air=0}}
 else if(flag.includes('u')){o.state='air';o.vy=980;o.y=Math.max(o.y,2);o.air=0;fx.push({t:'up',x,y,l:1,life:420})}
 else if(flag.includes('d')){o.state='slam';o.vy=o.y>20?-1500:260;o.y=Math.max(o.y,2);o.air=0}
 else if(big||flag[0]=='l'||o.y>0){o.state='air';o.vy=380;o.y=Math.max(o.y,2);o.air=0}
 o.dizzy=0;
 if(f.cn<5)f.said=0;else if(!f.said&&Math.random()<.5){f.said=1;say('combocomment',1)}
 // light attacks (the J button, jabs, all-J strings) keep the crit damage but never drag the target away
 const light=m==ST[f.style].m[0]||/^(jab|ajab|across)$/.test(m)||(f.chain.length>0&&f.chain.every(c=>c=='J'));
 if(crit&&!light){startCrit(f,o,x,y,ang);return}
 if(crit){f.banner='CRITICAL!';f.bt=900}
 addDaze(f,o,dmg*(big?2.1:1.3));
 burst(x,y,big?'#ff3e8a':'#ffd23f',big,big?['KA-BLAM!','SMASH!','KRAK!'][Math.random()*3|0]:['POW!','BONK!','WHAM!','BOP!'][Math.random()*4|0],ang,o.scr.gy,o.scr.sc);
 shake=big?26:13;freeze=big?150:80;punch=big?.09:.035;if(big){flash=.6;if(Math.random()<.25)say('criticalcomment')}sfx(big?'heavyhit':'hit')||beep(big?120:210,big?.28:.13);
 if(o.hp<=0){freeze=420;flash=1;punch=.18}}
// ---------- energy styles: Qigong, Solar Fist, Storm Fist, Ember Kenpo, Void Step ----------
(function(){
// ============================================================
// 1. new close-range move: a palm thrust that releases energy
// ============================================================
const QI=[[120,{by:30,bx:-20,tr:-16,hx:-8,h1x:-60,h1y:-86,h1r:-60,h2x:-40,h2y:-80,h2r:-60,f1x:-56,f2x:48},0,'io'],
 [50,{by:20,bx:42,tr:22,ts:1.06,hx:16,h1x:112,h1y:-90,h1r:-90,h2x:128,h2y:-94,h2r:-90,f1x:-64,f2x:60},'h2'],
 [110,{by:20,bx:40,tr:22,h1x:110,h1y:-90,h1r:-90,h2x:126,h2y:-94,h2r:-90,f1x:-64,f2x:60}]];
ANIM.qiwave=QI;SEQ.qiwave=QI;NAME.qiwave='Energy palm';FLAG.qiwave='!';

// ============================================================
// 2. style definitions (stats, stances, blocks)
// ============================================================
Object.assign(ST,{
 qigong:{n:'Qigong',pow:4,spd:3,sq:'palm chop qiwave',
  idle:s=>{const b=Math.sin(s*2.2);return{by:18+b*2,tr:-3,hx:2,h1x:26,h1y:-100+b*5,h1r:-40,h2x:54,h2y:-104-b*5,h2r:-70,f1x:-52,f2x:48}},
  block:{by:22,tr:-6,h1x:38,h1y:-128,h1r:-80,h2x:46,h2y:-120,h2r:-80,f1x:-50,f2x:44}},
 solar:{n:'Solar Fist',pow:4,spd:4,sq:'jab cross roundhouse qiwave',
  idle:s=>{const b=Math.sin(s*3.2);return{by:10+b*3,tr:4,h1x:34,h1y:-134+b*4,h1r:-80,h2x:60,h2y:-142-b*4,h2r:-90,f1x:-40,f2x:36+b*4}},
  block:{by:14,tr:2,h1x:36,h1y:-146,h1r:-90,h2x:52,h2y:-140,h2r:-90,f1x:-40,f2x:34}},
 storm:{n:'Storm Fist',pow:3,spd:5,sq:'jab chop sidekick hurricane',
  idle:s=>{const j=Math.sin(s*31)*2,b=Math.abs(Math.sin(s*5));return{by:8-b*5,tr:8,h1x:24+j,h1y:-130,h2x:50-j,h2y:-126,h2r:-30,f1x:-36,f1y:-b*8,f2x:34}},
  block:{by:14,tr:10,h1x:30,h1y:-140,h1r:-70,h2x:44,h2y:-130,h2r:-90,f1x:-36,f2x:32}},
 ember:{n:'Ember Kenpo',pow:5,spd:3,sq:'cross axe uppercut qiwave',
  idle:s=>{const b=Math.abs(Math.sin(s*4.5));return{by:12-b*8,tr:12,hx:4,h1x:16,h1y:-120+b*3,h2x:58,h2y:-124,h2r:-40,f1x:-42,f2x:40,f2y:-b*6}},
  block:{by:18,tr:14,h1x:34,h1y:-130,h1r:-90,h2x:44,h2y:-128,h2r:-90,f1x:-42,f2x:38}},
 void:{n:'Void Step',pow:4,spd:4,sq:'slash palm sweep qiwave',
  idle:s=>{const a=Math.sin(s*1.8),c=Math.cos(s*1.8);return{bx:a*10,by:24+c*2,tr:a*8,hx:a*4,h1x:-40+a*10,h1y:-84,h1r:50,h2x:64,h2y:-140+c*6,h2r:-80,f1x:-50,f2x:44}},
  block:{by:26,tr:-10,h1x:30,h1y:-120,h1r:-60,h2x:50,h2y:-132,h2r:-90,f1x:-50,f2x:44}}
});
// six normal buttons: J K L U O H
const NEWMS={qigong:'palm chop sidekick uppercut qiwave dpalm',solar:'jab cross kick uppercut qiwave roundhouse',storm:'jab chop sidekick uppercut qiwave hurricane',ember:'jab cross kick uppercut qiwave axe',void:'slash palm sweep flip qiwave dpalm'};
// toward+J, toward+K, away+J, away+K
const NEWCMD={qigong:'dpalm sidekick chop flip',solar:'elbow risingk uppercut roundhouse',storm:'elbow hurricane chop flip',ember:'elbow tackle hammer risingk',void:'dpalm dropkick slash flip'};
for(const k in NEWMS){ST[k].m=NEWMS[k].split(' ');CMD[k]=NEWCMD[k].split(' ')}
Object.assign(SIG,{
 qigong:[['Flowing Palm','JJJ','palm chop dpalm'],['River Kick','LLL','sidekick sweep qiwave'],['Heaven Gate','KKU','chop palm uppercut']],
 solar:[['Dawn Strike','JJJ','jab cross roundhouse'],['Noon Blaze','KKK','kick risingk qiwave'],['Eclipse Edge','JKU','cross uppercut qiwave']],
 storm:[['Static Chain','JJJ','jab chop jab chop'],['Thunder Step','LLL','sidekick hurricane'],['Rolling Bolt','KKU','chop elbow qiwave']],
 ember:[['Cinder Rush','JJJ','jab cross axe'],['Furnace','KKK','cross elbow qiwave'],['Flare Up','JKU','jab kick uppercut']],
 void:[['Phase Cut','JJJ','slash palm slash'],['Null Sweep','LLL','sweep flip dpalm'],['Collapse','KKU','palm dropkick qiwave']]});

// ============================================================
// 5. roster: name, style, skin, shirt, trim, gloves, shoes, hair, hair style
// ============================================================
CAST.push(
 ['Mang Dagat','qigong','#c98a5c','#1f5fd0','#eaffff','#c98a5c','#222','#e8e8e8','beard'],
 ['Araw','solar','#e8a878','#f2b01e','#fff4c0','#e8a878','#8f2a1f','#3a1f12','spiky'],
 ['Bagyo','storm','#b9784a','#3a2f8f','#b9a8ff','#3a2f8f','#111','#1b1035','band'],
 ['Alab','ember','#d99a6c','#c02a10','#ffcf3a','#ffcf3a','#3a1208','#1b1035','pony'],
 ['Malate','void','#c9a58a','#1b1230','#a45cff','#1b1230','#111','#a45cff','ninja']);
try{castCache=null}catch(e){}
})();

// ---------- Samurai, Jiu-Jitsu, Jujutsu, Streetball ----------
(()=>{
// new moves: wind-up, strike, follow-through. [time, pose, limb that hits, easing]
const M={
 iai:['Iai draw','!',[[120,{by:26,tr:18,h1x:-10,h1y:-80,h2x:-22,h2y:-84,h2r:160,f1x:-48,f2x:40},0,'io'],[110,{by:38,tr:32,hx:12,bx:-22,h1x:-24,h1y:-66,h2x:-38,h2y:-68,h2r:174,f1x:-60,f2x:52},0,'io'],[30,{by:30,bx:66,tr:14,hx:16,h1x:-66,h1y:-104,h2x:132,h2y:-112,h2r:50,f1x:-74,f2x:68},'h2','lin'],[80,{by:28,bx:70,tr:6,h1x:-60,h1y:-104,h2x:80,h2y:-176,h2r:-60,f1x:-74,f2x:68}],[170,{by:20,bx:60,tr:4,h1x:-30,h1y:-90,h2x:-6,h2y:-86,h2r:165,f1x:-50,f2x:54},0,'io']]],
 tsuki:['Tsuki thrust','',[[110,{by:22,bx:-26,tr:-12,h1x:-14,h1y:-122,h2x:2,h2y:-130,h2r:56,f1x:-52,f2x:34},0,'io'],[40,{by:24,bx:48,tr:24,hx:16,h1x:96,h1y:-124,h2x:140,h2y:-128,h2r:56,f1x:-68,f2x:66},'h2'],[90,{by:22,bx:36,tr:16,h1x:60,h1y:-126,h2x:100,h2y:-132,h2r:40,f1x:-60,f2x:60}]]],
 kiriage:['Rising cut','u',[[110,{by:44,tr:34,ts:.8,h1x:-14,h1y:-46,h2x:-40,h2y:-30,h2r:145,f1x:-54,f2x:42},0,'io'],[45,{by:4,bx:18,tr:2,h1x:40,h1y:-100,h2x:100,h2y:-120,h2r:30,f1x:-40,f2x:46},0,'lin'],[45,{by:-20,ly:36,tr:-24,ts:1.18,bx:24,hr:-14,h1x:30,h1y:-160,h2x:70,h2y:-222,h2r:-50,f1x:-28,f1y:-24,f2x:30,f2y:-48},'h2','lin'],[110,{ly:20,tr:-18,h1x:10,h1y:-150,h2x:20,h2y:-220,h2r:-100,f1x:-30,f2x:30},0,'io']]],
 reap:['Leg reap','l!',[[110,{tr:-6,bx:6,h1x:88,h1y:-128,h2x:104,h2y:-140,f1x:-26,f2x:30},0,'io'],[70,{tr:6,bx:30,h1x:110,h1y:-120,h2x:100,h2y:-138,f1x:-10,f2x:100,f2y:-80,f2r:-30},0,'io'],[45,{tr:44,by:16,bx:28,hx:20,h1x:96,h1y:-80,h2x:60,h2y:-124,f1x:-24,f2x:-72,f2y:-34,f2r:45},'f2','in'],[120,{tr:36,by:22,bx:24,h1x:70,h1y:-70,h2x:40,h2y:-110,f1x:-30,f2x:-40}]]],
 seoi:['Shoulder throw','d!',[[100,{bx:20,tr:8,h1x:104,h1y:-120,h2x:112,h2y:-134,f1x:-20,f2x:44},0,'io'],[110,{fl:-1,by:38,tr:24,h1x:30,h1y:-152,h2x:46,h2y:-164,f1x:-34,f2x:34},0,'io'],[80,{fl:-1,by:8,tr:44,ly:12,h1x:-20,h1y:-190,h2x:-4,h2y:-204,f1x:-34,f2x:34},0,'lin'],[65,{by:46,tr:68,ts:.8,hx:34,bx:28,h1x:108,h1y:-44,h2x:126,h2y:-30,f1x:-46,f2x:28},'h2','in'],[120,{by:42,tr:54,hx:24,h1x:80,h1y:-36,h2x:96,h2y:-28,f1x:-46,f2x:30}]]],
 echofist:['Echo fist','!',[[120,{fl:.75,by:24,bx:-26,tr:-22,h1x:36,h1y:-128,h2x:-68,h2y:-108,f1x:-52,f2x:40},0,'io'],[40,{by:16,bx:44,tr:28,hx:20,h1x:-24,h1y:-98,h2x:134,h2y:-122,f1x:-60,f2x:60},'h2'],[90,{by:18,bx:30,tr:16,h1x:-20,h1y:-100,h2x:100,h2y:-122,f1x:-58,f2x:58},0,'io'],[30,{by:18,bx:56,tr:34,ts:1.08,hx:22,h1x:-36,h1y:-98,h2x:148,h2y:-120,f1x:-62,f2x:64},'h2'],[100,{by:20,bx:44,tr:22,h1x:-20,h1y:-104,h2x:110,h2y:-118,f1x:-58,f2x:60}]]],
 sparkfist:['Spark fist','!',[[110,{by:30,bx:-20,tr:-14,h1x:44,h1y:-112,h2x:-60,h2y:-100,f1x:-54,f2x:42},0,'io'],[110,{fl:.7,by:40,bx:-34,tr:-28,hx:-12,h1x:48,h1y:-106,h2x:-90,h2y:-92,f1x:-66,f2x:48},0,'io'],[35,{by:12,bx:70,tr:40,ts:1.14,hx:28,h1x:-66,h1y:-96,h2x:156,h2y:-116,f1x:-76,f1y:-14,f2x:74},'h2','in'],[130,{by:20,bx:66,tr:46,hx:28,h1x:-60,h1y:-90,h2x:120,h2y:-86,f1x:-60,f2x:70}]]],
 crossover:['Crossover','',[[80,{by:28,tr:22,h1x:-20,h1y:-60,h2x:50,h2y:-96,f1x:-46,f2x:36},0,'io'],[80,{by:44,tr:38,bx:-30,hx:14,h1x:-44,h1y:-44,h2x:-4,h2y:-24,f1x:-66,f2x:24},0,'io'],[50,{by:38,tr:8,bx:36,hx:14,h1x:-70,h1y:-130,h2x:116,h2y:-60,f1x:-30,f2x:74},'h2'],[90,{by:26,tr:14,bx:30,h1x:-30,h1y:-120,h2x:80,h2y:-50,f1x:-34,f2x:60}]]],
 chestpass:['Chest pass','!',[[130,{by:26,bx:-22,tr:-14,h1x:-2,h1y:-112,h2x:14,h2y:-114,f1x:-48,f2x:34},0,'io'],[40,{by:16,bx:42,tr:22,hx:14,h1x:128,h1y:-112,h2x:144,h2y:-116,f1x:-60,f2x:60},'h2'],[110,{by:18,bx:36,tr:18,h1x:100,h1y:-90,h2x:116,h2y:-92,f1x:-56,f2x:58}]]],
 dunk:['Dunk','od!',[[90,{by:40,ts:.78,tr:22,h1x:-50,h1y:-70,h2x:20,h2y:-50,f1x:-44,f2x:34},0,'io'],[110,{by:-24,ly:96,tr:-12,ts:1.18,h1x:30,h1y:-170,h2x:16,h2y:-200,f1x:-20,f1y:-30,f2x:40,f2y:-70},0,'lin'],[90,{by:-20,ly:130,tr:-30,hr:-14,h1x:-70,h1y:-120,h2x:-40,h2y:-224,f1x:-44,f1y:-50,f2x:20,f2y:-20},0,'io'],[55,{by:30,ly:12,tr:42,hx:22,bx:30,h1x:-54,h1y:-134,h2x:112,h2y:-62,f1x:-50,f2x:48},'h2!','in'],[130,{by:44,tr:40,ts:.8,h2x:94,h2y:-26,h1x:-40,h1y:-96,f1x:-52,f2x:50}]]]};
for(const k in M){const [n,fl,a]=M[k];ANIM[k]=SEQ[k]=a;NAME[k]=n;FLAG[k]=fl}
const S={ // name, power, speed, buttons J K L U O H, command moves, combos, stance, block
 samurai:['Samurai',5,3,'slash tsuki kick kiriage iai smash','tsuki sidekick kiriage iai','Three Cuts:JJJ:slash kiriage smash|Passing Wind:KKK:tsuki tsuki iai|Falling Leaf:JKU:slash sweep kiriage',
  s=>({by:18+Math.sin(s*2)*2,tr:4,h1x:36,h1y:-100,h2x:52,h2y:-108,h2r:15,f1x:-46,f2x:42}),{by:20,tr:-6,h1x:30,h1y:-130,h2x:48,h2y:-140,h2r:-50,f1x:-44,f2x:36}],
 jiujitsu:['Jiu-Jitsu',4,3,'palm reap bodyblow seoi knee headbutt','tackle reap seoi flip','Takedown:JJJ:palm reap seoi|Arm Drag:KKK:reap tackle|Guard Pass:LLU:bodyblow reap seoi',
  s=>({by:30+Math.sin(s*2.5)*3,tr:24,hx:8,h1x:52,h1y:-92,h2x:84,h2y:-104,h2r:-40,f1x:-52,f2x:46}),{by:30,tr:20,h1x:40,h1y:-124,h2x:50,h2y:-112,f1x:-52,f2x:44}],
 jujutsu:['Jujutsu',5,4,'jab echofist kick uppercut sparkfist roundhouse','elbow echofist risingk sparkfist','Divergence:JJJ:jab cross echofist|Rush Down:KKK:kick knee roundhouse|Spark Chain:JKU:cross uppercut sparkfist',
  s=>{const b=Math.abs(Math.sin(s*5));return{by:14-b*8,tr:12,hx:4,h1x:36,h1y:-134+b*3,h2x:64,h2y:-118,f1x:-48,f1y:-b*8,f2x:40}},{by:18,tr:8,h1x:34,h1y:-138,h1r:-80,h2x:46,h2y:-134,h2r:-80,f1x:-42,f2x:34}],
 streetball:['Streetball',3,5,'crossover chestpass kick flip dunk backfist','elbow chestpass dunk hurricane','Ankle Breaker:JJJ:crossover crossover sweep|And One:KKK:chestpass elbow dunk|Alley Oop:JKU:crossover flip dunk',
  s=>{const d=Math.abs(Math.sin(s*8));return{by:20-d*4,tr:18,hx:8,h1x:-24,h1y:-108,h2x:56,h2y:-30-d*66,f1x:-44,f2x:38}},{by:22,tr:6,h1x:-10,h1y:-190,h2x:40,h2y:-194,f1x:-46,f2x:40}]};
for(const k in S){const [n,pow,spd,m,cmd,sig,idle,block]=S[k];
 SIG[k]=sig.split('|').map(x=>x.split(':'));ST[k]={n,pow,spd,sq:SIG[k][0][2],idle,block,m:m.split(' ')};CMD[k]=cmd.split(' ')}
CAST.push(['Datu Talim','samurai','#d99a6c','#1b2a4a','#c4161c','#d99a6c','#222','#1b1035','pony'],['Jerimayiah','jiujitsu','#c98a5c','#f2f2ee','#1f5fd0','#c98a5c','#c98a5c','#1b1035','short'],
 ['Sumpa','jujutsu','#f0bc8c','#1c2440','#ff2440','#f0bc8c','#8f1f2a','#5a2a3a','spiky'],['Jojo','streetball','#b9784a','#ff8a1f','#fff','#b9784a','#e8e8e8','#1b1035','band']);
castCache=null;
})();

// ---------- Sepak Takraw, Street Boxing, Freedom ----------
(()=>{
// each move: name, flag (o overhead, d slams down, u launches up, l low, ! heavy), then beats [time, pose, limb that hits, easing]
const rec={by:10,tr:-8,h1x:-30,h1y:-112,h2x:30,h2y:-104,f1x:-34,f2x:44,f2y:-24};
const M={
 // ---- sepak takraw: all feet, all rhythm
 dink:['Dink kick','',[[70,{tr:-8,by:6,h1x:-20,h1y:-110,h2x:30,h2y:-104,f1x:-34,f2x:20,f2y:-22},0,'io'],[40,{bx:10,tr:-14,ts:1.02,h1x:-30,h1y:-112,h2x:20,h2y:-104,f1x:-36,f2x:104,f2y:-54,f2r:-10},'f2'],[70,rec]]],
 serve:['Instep serve','!',[[110,{by:10,tr:-14,bx:-10,h1x:-40,h1y:-120,h2x:30,h2y:-108,f1x:-30,f2x:-24,f2y:-34,f2r:60},0,'io'],[45,{by:4,bx:20,tr:-22,ts:1.06,hx:-10,h1x:-54,h1y:-124,h2x:20,h2y:-110,f1x:-34,f2x:136,f2y:-86,f2r:-20},'f2'],[100,{by:8,bx:12,tr:-10,h1x:-30,h1y:-116,h2x:30,h2y:-108,f1x:-34,f2x:60,f2y:-30}]]],
 volley:['Rising volley','u',[[100,{by:30,tr:14,ts:.86,h1x:-20,h1y:-80,h2x:30,h2y:-70,f1x:-44,f2x:30,f2y:-4},0,'io'],[45,{by:0,tr:-30,ts:1.12,bx:14,h1x:-40,h1y:-130,h2x:20,h2y:-150,f1x:-30,f2x:90,f2y:-166,f2r:-70},'f2'],[110,{by:-12,tr:-24,h1x:-30,h1y:-140,h2x:20,h2y:-150,f1x:-24,f1y:-20,f2x:60,f2y:-110,f2r:-40}]]],
 scissor:['Scissor volley','!',[[100,{by:20,tr:10,ts:.9,h1x:-30,h1y:-90,h2x:30,h2y:-80,f1x:-44,f2x:30},0,'io'],[110,{by:-26,ly:60,tr:-46,ts:1.08,h1x:-70,h1y:-110,h2x:-30,h2y:-90,f1x:-60,f1y:-110,f1r:20,f2x:60,f2y:-60},0,'lin'],[45,{by:-30,ly:70,tr:-70,ts:1.1,hx:-14,hr:-20,h1x:-80,h1y:-100,h2x:-50,h2y:-80,f1x:-70,f1y:-60,f1r:50,f2x:140,f2y:-182,f2r:-30},'f2','lin'],[120,{by:10,ly:16,tr:-20,h1x:-30,h1y:-110,h2x:30,h2y:-100,f1x:-30,f2x:50,f2y:-30}]]],
 spike:['Sunback spike','d!',[[100,{by:34,tr:10,ts:.82,h1x:-30,h1y:-70,h2x:40,h2y:-60,f1x:-46,f2x:36},0,'io'],[120,{by:-30,ly:80,tr:-84,ts:1.1,hx:-30,hr:-40,h1x:-90,h1y:-130,h2x:-60,h2y:-150,f1x:-70,f1y:-50,f2x:40,f2y:-190,f2r:-80},0,'lin'],[45,{by:-10,ly:60,tr:-120,ts:1.1,hr:-50,h1x:-90,h1y:-110,h2x:-60,h2y:-90,f1x:-20,f1y:-200,f1r:90,f2x:98,f2y:-60,f2r:60},'f2','in'],[130,{by:44,ly:0,tr:50,ts:.8,h1x:-20,h1y:-50,h2x:40,h2y:-40,f1x:-46,f2x:40}]]],
 // ---- street boxing: bare knuckle, dirty, close
 hook:['Hook','!',[[100,{by:22,bx:-14,tr:-22,hx:-6,h1x:-10,h1y:-122,h2x:-30,h2y:-116,f1x:-36,f2x:36},0,'io'],[45,{by:18,bx:32,tr:34,ts:1.04,hx:14,h1x:-6,h1y:-122,h2x:112,h2y:-130,h2r:-30,f1x:-40,f2x:50},'h2'],[100,{by:20,bx:18,tr:18,h1x:24,h1y:-126,h2x:56,h2y:-120,f1x:-38,f2x:40}]]],
 overhand:['Overhand right','o!',[[110,{by:26,tr:-30,bx:-22,hx:-10,h1x:30,h1y:-130,h2x:-60,h2y:-150,h2r:-100,f1x:-50,f2x:40},0,'io'],[50,{by:24,bx:44,tr:36,ts:1.06,hx:18,h1x:20,h1y:-120,h2x:128,h2y:-118,h2r:10,f1x:-60,f2x:60},'h2'],[110,{by:24,bx:30,tr:24,h1x:30,h1y:-120,h2x:70,h2y:-100,f1x:-52,f2x:50}]]],
 slipjab:['Slip and counter','',[[80,{by:34,bx:-14,tr:-26,hx:-24,hr:-20,h1x:20,h1y:-100,h2x:40,h2y:-96,f1x:-48,f2x:36},0,'io'],[40,{by:24,bx:24,tr:24,ts:1.02,hx:14,h1x:118,h1y:-124,h2x:30,h2y:-126,f1x:-40,f2x:44},'h1'],[80,{by:20,h1x:50,h1y:-128,h2x:50,h2y:-120,f1x:-38,f2x:36}]]],
 // ---- freedom: parkour as a fighting style
 flowkick:['Cartwheel kick','!',[[90,{by:22,tr:20,h1x:-20,h1y:-90,h2x:40,h2y:-70,f1x:-44,f2x:34},0,'io'],[100,{fl:-1,by:-14,ly:30,tr:-40,ts:1.05,h1x:-30,h1y:-170,h2x:30,h2y:-176,f1x:-30,f1y:-90,f2x:50,f2y:-100},0,'lin'],[45,{fl:1,by:-10,ly:40,tr:-52,h1x:-60,h1y:-150,h2x:-20,h2y:-130,f1x:-60,f1y:-30,f2x:128,f2y:-130,f2r:-30},'f2','lin'],[110,{by:12,ly:0,tr:-16,h1x:-20,h1y:-110,h2x:30,h2y:-104,f1x:-34,f2x:44,f2y:-30}]]],
 vault:['Shoulder vault kick','od!',[[80,{by:20,tr:20,h1x:50,h1y:-100,h2x:70,h2y:-100,f1x:-40,f2x:40},0,'io'],[110,{by:-6,ly:30,tr:60,ts:.92,h1x:100,h1y:-60,h2x:112,h2y:-66,f1x:-50,f1y:-110,f2x:-20,f2y:-130},0,'lin'],[45,{by:-16,ly:60,tr:70,hx:20,hr:20,h1x:110,h1y:-50,h2x:122,h2y:-56,f1x:-30,f1y:-150,f2x:98,f2y:-112,f2r:70},'f2','in'],[120,{by:30,ly:0,tr:30,h1x:50,h1y:-80,h2x:60,h2y:-80,f1x:-44,f2x:44}]]],
 rollstrike:['Roll elbow','u',[[90,{by:44,ts:.76,tr:46,hx:24,h1x:40,h1y:-40,h2x:60,h2y:-30,f1x:-50,f2x:40},0,'io'],[100,{by:46,ts:.74,tr:90,bx:20,hx:30,hr:30,h1x:60,h1y:-10,h2x:50,h2y:-6,f1x:-30,f2x:10},0,'lin'],[45,{by:4,ly:20,bx:30,tr:-24,ts:1.14,hx:6,h1x:20,h1y:-150,h2x:90,h2y:-176,h2r:-80,f1x:-30,f1y:-26,f2x:30,f2y:-40},'h2','lin'],[110,{by:10,tr:-10,h1x:-20,h1y:-120,h2x:40,h2y:-110,f1x:-34,f2x:40}]]],
 // ---- freedom v2: clean, readable strikes. J hands, K hand+foot, U spin kick, O ground smash, H dodge body blow, L double flying kick
 // J: lead jab, then the rear hand follows with a hip turn (fast 1-2)
 flowhand:['Flow strike','',[[60,{by:6,bx:-4,tr:-6,h1x:24,h1y:-132,h2x:22,h2y:-130,f1x:-36,f2x:30},0,'io'],[34,{bx:14,tr:8,hx:8,h1x:18,h1y:-134,h2x:124,h2y:-132,h2r:0,f1x:-36,f2x:44},'h2'],[34,{by:6,bx:28,tr:26,ts:.94,hx:16,h1x:138,h1y:-122,h1r:0,h2x:10,h2y:-120,f1x:-30,f1y:-12,f1r:35,f2x:54},'h1'],[70,{bx:12,tr:6,h1x:30,h1y:-130,h2x:46,h2y:-128,f1x:-34,f2x:40}]]],
 // K: palm strike, then the back foot steps up and snaps a kick into the chest
 flowcombo:['Hand-foot combo','',[[75,{by:10,bx:-8,tr:-10,h1x:-30,h1y:-112,h2x:30,h2y:-126,f1x:-36,f2x:30},0,'io'],[40,{by:8,bx:12,tr:10,hx:8,h1x:-34,h1y:-110,h2x:118,h2y:-126,h2r:-90,f1x:-38,f2x:40},'h2'],[45,{by:6,bx:6,tr:-6,h1x:-40,h1y:-120,h2x:36,h2y:-118,f1x:-38,f2x:22,f2y:-84,f2r:30},0,'io'],[48,{bx:20,tr:-24,hx:-14,h1x:-62,h1y:-122,h2x:18,h2y:-116,f1x:-40,f2x:134,f2y:-88,f2r:-75},'f2'],[95,{by:8,tr:-8,h1x:-24,h1y:-116,h2x:34,h2y:-120,f1x:-34,f2x:44,f2y:-20}]]],
 // U: turn your back, spin all the way round and whip the leg through at head height
 spinkick:['Spin kick','!',[[85,{fl:-1,by:20,ts:.9,tr:-12,hx:-6,h1x:-44,h1y:-118,h2x:26,h2y:-130,f1x:-34,f2x:24,f2y:-34,f2r:20},0,'io'],[45,{fl:.05,by:6,ly:22,tr:-24,h1x:-70,h1y:-126,h2x:-20,h2y:-118,f1x:-24,f1y:-6,f1r:20,f2x:60,f2y:-96,f2r:-40},0,'lin'],[45,{fl:1,ly:26,bx:-4,tr:-36,hx:-22,h1x:-84,h1y:-110,h1r:-20,h2x:-56,h2y:-100,f1x:-26,f1y:-4,f2x:142,f2y:-110,f2r:-70},'f2','lin'],[110,{fl:.9,by:16,bx:10,tr:-6,ly:4,h1x:-30,h1y:-110,h2x:40,h2y:-118,f1x:-30,f2x:60,f2y:-24,f2r:20}]]],
 // O: jump, raise the leg to the sky, then drop the heel into the floor so the ground cracks (heavy recovery)
 smashkick:['Ground smash kick','od!',[[60,{by:30,ts:.82,tr:14,h1x:-40,h1y:-90,h2x:30,h2y:-90,f1x:-36,f2x:30},0,'io'],[110,{by:-14,ly:34,tr:-30,ts:1.1,hx:-10,hr:-10,h1x:-70,h1y:-150,h1r:-20,h2x:-44,h2y:-120,f1x:-26,f1y:-4,f2x:50,f2y:-216,f2r:-95},0,'io'],[55,{by:34,bx:20,tr:36,ts:.82,hx:16,hr:10,h1x:-60,h1y:-70,h2x:50,h2y:-80,f1x:-50,f2x:116,f2y:0,f2r:20},'f2','in'],[170,{by:38,bx:20,tr:38,ts:.8,hx:16,h1x:-50,h1y:-76,h2x:46,h2y:-84,f1x:-52,f2x:116,f2y:0,f2r:20}]]],
 // H: slip back and under the attack (brief invincibility, see start()), then dig a body blow in from below
 slipbody:['Slip body blow','',[[70,{by:46,bx:-24,ts:.78,tr:-26,hx:-26,hr:-24,h1x:-30,h1y:-70,h2x:26,h2y:-84,f1x:-52,f2x:44},0,'io'],[50,{by:52,bx:6,ts:.74,tr:18,hx:10,h1x:-10,h1y:-30,h2x:30,h2y:-100,f1x:-50,f2x:46},0,'io'],[42,{by:36,bx:34,tr:36,ts:.88,hx:22,h1x:112,h1y:-62,h1r:-20,h2x:20,h2y:-124,f1x:-44,f2x:54},'h1'],[85,{by:16,bx:22,tr:10,h1x:60,h1y:-132,h1r:-70,h2x:20,h2y:-118,f1x:-30,f2x:46}]]],
 // L: crouch, launch, kick with the front leg, swap legs in mid-air and kick again
 // L chain, no jumping: 1st press kicks down, 2nd kicks the face, 3rd is a straight push kick
 downkick:['Down kick','',[[80,{by:6,tr:-10,hx:-4,h1x:-20,h1y:-112,h2x:36,h2y:-124,f1x:-36,f2x:34,f2y:-128,f2r:-20},0,'io'],[50,{by:12,bx:14,tr:14,ts:.97,hx:8,h1x:-44,h1y:-112,h2x:22,h2y:-116,f1x:-38,f2x:132,f2y:-36,f2r:-40},'f2','in'],[90,{by:10,bx:8,tr:6,h1x:-24,h1y:-114,h2x:36,h2y:-120,f1x:-34,f2x:44,f2y:-14}]]],
 facekick:['Face kick','',[[70,{by:4,tr:-8,h1x:-24,h1y:-114,h2x:34,h2y:-126,f1x:-36,f2x:30,f2y:-110,f2r:-10},0,'io'],[48,{bx:6,tr:-22,hx:-12,hr:-8,h1x:-58,h1y:-122,h2x:10,h2y:-110,f1x:-36,f2x:130,f2y:-158,f2r:-80},'f2'],[90,{by:6,tr:-8,h1x:-26,h1y:-114,h2x:34,h2y:-120,f1x:-34,f2x:48,f2y:-40,f2r:20}]]],
 straightkick:['Straight kick','!',[[90,{by:4,tr:-6,h1x:-20,h1y:-110,h2x:36,h2y:-130,f1x:-34,f2x:28,f2y:-86,f2r:30},0,'io'],[50,{bx:10,tr:-22,hx:-14,h1x:-56,h1y:-120,h2x:18,h2y:-118,f1x:-38,f2x:138,f2y:-84,f2r:-70},'f2'],[100,{by:4,tr:-8,h1x:-22,h1y:-116,h2x:34,h2y:-124,f1x:-34,f2x:44,f2y:-30,f2r:20}]]]};
for(const k in M){const [n,fl,a]=M[k];ANIM[k]=SEQ[k]=a;NAME[k]=n;FLAG[k]=fl}
const S={ // name, power, speed, buttons J K L U O H, command moves, combos, stance, block
 sepak:['Sepak Takraw',3,5,'dink serve sweep volley spike scissor','serve scissor sidekick flip','Rally:JJJ:dink dink serve|Block Party:KKU:serve volley spike|Over the Net:LLO:sweep scissor spike',
  s=>({by:14+Math.sin(s*6)*3,tr:-6,h1x:10,h1y:-110,h2x:34,h2y:-100,f1x:-30,f2x:36,f2y:-16-Math.abs(Math.sin(s*5))*14}),{by:12,tr:-8,h1x:26,h1y:-128,h2x:44,h2y:-124,f1x:-30,f2x:30,f2y:-8}],
 streetbox:['Street Boxing',4,4,'jab cross bodyblow uppercut overhand hook','elbow headbutt slipjab backfist','Bare Knuckle:JJJ:jab cross hook|Alley Rush:KKK:slipjab bodyblow overhand|Last Word:LLU:bodyblow hook uppercut',
  s=>{const b=Math.sin(s*4);return{by:20+Math.abs(b)*4,tr:18+b*5,hx:10,h1x:40,h1y:-128,h2x:56,h2y:-118,f1x:-40,f2x:34}},{by:24,tr:20,h1x:42,h1y:-140,h1r:-70,h2x:50,h2y:-134,h2r:-80,f1x:-40,f2x:34}],
 freedom:['Freedom',3,5,'flowhand flowcombo downkick flip smashkick slipbody','dropkick risingk spinkick sidekick','Free Flow:JJJ:flowhand flowcombo spinkick|Slip & Rip:JHK:slipbody flowcombo straightkick|Roof Run:ULO:flip facekick smashkick|Parkour:KKU:flowcombo downkick facekick|Tsunade Drop:KKO:flowcombo spinkick smashkick',
  s=>{const a=Math.sin(s*3),b=Math.abs(Math.sin(s*6));return{bx:a*10,by:12-b*6,tr:a*10,h1x:14+a*8,h1y:-96,h2x:50-a*8,h2y:-104,f1x:-34+a*10,f1y:-b*10,f2x:36+a*10,f2y:-b*6}},{by:20,tr:6,bx:-6,h1x:30,h1y:-116,h2x:46,h2y:-110,f1x:-38,f2x:34}]};
for(const k in S){const [n,pow,spd,m,cmd,sig,idle,block]=S[k];
 SIG[k]=sig.split('|').map(x=>x.split(':'));ST[k]={n,pow,spd,sq:SIG[k][0][2],idle,block,m:m.split(' ')};CMD[k]=cmd.split(' ')}
CAST.push(['Yo','sepak','#d99a6c','#d62828','#ffd23f','#d99a6c','#f4f4f4','#1b1035','band'],['Miguel','streetbox','#b9784a','#3a3a44','#e8e8e8','#f0e6c8','#222','#1b1035','short'],
 ['Freedom','freedom','#c98a5c','#f4f4f4','#27d8ff','#c98a5c','#ff8a1f','#1b1035','afro']);
castCache=null;
})();

// ---------- Oni (Street Fighter school) and Claw (Yagami school) ----------
(()=>{
const hip={by:30,bx:-20,tr:-10,hx:-6,h1x:-4,h1y:-70,h2x:6,h2y:-72,f1x:-58,f2x:46};
const M={
 // ---- oni: fireball, rising dragon fist, hurricane kick
 hadoken:['Hadoken','!',[[120,{...hip,tr:-16},0,'io'],[70,{...hip,by:34,bx:-30,tr:-22,hx:-10,h1x:-14,h1y:-62,h2x:-6,h2y:-64},0,'io'],[40,{by:20,bx:42,tr:30,ts:1.04,hx:18,h1x:118,h1y:-116,h2x:132,h2y:-120,f1x:-70,f2x:60},'h2','in'],[170,{by:22,bx:34,tr:24,h1x:100,h1y:-116,h2x:116,h2y:-118,f1x:-66,f2x:56},0,'io']]],
 shoryu:['Shoryuken','u!',[[90,{by:36,bx:-12,tr:-14,h1x:-30,h1y:-90,h2x:-10,h2y:-60,f1x:-58,f2x:48},0,'io'],[50,{by:42,bx:22,tr:26,ts:.84,hx:10,h1x:-40,h1y:-96,h2x:34,h2y:-40,f1x:-62,f2x:52},0,'io'],[50,{by:-10,ly:70,bx:16,tr:-18,ts:1.14,hx:6,h1x:-50,h1y:-110,h2x:44,h2y:-210,h2r:-80,f1x:-24,f1y:-30,f2x:24,f2y:-60},'h2','lin'],[60,{by:-22,ly:104,bx:10,tr:-26,ts:1.18,hr:-10,h1x:-56,h1y:-120,h2x:30,h2y:-250,h2r:-98,f1x:-30,f1y:-50,f2x:16,f2y:-80},0,'lin'],[170,{by:8,ly:16,tr:-8,h1x:-34,h1y:-110,h2x:20,h2y:-170,h2r:-80,f1x:-40,f2x:40},0,'io']]],
 tatsu:['Tatsumaki','!',[[100,{by:30,bx:-10,tr:-20,h1x:-70,h1y:-110,h2x:-30,h2y:-130,f1x:-48,f2x:38},0,'io'],[70,{by:-10,ly:40,rz:-70,tr:-24,h1x:-70,h1y:-100,h2x:-40,h2y:-120,f1x:-40,f1y:-60,f2x:110,f2y:-70,f2r:-40},'f2','lin'],[80,{by:-16,ly:50,rz:-200,tr:-24,bx:22,h1x:-70,h1y:-100,h2x:-40,h2y:-120,f1x:-40,f1y:-60,f2x:116,f2y:-80,f2r:-40},'f2','lin'],[80,{by:-12,ly:44,rz:-330,tr:-24,bx:34,h1x:-70,h1y:-100,h2x:-40,h2y:-120,f1x:-40,f1y:-60,f2x:122,f2y:-84,f2r:-40},'f2','lin'],[150,{by:16,ly:0,rz:-360,tr:6,h1x:-20,h1y:-110,h2x:30,h2y:-104,f1x:-40,f2x:40},0,'io']]],
 // ---- claw: raking, slashing, burning
 claw:['Claw rake','',[[70,{by:20,bx:-10,tr:-8,hx:-4,h1x:-20,h1y:-100,h2x:-34,h2y:-150,h2r:-100,f1x:-46,f2x:40},0,'io'],[40,{by:18,bx:34,tr:24,ts:1.04,hx:14,h1x:-20,h1y:-100,h2x:122,h2y:-76,h2r:50,f1x:-56,f2x:56},'h2'],[90,{by:20,bx:20,tr:14,h1x:-10,h1y:-104,h2x:80,h2y:-86,h2r:30,f1x:-48,f2x:46},0,'io']]],
 ravage:['Orochi ravage','!',[[90,{by:22,bx:-14,tr:-14,hx:-6,h1x:-40,h1y:-150,h1r:-100,h2x:-30,h2y:-150,h2r:-100,f1x:-50,f2x:42},0,'io'],[35,{by:18,bx:34,tr:22,hx:12,h1x:106,h1y:-70,h1r:60,h2x:-24,h2y:-140,f1x:-58,f2x:56},'h1'],[40,{by:22,bx:44,tr:34,ts:1.05,hx:16,h1x:-10,h1y:-96,h2x:132,h2y:-70,h2r:70,f1x:-64,f2x:62},'h2'],[120,{by:24,bx:30,tr:22,h1x:30,h1y:-100,h2x:96,h2y:-84,f1x:-56,f2x:54},0,'io']]],
 yami:['Yami Barai','d!',[[100,{by:34,tr:8,h1x:-40,h1y:-100,h2x:-10,h2y:-70,f1x:-48,f2x:38},0,'io'],[110,{by:46,ts:.8,bx:-12,tr:-26,hx:-10,h1x:-60,h1y:-170,h1r:-100,h2x:-40,h2y:-190,h2r:-100,f1x:-58,f2x:44},0,'io'],[45,{by:50,ts:.76,bx:40,tr:46,hx:24,h1x:90,h1y:-12,h2x:110,h2y:-8,h2r:80,f1x:-64,f2x:60},'h2','in'],[150,{by:48,bx:30,tr:40,hx:20,h1x:70,h1y:-14,h2x:92,h2y:-10,f1x:-60,f2x:56},0,'io']]],
 oniyaki:['Oniyaki','u!',[[90,{by:38,bx:-10,tr:-10,h1x:-30,h1y:-70,h2x:-10,h2y:-50,f1x:-58,f2x:46},0,'io'],[45,{by:6,ly:20,bx:20,tr:10,h1x:-40,h1y:-100,h2x:70,h2y:-100,h2r:20,f1x:-40,f2x:36},0,'lin'],[45,{by:-18,ly:60,bx:16,tr:-26,ts:1.16,h1x:-50,h1y:-130,h2x:56,h2y:-220,h2r:-70,f1x:-30,f1y:-30,f2x:26,f2y:-60},'h2','lin'],[130,{ly:20,tr:-18,h1x:-30,h1y:-130,h2x:30,h2y:-190,h2r:-90,f1x:-34,f2x:34},0,'io']]],
 kuzukaze:['Kuzukaze','!',[[100,{by:30,bx:-16,tr:-16,h1x:-50,h1y:-110,h2x:-40,h2y:-120,h2r:-80,f1x:-56,f2x:44},0,'io'],[35,{by:18,bx:78,tr:44,ts:1.06,hx:26,h1x:-70,h1y:-96,h2x:150,h2y:-96,h2r:30,f1x:-82,f1y:-6,f2x:70},'h2','lin'],[110,{by:20,bx:70,tr:40,hx:24,h1x:-60,h1y:-98,h2x:110,h2y:-92,f1x:-74,f2x:64},0,'io']]]};
for(const k in M){const [n,fl,a]=M[k];ANIM[k]=SEQ[k]=a;NAME[k]=n;FLAG[k]=fl}
const S={
 oni:['Oni',5,4,'jab kick sweep shoryu hadoken tatsu','cross roundhouse hammer sidekick','Demon Flurry:JJJ:jab cross shoryu|Hurricane Heel:KKK:kick roundhouse tatsu|Raging Fist:LLU:sweep jab hadoken',
  s=>{const b=Math.sin(s*3);return{bx:b*2,by:26+Math.abs(b)*3,tr:8,hx:6,h1x:30,h1y:-132,h2x:58,h2y:-112,f1x:-56,f2x:50}},{by:30,tr:12,h1x:36,h1y:-136,h1r:-70,h2x:50,h2y:-130,h2r:-80,f1x:-56,f2x:46}],
 claw:['Claw',4,5,'claw ravage sweep oniyaki yami kuzukaze','kuzukaze knee ravage roundhouse','Aoi Hana:JJJ:claw ravage oniyaki|Orochi Rake:KKK:ravage kuzukaze yami|Crimson Dance:LLU:sweep claw oniyaki',
  s=>{const b=Math.sin(s*2.4);return{bx:b*6,by:18+b*2,tr:16+b*3,hx:14,hr:6,h1x:20,h1y:-84,h2x:58,h2y:-136,h2r:-30,f1x:-46,f2x:40}},{by:22,tr:20,h1x:36,h1y:-130,h2x:52,h2y:-124,h2r:-40,f1x:-46,f2x:38}]};
for(const k in S){const [n,pow,spd,m,cmd,sig,idle,block]=S[k];
 SIG[k]=sig.split('|').map(x=>x.split(':'));ST[k]={n,pow,spd,sq:SIG[k][0][2],idle,block,m:m.split(' ')};CMD[k]=cmd.split(' ')}
CAST.push(['Aka','oni','#d89a74','#2b2b3a','#b3122a','#d89a74','#2a1a1a','#c4122f','spiky'],['Hinokami','claw','#f0bc8c','#1a1424','#a3162b','#f0bc8c','#14101c','#b3122a','spiky']);
castCache=null;
})();

// ---------- Air combat, chase combos (vanish, drag and smash, sky chase, meteor rush) and attack clashes ----------
// It hooks into the HUD, input and round code that load after this file, so it waits for them before starting.
(function install(){
if(typeof hud!='function'||typeof press!='function'||typeof moveList!='function'||typeof smearLimbs!='function'){setTimeout(install,30);return}
// ---------- tuning ----------
const AC_CFG={
 rushCd:3500,      // ms before the same fighter can trigger another rush combo
 airHang:420,      // ms both fighters hang in the air after an air hit
 chaseWin:750,     // ms after a launcher in which Jump follows the target up
 liftTime:220,     // ms the follow-up jump takes to reach the target
 airHits:4,        // longest air combo; the last hit always slams down
 clashWindow:80,   // ms between two strikes for them to clash
 struggle:1500,    // ms of the mash contest
 height:.6};       // how high the rush combos fly (raise it if your camera follows higher)

// ---------- per-style data ----------
// rush: names for  JJL (vanish), KJK (drag and smash), JLK (sky chase), LKJ (meteor rush)
// kit:  moves used inside the rushes: [quick strike, launcher or return strike, spike]
const D=(rush,kit)=>({rush:rush.split('|'),kit:kit.split(' ')});
const DATA={
 brawler:D('Sucker Vanish|Asphalt Ride|Rooftop Delivery|Kanto Pinball','cross uppercut hammer'),
 boxer:D('Ghost Step|Canvas Drag|Sky Jabs|Phantom Ropes','cross uppercut smash'),
 karate:D('Shukuchi|Mountain Fall|Crane Ascent|Hundred Steps','chop roundhouse axe'),
 muay:D('Tiger Vanish|Clinch Drag|Rising Tusk|Elephant Stampede','elbow knee smash'),
 capoeira:D('Au Vanish|Roda Drag|Macaco Sky|Carnival Storm','roundhouse flip axe'),
 drunken:D('Stumble Step|Bar Floor Mop|Hiccup Rocket|Spinning Room','headbutt uppercut headbutt'),
 cocky:D('Now You See Me|Red Carpet|Spotlight Climb|Fan Meeting','slash uppercut smash'),
 taekwondo:D('Flash Step|Heel Drag|Tornado Ladder|Kick Cage','sidekick roundhouse axe'),
 kungfu:D('Cloud Step|Dragon Plows the Field|Soaring Crane|Eight Gates','palm uppercut hammer'),
 arnis:D('Shadow Stick|Stick Lock Drag|Sky Sinawali|Twelve Angles','abaniko uppercut slash'),
 wrestler:D('Surprise Lariat|Mat Burner|Moonsault Lift|Ring Around','clothesline uppercut elbowdrop'),
 sumo:D('Heavy Blink|Dohyo Plow|Sky Harite|Mountain Rain','palm headbutt smash'),
 ninja:D('Body Flicker|Kunai Drag|Falling Leaf|Shadow Clone Storm','slash risingk hammer'),
 kickbox:D('Blink Kick|Low Road|Sky High|Southpaw Storm','cross risingk axe'),
 wingchun:D('Centerline Vanish|Sticky Drag|Rising Chain|Thousand Hands','jab risingk dpalm'),
 lucha:D('Tope Fantasma|Mask Drag|Plancha Ascent|Rope Rebound','clothesline risingk elbowdrop'),
 qigong:D('Flowing Vanish|River Drag|Heaven Climb|Eight Trigrams','palm uppercut dpalm'),
 solar:D('Sunflash|Scorched Trail|Zenith Climb|Corona','cross roundhouse axe'),
 storm:D('Lightning Step|Ground Current|Updraft|Thunder Cage','chop hurricane hammer'),
 ember:D('Ash Step|Burning Furrow|Phoenix Rise|Wildfire','cross uppercut axe'),
 void:D('Null Shift|Event Horizon Drag|Gravity Fall|Fractured Space','palm flip smash'),
 samurai:D('Kage Iai|Blade Furrow|Ascending Swallow|Thousand Cuts','slash kiriage smash'),
 jiujitsu:D('Back Take|Guard Drag|Flying Armbar|Rolling Chaos','palm knee seoi'),
 jujutsu:D('Cursed Step|Domain Drag|Black Ascent|Spark Barrage','echofist uppercut sparkfist'),
 streetball:D('Ankle Vanish|Full Court Drag|Alley Climb|Fast Break','crossover flip dunk'),
 sepak:D('Rattan Vanish|Net Drag|Overhead Climb|Rally Storm','scissor volley spike'),
 streetbox:D('Slip Vanish|Alley Drag|Uppercut Lift|Corner Mauler','hook overhand uppercut'),
 freedom:D('Vault Vanish|Wall Drag|Roof Run|Free Fall','flowcombo spinkick smashkick'),
 oni:D('Gou Blink|Demon Drag|Shoryu Ascent|Raging Barrage','jab shoryu hammer'),
 claw:D('Crimson Blink|Flame Drag|Oniyaki Ascent|Orochi Storm','claw oniyaki hammer')};

const RUSH_KEYS=['JJL','KJK','JLK','LKJ'],RUSH_TYPE=['vanish','drag','sky','meteor'];
const AIR_KEYS=['JJJL','JKKL','KKJK'];
const data=f=>DATA[f.style]||DATA.brawler;
const cpu=f=>mode=='title'||WATCH||(f===BOT&&!PVP);
const enemyKeys=f=>f===P1?'shift':'shiftr';
const heldBlock=f=>ONL.on?!!(f===ONL.me()?keys.shift:ONL.rk.shift):!!keys[enemyKeys(f)];
const pw=f=>.7+ST[f.style].pow*.1;
let RUSH=null,ghosts=[];
// how far a body can travel sideways: up to a standing wall, or into the alley once that stretch is broken
const wallAt=(side,z)=>typeof WALLS=='undefined'?null:WALLS.find(w=>w.side==side&&z>=w.a&&z<=w.b);
const edge=(side,z)=>{const w=wallAt(side,z);return w&&!w.broken?AREA.x-18:AREA.x+AREA.alley};
// areaStep steps a fighter with the world centred on them; OFF converts those local positions back to stage positions
const off=()=>typeof OFF=='undefined'?{x:0,z:0}:OFF;
const inX=(x,z)=>{const o=off(),wz=z+o.z;return Math.max(-edge('left',wz),Math.min(edge('right',wz),x+o.x))-o.x};

// ---------- small effects ----------
const chest=f=>({x:f.scr.x,y:f.scr.gy-(80+f.y)*f.scr.sc,sc:f.scr.sc});
const zap=(x,y,r=90,col='#bfe9ff')=>fx.push({t:'ring',x,y,r,col,l:1,life:260});
function ghost(f){if(f.X)ghosts.push({f,X:{...f.X},p:{...f.p},y:f.y,dir:f.scr.dir,t:FXT})}
function blink(f){ghost(f);const c=chest(f);zap(c.x,c.y,70);LINES=Math.max(LINES,220);sfx('swing2',1.2,1.7)||beep(900,.08,'sine')}
const clonesOrig=clones;
clones=function(){
 // dash after-images: sampled here, not inside step(), where p is relative to the fighter being stepped
 for(const f of [P1,BOT])if(f&&f.dash&&f.scr&&FXT-f.dash.gt>=36){f.dash.gt=FXT;ghost(f)}
 ghosts=ghosts.filter(h=>FXT-h.t<240);
 return clonesOrig().concat(ghosts.map(h=>{const q=Object.create(h.f);Object.assign(q,{p:h.p,X:h.X,y:h.y,state:'',big:null,ghost:.55*(1-(FXT-h.t)/240),trail:{h1:[],h2:[],f1:[],f2:[]},scr:{...proj(h.p.x,h.p.z),dir:h.dir}});return q}))};
// after a slam bounces off the floor the target is kept in the air so the attacker can juggle them
try{if(typeof groundBounce=='function'){const gb=groundBounce;groundBounce=function(f){gb.apply(this,arguments);const a=f.opp;
 if(a&&f.hp>0&&fuOpen(a)){a.rushCd=0;f.safe=0;f.stun=Math.max(f.stun,750);if(f.state!='air'){f.state='air';f.y=Math.max(f.y,4);f.vy=Math.max(f.vy,520);f.air=0;f.down=0}}}}}catch(e){}
const smearOrig=smearLimbs;
smearLimbs=f=>RUSH&&RUSH.a===f?(RUSH.j?[RUSH.j]:[]):smearOrig(f);

// ---------- rush engine: scripted sequences that move both fighters ----------
// step: d duration, g gap (positive = attacker on the near side), ay attacker height, vm victim travel, vy victim height,
//       p attacker pose, vs victim state ('air' or 'down'), tp teleport, hit damage, drag, end, fxk
const wind=m=>SEQ[m][0][1],strike=m=>[...SEQ[m]].reverse().find(a=>a[2]&&a[1]),limb=m=>strike(m)[2].replace('!','');
const air={by:-10,tr:10,h1x:-30,h1y:-140,h2x:44,h2y:-134,f1x:-26,f1y:-50,f2x:30,f2y:-36},
 grab={by:30,tr:38,hx:14,h1x:-40,h1y:-90,h2x:96,h2y:-40,f1x:-50,f2x:30},
 heave={by:-6,tr:-18,h1x:30,h1y:-170,h2x:56,h2y:-196,f1x:-36,f2x:34};
const hitSteps=(m,o,wd=90,sd=70)=>[{...o,d:wd,p:wind(m),hit:0},{...o,d:sd,p:strike(m)[1],j:limb(m),tp:0,fxk:o.fxk||'hit'}];
const SCRIPTS={
 vanish:([q,r,s])=>[{d:150,g:80,ay:0,p:wind(r),vy:40},
  {d:80,g:64,p:strike(r)[1],j:limb(r),hit:4,vm:30,vy:110,fxk:'big'},
  {d:240,p:wind(q),vm:170,vy:150,g:200},                      // blasted away
  {d:110,tp:1,g:-78,ay:130,p:wind(r),vm:40,counter:1},        // reappear on the far side
  {d:80,g:-60,ay:140,p:strike(r)[1],j:limb(r),hit:4,vm:-90,vy:190,fxk:'big'},
  {d:190,p:air,vm:-60,vy:240,g:-190},
  {d:130,tp:1,g:30,ay:300,p:wind(s),vy:220,counter:1},        // reappear above
  {d:90,g:50,ay:260,p:strike(s)[1],j:limb(s),hit:6,vy:200,fxk:'big'},
  {d:170,p:strike(s)[1],g:60,ay:110,vy:0,end:'smash'},
  {d:260,p:air,ay:0,g:110}],
 drag:([q,r,s])=>[{d:150,g:44,ay:0,p:grab,vy:0},
  {d:120,g:42,p:grab,hit:3,vs:'down',fxk:'big'},
  {d:520,g:42,p:{...MOVE.run({c:0}),tr:44,h2x:100,h2y:-30},vm:230,drag:1,run:1,toWall:1},
  {d:170,g:40,p:grab},
  {d:220,g:34,p:heave,vy:200,vm:-130,vs:'air',hit:3},          // swing them up, back into the stage
  {d:200,tp:1,g:44,ay:250,p:wind(s),vy:210},
  {d:90,g:50,ay:230,p:strike(s)[1],j:limb(s),hit:8,fxk:'big'},
  {d:140,p:strike(s)[1],g:58,ay:90,vy:0,end:'smash'},
  {d:260,p:air,ay:0,g:100}],
 sky:([q,r,s])=>{const L=[{d:130,g:62,ay:0,p:wind(r),vy:20},
   {d:80,g:52,ay:60,p:strike(r)[1],j:limb(r),hit:4,vy:240,fxk:'big'},
   {d:200,p:air,ay:40,vy:300},
   {d:110,tp:1,g:-66,ay:300,p:wind(q),counter:1}];
  [[-58,q],[58,r],[-58,s],[60,q]].forEach(([g,m],i)=>L.push({d:70,tp:1,g,ay:300+i*8,p:wind(m),vy:300+i*8},{d:65,g:g*.85,ay:300+i*8,p:strike(m)[1],j:limb(m),hit:3,fxk:'hit'}));
  L.push({d:220,tp:1,g:26,ay:420,p:wind(s),vy:320,counter:1},{d:90,g:46,ay:380,p:strike(s)[1],j:limb(s),hit:7,fxk:'big'},{d:220,p:strike(s)[1],g:70,ay:160,vy:0,end:'smash'},{d:280,p:air,ay:0,g:120});return L},
 meteor:([q,r,s])=>{const L=[{d:130,g:62,ay:0,p:wind(q),vy:30},{d:80,g:56,p:strike(q)[1],j:limb(q),hit:3,vy:130,vm:40,fxk:'big'}];
  [[-80,r,150,90],[80,q,190,-130],[-80,s,210,150],[80,r,180,-90]].forEach(([g,m,h,vm],i)=>L.push({d:150-i*12,p:air,vm,vy:h,g:g*2},{d:90,tp:1,g,ay:h,p:wind(m),vy:h,counter:i==0},{d:70,g:g*.75,ay:h,p:strike(m)[1],j:limb(m),hit:3,fxk:'hit'}));
  L.push({d:380,tp:1,g:96,ay:120,p:GATHER,vy:150},{d:80,g:66,ay:120,p:PALMS,j:'h2',hit:8,end:'blast',fxk:'big'},{d:300,p:PALMS,ay:60});return L}};

const RUSH_TITLE={vanish:'VANISH STRIKE',drag:'DRAG AND SMASH',sky:'SKY CHASE',meteor:'METEOR RUSH',chase:'VANISH CHASE',counter:'VANISH COUNTER',win:'CLASH WINNER'};
// ---------- long combos: chain string, dunk show, walking barrage (3 punches) ----------
// per style: chain | dunk | march names (a 4th name is unused), then six strikes that give the style its rhythm (the last one finishes)
const LONG={
 brawler:'Last Call|Curb Basketball|Walk of Pain|Riot Act:jab cross headbutt kick bodyblow hammer',
 boxer:'Twelfth Round|Speed Bag Dunk|Cut Off the Ring|Championship Rounds:jab cross bodyblow backfist uppercut smash',
 karate:'Hundred Kumite|Tile Breaker|Advancing Kata|Kumite Master:chop cross sidekick dpalm roundhouse axe',
 muay:'Nine Weapons|Temple Bell Drop|Marching Teep|Ram Muay Finale:jab kick elbow knee roundhouse smash',
 capoeira:'Endless Ginga|Coconut Drop|Dancing Advance|Grand Roda:backfist kick sweep roundhouse hurricane axe',
 drunken:'Open Bar|Spilled Barrel|Staggering Home|Eight Drunk Immortals:bodyblow backfist sweep headbutt uppercut hammer',
 cocky:'Photo Shoot|Poster Dunk|Catwalk Beatdown|World Tour:jab slash kick backfist roundhouse smash',
 taekwondo:'Ten Board Break|Skyfall Heel|Marching Kicks|Grandmaster:kick sidekick roundhouse sidekick hurricane axe',
 kungfu:'Iron Lotus|Falling Mountain|Tiger Walk|Shaolin Trial:jab palm chop sidekick dpalm hammer',
 arnis:'Full Sinawali|Coconut Splitter|Stalking Sticks|Grand Tuhon:slash abaniko chop kick abaniko hammer',
 wrestler:'Iron Man Match|Powerbomb Party|Heavy March|Title Defense:chop bodyblow clothesline headbutt elbow smash',
 sumo:'Endless Harite|Mochi Pounder|Yorikiri March|Yokozuna:palm palm headbutt bodyblow dpalm stomp',
 ninja:'Thousand Leaves|Moon Drop|Silent Advance|Kage Finale:chop slash sweep kick slash hammer',
 kickbox:'Full Fight Camp|Spike Kick|Pressure Cooker|Five Round War:jab cross kick bodyblow roundhouse axe',
 wingchun:'Endless Chain|Centerline Drop|Centerline Walk|Wooden Man Master:jab cross jab chop palm dpalm',
 lucha:'Three Falls|Plancha Party|Rudo March|Mascara Contra Mascara:chop clothesline kick risingk clothesline smash',
 qigong:'Nine Breaths|Heaven Stone|Tide Walk|Great Circulation:palm chop sidekick palm dpalm qiwave',
 solar:'Long Daylight|Falling Sun|Dawn March|Total Eclipse:jab cross kick backfist roundhouse qiwave',
 storm:'Rolling Thunder|Lightning Rod|Storm Front|Typhoon:jab chop sidekick jab backfist qiwave',
 ember:'Slow Burn|Meteor Strike|Spreading Fire|Inferno:cross bodyblow elbow kick uppercut axe',
 void:'Long Silence|Gravity Well|Creeping Dark|Singularity:slash palm sweep chop dpalm qiwave',
 samurai:'Seven Cuts|Helm Splitter|Ronin Advance|Last Duel:slash tsuki slash kick kiriage smash',
 jiujitsu:'Chain Wrestling|Mat Return|Pressure Passing|Black Belt Roll:palm bodyblow knee headbutt reap seoi',
 jujutsu:'Cursed Barrage|Black Meteor|Domain March|Domain Expansion:jab cross echofist kick roundhouse sparkfist',
 streetball:'Triple Double|Posterizer|Fast Break Walk|Game Seven:crossover chestpass kick backfist chestpass dunk',
 sepak:'Long Rally|Net Smash|Court Advance|Championship Point:dink serve dink sweep volley spike',
 streetbox:'Back Alley Ten|Sidewalk Special|Corner Walk|No Rules:jab cross bodyblow hook uppercut overhand',
 freedom:'Never Stop|Rooftop Drop|Free March|Total Freedom:flowhand flowcombo straightkick flowhand spinkick smashkick',
 oni:'Demon Parade|Hell Drop|Demon Walk|Raging Demon Dance:jab cross kick sweep roundhouse hadoken',
 claw:'Endless Rake|Ashes Down|Stalking Flame|Orochi Dance:claw claw ravage sweep ravage yami'};
// button strings are the same for every style; none of them starts with an older combo
const LONG_KEYS={chain:'JKJJKJ',dunk:'JKJLK',march:'KJJKJ'}; // march (KJJKJ) is now just three punches while walking in; the marathon is gone
const FLOW={};
for(const k in LONG){const [names,moves]=LONG[k].split(':'),[chain,...rush]=names.split('|'),m=moves.split(' ');
 FLOW[k]=m;DATA[k].rush.push(...rush);
 SIG[k].push([chain,LONG_KEYS.chain,[m[0],m[1],m[0],m[2],m[3],m[1],m[4],m[5]].join(' ')])}
RUSH_KEYS.push(LONG_KEYS.dunk,LONG_KEYS.march);RUSH_TYPE.push('dunk','march');
Object.assign(RUSH_TITLE,{dunk:'PLAYGROUND DUNK',march:'WALKING BARRAGE'});
const flowNow=()=>FLOW[RUSH_STYLE]||FLOW.brawler;
const stand={ay:0,vy:0};
// walk in slowly, hitting on every step; the target is pushed back a little each time
const marchSteps=list=>list.flatMap((m,i)=>[
 {...stand,d:170,g:68,p:'walk',vm:14,keep:1,step:1},
 {...stand,d:i%2?70:95,g:62,p:wind(m)},
 {...stand,d:70,g:54,p:strike(m)[1],j:limb(m),hit:2,vm:30,keep:1,fxk:i==list.length-1?'big':'hit'}]);
// spike them into the floor, let them bounce, meet the rebound with a strike
const dribble=(m,i)=>[
 {d:120,tp:1,g:40,ay:150+i*30,p:wind('aspike'),vy:80+i*25,vs:'air'},
 {d:85,g:52,ay:100,p:strike('aspike')[1],j:'h2',hit:2,vy:0,vm:26,vs:'slam',bounce:.4+i*.1,fxk:'big',keep:1},
 {d:190,g:70,ay:0,p:wind(m),vy:130+i*25,vm:24,vs:'air',ov:900,keep:1},
 {d:80,g:56,ay:30,p:strike(m)[1],j:limb(m),hit:2,vy:120+i*25,vm:16,fxk:'hit',keep:1}];
// pick them up by the collar, haul them along the floor
const dragSteps=()=>[
 {d:200,g:44,ay:0,p:grab,vy:0,vs:'down'},
 {d:760,g:42,ay:0,p:{...MOVE.run({c:0}),tr:44,h2x:100,h2y:-30},vm:250,drag:1,keep:1},
 {d:180,g:40,p:grab},
 {d:230,g:36,p:heave,vy:170,vm:-20,vs:'air',ov:1200,hit:2,keep:1}];
// throw them up, climb above them, hang for a beat, then dunk
const dunkSteps=(launch,end)=>[
 {d:110,g:56,ay:0,p:wind(launch),vs:'air'},
 {d:80,g:50,ay:40,p:strike(launch)[1],j:limb(launch),hit:3,vy:360,ov:1200,vs:'air',fxk:'big'},
 {d:230,g:80,ay:0,p:wind('dunk'),vy:400,ov:700},
 {d:200,tp:1,g:40,ay:470,p:SEQ.dunk[1][1],vy:380,counter:1},
 {d:330,g:36,ay:500,p:SEQ.dunk[2][1],vy:370,ov:300,apex:1},           // hang time
 {d:100,g:54,ay:70,p:strike('dunk')[1],j:'h2',hit:end?17:5,vy:0,vm:30,vs:'slam',keep:1,fxk:'big',...(end?{end:'smash'}:{slam:1})},
 {d:end?200:120,g:64,ay:0,p:SEQ.dunk[4][1]}];
Object.assign(SCRIPTS,{
 dunk:([q,r])=>[
  {...stand,d:130,g:62,p:wind(q)},{...stand,d:70,g:54,p:strike(q)[1],j:limb(q),hit:4,fxk:'hit'},
  ...dunkSteps(r,true),{d:240,p:air,ay:0,g:110}],
 march:()=>marchSteps(flowNow().slice(0,3)).map(b=>b.hit?{...b,hit:3}:b)});  // three punches while walking in, nothing else
let RUSH_STYLE='brawler';
function startRush(a,o,type,name,steps){let dir=o.p.x<a.p.x?-1:1;
 RUSH_STYLE=a.style;
 if((type=='march'||type=='dunk')&&Math.abs(inX(o.p.x+dir*600,o.p.z)-o.p.x)<320){dir=-dir;blink(a);a.p.x=inX(o.p.x-dir*66,o.p.z)}
 for(const f of [a,o])Object.assign(f,{atk:null,auto:[],state:'',cc:null,vx:0,vy:0,air:0,sq:0,mv:0,ss:0,run:0,blk:0,dizzy:0,airHold:0,chase:0,lift:null});
 o.state=o.y>8?'air':'';a.fv={x:dir,z:0};o.fv={x:-dir,z:0};a.rushCd=AC_CFG.rushCd;
 a.banner=(name||RUSH_TITLE[type]).toUpperCase();a.bt=1400;
 a.ext=fuOpen(a)?(a.ext||0)+1:0;a.fuAt=-1e9;
 RUSH={a,o,dir,type,steps:steps||SCRIPTS[type](data(a).kit).map(b=>({...b,d:b.counter?Math.max(b.d,260):b.d,ay:b.ay==null?b.ay:b.ay*AC_CFG.height,vy:b.vy==null?b.vy:b.vy*AC_CFG.height})),i:0,t:0,from:null,j:null,countered:0,held:heldBlock(o)};
 say('combocomment')}
// Tekken-style continuation: when a chase combo ends in a slam or blast, the attacker's cooldown resets and the target is popped up, so
// another combo (or a juggle) can follow. Up to 2 extensions per combo, each one weaker. Works for every fighter, CPU included.
const FU_WIN=2400,fuOpen=a=>FXT-(a.fuAt??-1e9)<FU_WIN;
function endRush(){if(!RUSH)return;const{a,o,end}=RUSH,fu=o.hp>0&&(a.ext||0)<2&&(end=='smash'||end=='blast');RUSH=null;a.stun=0;a.state='';a.atk=null;
 if(fu){a.fuAt=FXT;a.rushCd=0;a.banner='CONTINUE!';a.bt=1000;if(o.state=='down'){o.state='air';o.y=Math.max(o.y,3);o.vy=470;o.air=0;o.vx=0;o.stun=900;o.safe=0;o.down=0;o.heavy=0;o.bounced=1}}
 if(a.y>0){a.vy=-100;a.air=0}
 if(o.state=='down'){o.down=950;o.stun=1}else if(o.state!='air'&&o.state!='slam'){if(o.y>0){o.state='air';o.vy=0}else{o.state='';o.stun=0}}}
function damage(a,o,base,last){const d=Math.max(1,Math.round(base*pw(a)*(a.hp<30?1.2:1)*botK(a).out*botK(o).inn*Math.pow(.75,a.ext||0)));
 o.hp=Math.max(last?0:1,o.hp-d);o.hurt=130;a.cn++;a.cdmg+=d;a.meter=Math.min(100,a.meter+d)}

function rushTick(dt){const R=RUSH,{a,o,dir}=R,s=dt/1000,b=R.steps[R.i];
 a.c+=s;o.c+=s;a.hurt-=dt;o.hurt-=dt;a.stun=100;o.stun=200;a.lag+=(a.hp-a.lag)*Math.min(1,s*3);o.lag+=(o.hp-o.lag)*Math.min(1,s*3);
 if(!R.from){ // first frame of a step
  const gap=(a.p.x-o.p.x)*-dir;
  R.from={g:gap,ay:a.y,vx:o.p.x,vy:o.y,az:a.p.z,oz:o.p.z};
  R.to={g:b.g??gap,ay:b.ay??a.y,vx:inX(o.p.x+dir*(b.vm||0),o.p.z),vy:b.vy??o.y};
  if(b.toWall){R.to.vx=dir*edge(dir>0?'right':'left',o.p.z);b.d=Math.max(300,Math.abs(R.to.vx-o.p.x)/.9)} // drag all the way to the wall
  // against the edge of the arena the target bounces back instead of stopping dead
  if(b.vm&&!b.toWall&&!b.keep&&Math.abs(R.to.vx-o.p.x)<Math.abs(b.vm)*.4)R.to.vx=o.p.x-dir*b.vm*.6;
  if(b.tp){blink(a);R.from.g=R.to.g;R.from.ay=R.to.ay}
  R.j=b.j||null;
  if(b.vs){o.state=b.vs;o.down=9999;if(b.vs!='down')R.skid=null}else if(o.state!='down'&&R.to.vy>8)o.state='air';
  if(b.drag&&!R.skid)R.skid=skidStart(o.p.x,o.p.z);
  if(b.counter&&!R.countered){R.cpuDodge=cpu(o)&&Math.random()<((CAMP.on||smartOn())&&o===BOT?(elite()?Math.min(.6,mix(.3,.5)):mix(.02,.18)):.07);R.countered=0}}
 // the defender can press block just as the attacker reappears
 // MANUAL vanish counter: the defender presses block (Shift) themselves. A fresh press counts from 450ms before the attacker
 // reappears until the end of the (now longer) reappear step, and a prompt flashes so you know when.
 R.clk=(R.clk||0)+dt;{const held=heldBlock(o);if(!cpu(o)&&held&&!R.held)R.pr=R.clk;R.held=held}
 if(b.counter){if(!cpu(o)&&R.t==0){o.banner='PRESS BLOCK!';o.bt=300}
  if((R.pr!=null&&R.clk-R.pr<=450)||(R.cpuDodge&&R.t>b.d*.5)){R.pr=null;vanishCounter();return}}
 R.t+=dt;const u=Math.min(1,R.t/b.d),e=b.drag?u:ease(u),F=R.from,T=R.to,L=(p,q)=>p+(q-p)*e;
 const px=o.p.x,pz=o.p.z;
 o.p.x=L(F.vx,T.vx);o.y=Math.max(0,L(F.vy,T.vy));
 a.p.x=inX(o.p.x-dir*L(F.g,T.g),o.p.z);a.y=Math.max(0,L(F.ay,T.ay));a.p.z+=(o.p.z-a.p.z)*Math.min(1,dt/60);
 if(o.state=='air'){o.vy=b.ov??500;if(o.y<1&&!b.vs)o.y=1}
 if(b.apex){LINES=Math.max(LINES,120);shake=Math.max(shake,3)}
 if(b.drag){const dx=o.p.x-px;if(Math.abs(dx)>.5){const c={ux:Math.sign(dx),uz:0,v:Math.min(700,Math.abs(dx)/Math.max(s,.001))};skidAdd(R.skid,o.p.x,o.p.z,1);
   if((R.dust=(R.dust||0)-dt)<=0){R.dust=45;skidDebris(o,c,.8);shake=Math.max(shake,9);const k=chest(o);impact(k.x,o.scr.gy-6,-Math.PI/2-dir*.8,'block',o.scr.gy,k.sc)}}}
 spring(a,resolve(full(b.p=='walk'?MOVE.walk(a,1):b.p||air)),s);spring(o,resolve(o.pose()),s);
 if(u<1)return;
 // step finished
 const last=R.i==R.steps.length-1||!!b.end;
 if(b.hit){damage(a,o,b.hit,b.end||R.i>=R.steps.length-3);const k=chest(o),big=b.fxk=='big';
  burst(k.x,k.y,big?'#ff3e8a':'#ffd23f',big,'',(a.p.x<o.p.x?0:Math.PI)+(Math.random()-.5)*.9,o.scr.gy,k.sc);
  shake=big?24:11;freeze=big?95:35;punch=big?.07:.02;if(big){flash=Math.max(flash,.35);zap(k.x,k.y,130,'#fff')}
  sfx(big?'heavyhit':'hit')||beep(big?120:230,.1)}
 if(b.step){puff(a,1);shake=Math.max(shake,4)}                      // weight landing on the front foot
 if(b.bounce){smashGround(o.p.x,o.p.z,b.bounce);puff(o,6);shake=Math.max(shake,18)}
 if(b.slam){o.y=0;o.state='down';slamInto(o,.9);smashGround(o.p.x,o.p.z,.6);shake=Math.max(shake,22);freeze=Math.max(freeze,120)}
 if(b.toWall){const side=dir>0?'right':'left',w=wallAt(side,o.p.z);
  if(w&&!w.broken){damage(a,o,6,false);breakWall(w,dir*AREA.x,o.p.z,dir,0,1.3);wallSlam(o,{w,nx:dir,nz:0},0);R.skid=null}}
 if(b.end=='smash'){o.y=0;o.state='down';slamInto(o,1.1);smashGround(o.p.x,o.p.z,.9);shake=Math.max(shake,30);R.end=b.end;const k=chest(o);if(o.hp<=0){freeze=420;flash=1;punch=.18;impactHit('finisher',k.x,o.scr.gy-20)}}
 if(b.end=='blast'){o.state='air';o.y=Math.max(2,o.y);o.vy=460;o.air=0;o.vx=-720;o.heavy=1;R.end=b.end;freeze=200;flash=.8;LINES=360;if(o.hp<=0){freeze=420;flash=1;punch=.18}}
 R.from=null;R.t=0;
 if(o.hp<=0&&b.end){for(R.i++;R.i<R.steps.length;R.i++){}endRush();return}
 if(++R.i>=R.steps.length)endRush()}

function vanishCounter(){const{a,o}=RUSH;RUSH=null;
 blink(o);const dir=a.p.x<o.p.x?-1:1;
 // the defender slips behind the attacker and returns the favour
 o.p.x=inX(a.p.x+dir*-64,a.p.z);o.y=a.y;o.state='';o.stun=0;
 const k=data(o).kit[1];
 startRush(o,a,'counter','',[{d:110,g:60,ay:a.y,vy:a.y,p:wind(k)},{d:80,g:52,p:strike(k)[1],j:limb(k),hit:8,vm:80,vy:a.y+60,end:'blast',fxk:'big'},{d:220,p:strike(k)[1]}]);
 o.rushCd=a.rushCd=1500}

// ---------- follow-up: Jump after a launcher leaps up after the target ----------
function chaseReady(f){const o=f.opp;if(!o||RUSH||ULT||f.hp<=0||o.hp<=0||f.state||f.y>0||f.stun>0||o.state!='air')return 0;
 return f.chase>0?1:0}
function doChase(f){if(!chaseReady(f))return 0;const o=f.opp,dir=o.p.x<f.p.x?-1:1,y=Math.max(110,Math.min(190,o.y)),hold=AC_CFG.liftTime+AC_CFG.airHang;
 f.lift={t:0,x:f.p.x+off().x,z:f.p.z+off().z,oy:o.y,tx:inX(o.p.x-dir*84,o.p.z)+off().x,tz:o.p.z+off().z,y}; // stage positions
 Object.assign(f,{atk:null,auto:[],sq:0,y:40,vy:0,vx:0,air:0,chase:0,airHold:hold,airChain:[],airDone:0});
 Object.assign(o,{vy:0,vx:0,air:0,stun:700,airHold:hold});
 f.fv={x:dir,z:0};puff(f,6);sfx('swing2',1,1.3)||beep(620,.07,'sine');return 1}

// ---------- air attacks ----------
// every air move has its own full-body pose, so no standing footwork shows up in mid air
const tuck={f1x:-34,f1y:-4,f1r:20,f2x:26,f2y:-16,f2r:-10},A_=o=>({...tuck,...o});
Object.assign(SEQ,{
 ajab:[[60,A_({tr:2,h1x:22,h1y:-130,h2x:30,h2y:-122})],[60,A_({bx:12,tr:12,hx:8,h1x:18,h1y:-128,h2x:114,h2y:-118}),'h2']],
 across:[[70,A_({tr:-10,hx:-6,h1x:-36,h1y:-124,h2x:48,h2y:-128})],[65,A_({bx:18,tr:18,hx:12,h1x:116,h1y:-112,h2x:6,h2y:-132,f1x:-52,f1y:-18,f2x:18,f2y:-4}),'h1']],
 akick:[[70,A_({tr:-4,h1x:-30,h1y:-130,h2x:40,h2y:-136,f2x:44,f2y:-30})],[70,A_({bx:-4,tr:-18,h1x:-52,h1y:-124,h2x:22,h2y:-134,f2x:112,f2y:-52,f2r:-8}),'f2']],
 around:[[80,A_({tr:8,h1x:-20,h1y:-130,h2x:48,h2y:-126,f2x:-50,f2y:-22,f2r:30})],[70,A_({tr:-28,hx:-10,h1x:-64,h1y:-118,h2x:-4,h2y:-124,f1x:-30,f1y:-6,f2x:114,f2y:-92,f2r:-18}),'f2']],
 aspike:[[130,A_({by:-10,tr:-20,ts:1.08,h1x:-12,h1y:-196,h2x:14,h2y:-214,h2r:-110})],[70,A_({by:4,bx:12,tr:30,hx:14,h1x:84,h1y:-80,h2x:104,h2y:-72,h2r:70,f1x:-60,f1y:-24,f1r:40,f2x:-8,f2y:-2}),'h2!']],
 aaxe:[[130,A_({tr:-22,h1x:-48,h1y:-128,h2x:30,h2y:-138,f2x:72,f2y:-160,f2r:-70})],[70,A_({bx:10,tr:16,h1x:-56,h1y:-120,h2x:24,h2y:-124,f2x:106,f2y:-16,f2r:30}),'f2!']]});
Object.assign(FLAG,{aspike:'!d',aaxe:'!d'});
// the pose held while airborne: the same loose tuck the air strikes use, so nothing snaps between hits
MOVE.jump=f=>f.vy>150?{by:-14,ts:1.14,tr:-4,h1x:-26,h1y:-156,h2x:40,h2y:-164,h2r:-70,f1x:-22,f1y:-2,f1r:30,f2x:20,f2y:-14}:f.vy>-250?{...tuck,tr:8,h1x:-34,h1y:-124,h2x:48,h2y:-128,h2r:-30}:{by:-4,ts:1.06,tr:4,h1x:-44,h1y:-148,h2x:54,h2y:-150,f1x:-28,f1y:-4,f2x:30,f2y:-8};
{const j0=MOVE.jump;MOVE.jump=f=>f.blk?{...tuck,tr:6,h1x:6,h1y:-118,h2x:24,h2y:-124,h2r:-30,f1x:-30,f1y:-8,f2x:24,f2y:-14}:j0(f)} // air guard pose
// J = punches, K = kicks, L or U = slam. No launchers in the air, and one combo per jump
function airStart(f,i){if(i>5||f.airDone)return;const L=LET[i],chain=f.airChain||(f.airChain=[]),same=chain.filter(c=>c==L).length,
  ender=(L!='J'&&L!='K')||chain.length>=AC_CFG.airHits-1,n=ender?(L=='K'?'aaxe':'aspike'):L=='J'?['ajab','across'][same%2]:['akick','around'][same%2];
 chain.push(L);if(ender)f.airDone=1;
 f.chain=[];f.atk={n,def:frames([n]),t:0,hit:{},air:1,ender};
 swingSfx();f.y=Math.max(f.y,45);f.airHold=Math.max(f.airHold||0,240);f.vy=0;
 const o=f.opp;if(o&&o.y>0&&Math.abs(o.y-f.y)<150&&Math.hypot(o.p.x-f.p.x,o.p.z-f.p.z)<220)f.homing=200}
const startOrig=start;
start=function(f,i,cmd){
 if(f.y>0&&i<6){airStart(f,i);return}
 startOrig(f,i,cmd);const A=f.atk;if(!A)return;
 if(f.dashFollow>0&&i<6){f.dashFollow=0;f.vx=Math.max(f.vx,310);A.dashAtk=1;LINES=Math.max(LINES,160)} // the first strike after a dash lunges in
 A.long=A.fin&&f.chain.join('')==LONG_KEYS.chain;
 const r=RUSH_KEYS.indexOf(f.chain.join(''));
 if(r>=0&&!A.fin&&!(f.rushCd>0)){A.rush=RUSH_TYPE[r];A.rushName=data(f).rush[r];f.vx=300;f.banner=A.rushName.toUpperCase();f.bt=1200;beep(620,.14,'sawtooth')}};
const attackOrig=attack;
attack=function(f,i,dir=0,auto=0){
 if(RUSH&&(RUSH.a===f||RUSH.o===f))return;
 if(f.dash){if(i!=6)f.dashQ=i;return} // an attack pressed mid-dash comes out the moment the dash ends
 if(f.y>0&&mode!='edit'){if((ULT&&!auto)||f.stun>0||f.state||f.hp<=0||f.blk||i>5)return;
  if(f.atk){if(f.atk.air&&!f.atk.ender)f.atk.q=i;return}airStart(f,i);return}
 attackOrig(f,i,dir,auto)};
const canOrig=canChain;
canChain=function(f,A,L){const seq=f.chain.join('')+L;
 if(!A.fin&&!A.air&&A.n!='special'&&A.n!='throw'&&RUSH_KEYS.some(k=>k.startsWith(seq)))return true;return canOrig(f,A,L)};

// ---------- dash: a quick dodge with a few invincible frames. The next attack after it lunges forward, so a combo can follow ----------
// I = dash. Toward = dash in, away or no direction = back step, W/S (up/down) = side step. Press an attack during or right after it.
const DASH={cd:650,time:200,iframes:190,follow:420};
const dashReady=f=>mode=='play'&&!f.dash&&!(f.dashCd>0)&&!f.y&&!f.state&&!(f.sq>0)&&f.stun<=0&&f.hp>0&&!RUSH&&!ULT&&(!f.atk||(f.atk.done&&!f.atk.fin&&!f.atk.rush));
function dashDust(f,D,n,big){if(typeof cloud!='function')return;
 for(let i=0;i<n;i++)cloud(f.p.x-D.dx*rnd(0,26)+rnd(-9,9),f.p.z-D.dz*rnd(0,18)+rnd(-6,6),{r:rnd(13,24)*(big?1.25:1),life:760,vx:-D.dx*rnd(70,210)+rnd(-40,40),vz:-D.dz*rnd(50,150)+rnd(-30,30),vh:rnd(18,64)})}
function dash(f,dir=0,z=0){if(!dashReady(f))return 0;
 const o=f.opp,d=o?Math.hypot(o.p.x-f.p.x,o.p.z-f.p.z):200,k=dir>0?'f':dir<0?'b':z?'s':'b',
  dx=k=='s'?0:(k=='f'?1:-1)*f.fv.x,dz=k=='s'?(z>0?1:-1):(k=='f'?1:-1)*f.fv.z,dist=k=='f'?Math.max(24,Math.min(135,d-62)):k=='b'?120:85;
 if(f.atk){f.atk=null;f.auto=[]}
 Object.assign(f,{chain:[],dashQ:null,dashFollow:0,blk:0,low:0,mv:0,ss:0,run:0,vx:0,pv:'dash',dashCd:DASH.cd});f.safe=Math.max(f.safe||0,DASH.iframes);
 const D=f.dash={k,t:0,dx,dz,dist,gt:-1e9,dust:0};
 const c=chest(f);zap(c.x,c.y,k=='f'?66:54,'#dff4ff');LINES=Math.max(LINES,k=='f'?260:180);shake=Math.max(shake,3);
 sfx('swing2',1.1,1.5)||beep(520,.08,'sine');puff(f,7);dashDust(f,D,6,1);return 1}
function endDash(f,fin){const D=f.dash;if(!D)return;f.dash=null;if(f.pv=='dash')f.pv=null;
 if(fin){f.dashFollow=DASH.follow;puff(f,4);dashDust(f,D,3);const q=f.dashQ;f.dashQ=null;if(q!=null)attack(f,q,0)}else f.dashQ=null}
{const stepD=Fighter.prototype.step;
 Fighter.prototype.step=function(dt,o){
  if(this.dashCd>0)this.dashCd-=dt;if(this.dashFollow>0)this.dashFollow-=dt;
  const D=this.dash;if(!D)return stepD.call(this,dt,o);
  if(RUSH||ULT||this.stun>0||this.hp<=0||this.state||this.y>0||mode!='play'){endDash(this,0);return stepD.call(this,dt,o)}
  this.blk=this.low=0;this.mv=this.ss=0;this.run=0;if(this.iv)this.iv=[0,0];
  const r=stepD.call(this,dt,o),u0=D.t/DASH.time;D.t+=dt;const u=Math.min(1,D.t/DASH.time),amt=D.dist*((1.35*(u-u0)-(u*u-u0*u0)/2)/.85);
  this.p.z+=D.dz*amt;this.p.x=inX(this.p.x+D.dx*amt,this.p.z);
  // the after-images are taken in clones(), at draw time, when positions are true stage positions
  if((D.dust-=dt)<=0&&u<.85){D.dust=46;dashDust(this,D,1)}      // dust kicked up behind the feet
  LINES=Math.max(LINES,120);
  if(u>=1)endDash(this,1);return r}}
// the dash pose: lean into it going forward, lean away going back, low and tight on a side step
MOVE.dash=f=>{const k=f.dash?f.dash.k:'f';return k=='f'?{by:12,bx:22,tr:36,hx:10,h1x:-54,h1y:-76,h2x:38,h2y:-66,f1x:-64,f1y:-6,f2x:58,f2y:-34}:k=='b'?{by:6,bx:-16,tr:-20,hx:-8,h1x:-30,h1y:-120,h2x:30,h2y:-118,f1x:56,f1y:-4,f2x:-50,f2y:-26}:{by:10,bx:6,tr:16,hx:6,h1x:-44,h1y:-96,h2x:34,h2y:-92,f1x:-40,f1y:-6,f2x:44,f2y:-22}};

// ---------- clashes ----------
function strikeIn(A){let t=0;for(let i=0;i<A.def.length;i++){const[d,,j]=A.def[i];t+=d;if(j&&!A.hit[i])return t-A.t}return 1e9}
function clashes(f,o){const B=o.atk,A=f.atk;
 if(!A||o.state||o.stun>0||o.hp<=0||f.hp<=0||A.n=='throw')return 0;
 const d=Math.hypot(o.p.x-f.p.x,o.p.z-f.p.z),facing=o.fv.x*(f.p.x-o.p.x)+o.fv.z*(f.p.z-o.p.z)>0;
 if(!facing||d>175||Math.abs(o.y-f.y)>90)return 0;
 const just=FXT-(o.struckAt??-1e9)<=AC_CFG.clashWindow,soon=B&&B.n!='throw'&&B.n!='special'&&strikeIn(B)<=AC_CFG.clashWindow;
 return just||soon}
function clash(f,o,m){const heavy=a=>a&&(a.fin||a.rush||a.end||(FLAG[a.n]||'').includes('!'));
 const big=(heavy(f.atk)&&(heavy(o.atk)||(FLAG[m]||'').includes('!')))||FXT-(f.clashAt??-1e9)<2200;
 const a=chest(f),b=chest(o),x=(a.x+b.x)/2,y=(a.y+b.y)/2;
 f.clashAt=o.clashAt=FXT;o.struckAt=f.struckAt=-1e9;
 zap(x,y,190,'#fff');zap(x,y,110,'#ffd23f');burst(x,y,'#bfe9ff',1,'',-Math.PI/2,f.scr.gy,a.sc);burst(x,y,'#ffd23f',0,'',Math.PI/2,f.scr.gy,a.sc);
 shake=34;freeze=160;flash=.75;punch=.13;sfx('block',1.3,.7)||beep(140,.3,'square');sfx('heavyhit',.7,1.3);
 if(big&&mode=='play'){struggle(f,o);return}
 for(const q of [f,o]){Object.assign(q,{atk:null,auto:[],vx:-330,stun:170,meter:Math.min(100,q.meter+8),airHold:q.y>0?300:0,airChain:[],airDone:0});q.banner='CLASH!';q.bt=800}}
function struggle(f,o){const dir=o.p.x<f.p.x?-1:1,y=(f.y+o.y)/2,m=(f.p.x+o.p.x)/2;
 for(const q of [f,o])Object.assign(q,{atk:null,auto:[],state:'',cc:null,vx:0,vy:0,air:0,sq:0,mv:0,run:0,blk:0,airHold:0,y});
 f.p.x=inX(m-dir*68,f.p.z);o.p.x=inX(m+dir*68,o.p.z);f.fv={x:dir,z:0};o.fv={x:-dir,z:0};
 RUSH={a:f,o,dir,type:'clash',t:0,i:0,score:[0,0],j:'h2',y};f.banner=o.banner='CLASH STRUGGLE!';f.bt=o.bt=1400}
function struggleTick(dt){const R=RUSH,{a,o}=R,s=dt/1000;R.t+=dt;a.c+=s;o.c+=s;a.stun=o.stun=100;
 [a,o].forEach((f,i)=>{if(cpu(f))R.score[i]+=s*((CAMP.on||smartOn())&&f===BOT?Math.min(8,mix(3.5,7.5)):4.5)*(.6+Math.random()*.8);
  f.y=R.y;const ph=(Math.floor(R.t/75)+i)%2;spring(f,resolve(full(ph?HOOK2:HOOK1)),s)});
 if((R.beat=(R.beat||0)-dt)<=0){R.beat=75;const x=chest(a),y=chest(o),px=(x.x+y.x)/2+rnd(-24,24),py=(x.y+y.y)/2+rnd(-34,34);
  impact(px,py,rnd(0,6.28),'block',a.scr.gy,x.sc);shake=Math.max(shake,9);sfx('hit',.5,1.2)||beep(200+rnd(0,160),.05)}
 if(R.t<AC_CFG.struggle)return;
 const w=R.score[0]>=R.score[1]?a:o,l=w===a?o:a;RUSH=null;const k=data(w).kit[2];
 w.stun=l.stun=0;flash=.8;freeze=140;
 startRush(w,l,'win','',[{d:140,g:56,ay:w.y,vy:w.y,p:COCK},{d:80,g:52,p:BLAST,j:'h2',hit:12,vm:60,vy:w.y+50,end:'blast',fxk:'big'},{d:240,p:BLAST}]);w.rushCd=1000}

// ---------- hit hook ----------
const hitOrig=hit;
hit=function(f,p,j,m,prev){const o=f.opp,A=f.atk;
 if(!o){hitOrig(f,p,j,m,prev);return}
 if(RUSH)return;
 if(o.dash&&!o.dash.dg&&o.safe>0&&A){o.dash.dg=1;o.banner='DODGE!';o.bt=600;const k=chest(o);zap(k.x,k.y,84,'#bfe9ff')}
 if(clashes(f,o)){clash(f,o,m);return}
 f.struckAt=FXT;const oy=o.y;
 const dx=o.p.x-f.p.x,dz=o.p.z-f.p.z,al=dx*f.fv.x+dz*f.fv.z,front=o.fv.x*dx+o.fv.z*dz<0;
 // the last button of a chase combo: close enough and not blocked starts the sequence
 if(A&&A.rush&&!A.more&&o.hp>0&&o.state!='down'&&o.state!='skid'&&!(o.safe>0)&&al>-30&&al<210&&Math.abs(dz*f.fv.x-dx*f.fv.z)<60&&!(o.blk&&front)){startRush(f,o,A.rush,A.rushName);return}
 // once a second button of a chase combo is in (or queued), criticals wait so the combo can finish
 const next=A&&A.q!=null?LET[A.q]:f.auto.length?LET[f.auto[0]]:'',typed=f.chain.join('')+(f.chain.length<2?next:''),
  rush=A&&(A.rush||(typed.length>1&&RUSH_KEYS.some(k=>k.startsWith(typed)))),air=A&&A.air,
  c0=CRIT.chance,c1=CRIT.counter,hp=o.hp;
 if(rush||air)CRIT.chance=CRIT.counter=0; // a random critical would throw the target out of the combo
 hitOrig(f,p,j,m,prev);CRIT.chance=c0;CRIT.counter=c1;
 if(o.hp>=hp||(o.blk&&front))return; // whiffed or blocked
 {const dl=hp-o.hp,k=botK(f).out*botK(o).inn;if(dl>0&&o.hp>0&&k!=1)o.hp=Math.min(hp-1,Math.max(1,Math.round(hp-dl*k)))} // boss / Freedom buffs
 if(o.state=='crit')return;
 if(o.state=='slam'&&o.hp>0&&(fuOpen(f)?f.ext||0:0)<2){f.fuAt=FXT;f.rushCd=0;f.banner='JUGGLE!';f.bt=900}
 const flag=FLAG[m]||'';
 if(A&&A.long&&A.more){f.vx=120;o.vx=-40}
 if(air){
  if(A.ender){o.airHold=f.airHold=0;shake=Math.max(shake,22);if(oy>0){o.heavy=1;const k=chest(o);zap(k.x,k.y,120,'#fff')}}
  else if(oy>0){ // keep both up for the next hit; a grounded target is never yanked into the air
   o.state='air';o.vy=0;o.y=oy+(Math.max(60,f.y)-oy)*.5;o.vx=-40;o.stun=600;o.airHold=f.airHold=AC_CFG.airHang;f.vx=40}
  return}
 if(o.state=='air'&&(o.vy>=900||flag.includes('u')))f.chase=AC_CFG.chaseWin};

// ---------- per-frame update ----------
const stepOrig=Fighter.prototype.step;
Fighter.prototype.step=function(dt,o){
 if(RUSH&&o&&(RUSH.a===this||RUSH.o===this)){
  if(RUSH.a.hp<=0){endRush()}else{if(RUSH.a===this)RUSH.type=='clash'?struggleTick(dt):rushTick(dt);return}}
 this.rushCd=(this.rushCd||0)-dt;this.chase=(this.chase||0)-dt;
 const hang=this.airHold>0&&this.y>0&&this.state!='slam',y=this.y;
 if(hang)this.airHold-=dt;else this.airHold=0;
 if(this.state=='down'||this.hp<=0)this.airHold=0;
 stepOrig.call(this,dt,o);
 if(hang&&this.hp>0){this.y=Math.max(30,y-22*dt/1000);this.vy=0;
  if(this.homing>0&&o&&this.atk){this.homing-=dt;const dx=o.p.x-this.p.x,l=Math.abs(dx),k=Math.min(1,dt/90);if(l>86){this.p.x+=Math.sign(dx)*Math.min(l-86,380*dt/1000)}
   this.p.z+=(o.p.z-this.p.z)*k;this.y+=(Math.max(40,o.y)-this.y)*k}}
 const J_=this.lift;if(J_){if(this.stun>0||this.state||this.hp<=0||!o)this.lift=null;else{J_.t+=dt;const u=Math.min(1,J_.t/AC_CFG.liftTime),e=ease(u);
   this.p.x=J_.x+(J_.tx-J_.x)*e-off().x;this.p.z=J_.z+(J_.tz-J_.z)*e-off().z;this.y=40+(J_.y-40)*e;this.vy=0;
   if(o.state=='air'){o.y=J_.oy+(J_.y-J_.oy)*e;o.vy=0}if(u>=1)this.lift=null}}
 if(!this.y){this.airChain=[];this.airDone=0;this.airHold=0;this.homing=0;this.lift=null}
 if(o&&cpu(this)&&mode!='edit'&&!train)cpuAir(this,dt)};
function cpuAir(f,dt){const o=f.opp;if(!o||f.stun>0||f.hp<=0||ULT)return;
 const skillK=(CAMP.on||smartOn())&&f===BOT?mix(.25,.9):.55;
 if(!f.y&&chaseReady(f)&&Math.random()<dt/260*skillK){if(doChase(f))playString(f,AIR_KEYS[Math.random()*3|0]);return}
 // jump at an airborne target and keep the pressure on
 if(f.y>40&&!f.atk&&!f.auto.length&&o.y>40&&Math.abs(o.p.x-f.p.x)<200&&Math.random()<dt/110*skillK)playString(f,AIR_KEYS[Math.random()*3|0])}
const playOrig=playString;
playString=function(f,k){ // CPU fighters mix the chase combos into their strings
 if(mode!='edit'&&cpu(f)&&!f.y&&!(f.rushCd>0)&&SIG[f.style].some(s=>s[1]==k)&&Math.random()<((CAMP.on||smartOn())&&f===BOT?mix(.1,.45):.35))k=RUSH_KEYS[Math.random()*RUSH_KEYS.length|0];
 playOrig(f,k)};

// ---------- input ----------
const pressOrig=press;
press=function(k){
 if(mode=='play'&&!paused&&!WATCH&&R_.ph=='fight'){
  if(ONL.on){const me=ONL.me();if(k==' '||KEY.hasOwnProperty(k))ONL.tx(['p',k,heldDir(me)]);
   if(RUSH&&RUSH.type=='clash'){keys[k]=1;if(KEY.hasOwnProperty(k))RUSH.score[RUSH.a===me?0:1]++;if(k!='escape')return}
   if(k==' '&&doChase(me)){keys[k]=1;return}
   pressOrig(k);return}
  if(RUSH&&RUSH.type=='clash'){keys[k]=1;
   const mash=(f,map)=>{const i=RUSH.a===f?0:1;if(map.hasOwnProperty(k))RUSH.score[i]++};
   if(PVP){mash(P1,K1);mash(BOT,K2)}else mash(P1,KEY);if(k!='escape')return}
  if((k==' '||(PVP&&k=='q'))&&doChase(P1)){keys[k]=1;return}
  if(PVP&&k=='enter'&&doChase(BOT)){keys[k]=1;return}}
 pressOrig(k)};
const roundOrig=round;round=function(){RUSH=null;ghosts=[];roundOrig();for(const f of [P1,BOT])Object.assign(f,{rushCd:0,dashCd:0,chase:0,airHold:0,airChain:[],airDone:0,lift:null,struckAt:-1e9,clashAt:-1e9})};
const modeOrig=setMode;setMode=function(m){RUSH=null;ghosts=[];modeOrig(m)};

// ---------- HUD ----------
// dash indicator at the top: the bar refills during the cooldown, then turns bright with READY
const DASH_HUD={y:86,h:9}; // sits under the power gauge; raise y to move it down
function dashHud(){if(mode!='play'||ONL.on)return; // dash is not synced online
 const w=Math.max(60,Math.min(170,W/2-266)); // same width as the power gauge in maingame.js
 [P1,BOT].forEach((f,i)=>{if(cpu(f))return;
  const{y,h}=DASH_HUD,x=i?W-176-w:176,left=Math.max(0,f.dashCd||0),k=1-Math.min(1,left/DASH.cd),ready=!left,fill=w*k;
  slant(x-3,y-3,w+6,h+6,4,'#07080e');slant(x,y,w,h,3,'#2a2f40');
  if(fill>4)slant(i?x+w-fill:x,y,fill,h,3,ready?'#8ff0ff':'#3a7f99'); // player 2 fills from the right
  txt(ready?'DASH READY':'DASH '+(left/1000).toFixed(1)+'s',i?x+w:x,y+h+12,9,ready?'#8ff0ff':'#c8ccd8',i?'right':'left')})}
const hudOrig=hud;
hud=function(dt){hudOrig(dt);dashHud();
 if(RUSH&&RUSH.type=='clash'){const[a,b]=RUSH.score,left=RUSH.a.p.x<RUSH.o.p.x,l=left?a:b,r=left?b:a,u=(l+1)/(l+r+2),w=Math.min(340,W*.6),x=W/2-w/2,y=H*.2;
  slant(x-4,y-4,w+8,22,6,'#07080e');slant(x,y,w*u,14,5,'#27a8ff');slant(x+w*u,y,w*(1-u),14,5,'#ff2d46');
  txt(PVP?'CLASH! MASH YOUR ATTACK BUTTONS':'CLASH! MASH J K L',W/2,y-12,11,'#ffd400');return}
 [P1,BOT].forEach((f,i)=>{if(cpu(f)||!f.scr||(ONL.on&&f!==ONL.me()))return;const k=chaseReady(f);
  if(k)txt((i&&!ONL.on?'ENTER':'SPACE')+': FOLLOW UP',f.scr.x,f.scr.gy+34,9,'#8ff0ff')})};

// ---------- move list ----------
const listOrig=moveList;
moveList=function(){listOrig();const f=P1,d=data(f),spell=q=>[...q].join(' ').replace(/I/g,'Y');
 RUSH_KEYS.forEach((q,n)=>mkb('combos',d.rush[n]+' ('+spell(q)+')',()=>playString(f,q)));
 const rows=a=>'<table>'+a.map(([l,r])=>`<tr><td>${l}</td><td>${r}</td></tr>`).join('')+'</table>';
 $('list').innerHTML+='<h3>CHASE COMBOS</h3><p>Land the last hit unblocked. Press Shift just as the attacker reappears to vanish-counter.</p>'+rows(RUSH_KEYS.map((q,n)=>[d.rush[n]+' ('+RUSH_TITLE[RUSH_TYPE[n]].toLowerCase()+')',spell(q)]))+
  '<h3>AIR COMBOS</h3><p>Jump, then attack. J punches, K kicks, L or U slams down and ends the combo. Up to 4 hits per jump. After a launcher press Space to follow the target up.</p>'+rows(AIR_KEYS.map((q,n)=>[['Punch and slam','Juggle and slam','Kick chain'][n],spell(q)]))+
  '<h3>CLASH</h3><p>Strike at the same moment as your opponent. Heavy strikes start a mash contest.</p>'};
// the other player's button presses arrive over the link and are played on their fighter here
ONL.remote=(k,d)=>{const o=ONL.op();if(mode!='play'||R_.ph!='fight'||!o)return;
 if(RUSH&&RUSH.type=='clash'){if(KEY.hasOwnProperty(k))RUSH.score[RUSH.a===o?0:1]++;return}
 if(k==' '){if(!doChase(o))jump(o);return}
 if(KEY.hasOwnProperty(k))attack(o,KEY[k],d===1||d===-1?d:0)};
window.Dash={go:dash,ready:dashReady,CFG:DASH};
window.AirCombat={get rush(){return RUSH},LONG_KEYS,FLOW,SCRIPTS,DATA,RUSH_KEYS,AIR_KEYS,doChase,chaseReady,startRush,CFG:AC_CFG};
moveList();
})();