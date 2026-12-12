// Attack poses, command moves, combos, hit logic, signature moves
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
 flip:[[90,{by:38,ts:.76,tr:24,h1x:-40,h1y:-60,h2x:20,h2y:-60,f1x:-30,f2x:26},0,'io'],[75,{by:-16,ly:58,rz:-75,tr:-20,h1x:-60,h1y:-120,h2x:-20,h2y:-140,f1x:6,f1y:-40,f2x:86,f2y:-168,f2r:-90},'f2'],[90,{ly:100,rz:-205,h1x:-20,h1y:-90,h2x:20,h2y:-90,f1x:-20,f1y:-60,f2x:40,f2y:-80},0,'lin'],[110,{ly:8,by:24,rz:-360,h1x:-50,h1y:-120,h2x:44,h2y:-110,...g0},0,'lin']],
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
const KEY={j:0,k:1,l:2,u:3,o:4,h:5,i:6,p:7},LET='JKLUOHIP';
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
  if(j&&!A.hit[i]){A.hit[i]=1;A.done=1;A.more=A.def.slice(i+1).some(d=>d[2]);if(/^(stomp|elbowdrop|smash|axe|hammer)$/.test(m)&&!f.y){const r=resolve(fr[i+1]),k=f.scr.dir*(r[j[0]+(j[1]||'')+'x']+14);smashGround(f.p.x+(mode=='play'?k:k*.8),f.p.z,m=='smash'||m=='axe'?.55:.7);shake=Math.max(shake,12)}hit(f,fr[i+1],j,m,fr[i])}
  if(A.done&&A.q!=null&&!A.fin&&A.n!='special'){const q=A.q;f.atk=null;start(f,q);return pb}t-=d}
 f.atk=null;return pb}
function start(f,i,cmd){if(i==6&&mode=='play'&&!train){if(f.meter<100)return;f.meter=0}
 f.chain.push(LET[i]);f.ct=700;const seq=f.chain.join(''),sig=SIG[f.style].find(s=>s[1]==seq),n=sig?'finisher':cmd||mv(f,i);
 f.atk={n,def:i==6?[]:frames(sig?sig[2].split(' '):[n]),t:0,hit:{},fin:!!sig};if(i!=6)swingSfx();
 const c=sig?sig[0]:COMBOS[seq]||(cmd&&NAME[cmd]);if(c){f.banner=c.toUpperCase();f.bt=1200}
 if(sig){f.vx=170;beep(520,.16,'sawtooth')}else if(cmd&&/elbow|tackle|dpalm|dropkick|sidekick|abaniko|headbutt/.test(cmd))f.vx=260;
 if(i==6){f.chain=[];beginUlt(f)}}
// i is the button (0-7), dir is 1 toward the opponent, -1 away, 0 neutral
function attack(f,i,dir=0,auto=0){if(ULT&&!auto)return;if(f.stun>0||f.state||f.hp<=0||(f.blk&&mode=='play'))return;
 if(f.y>0){if(f.atk||i>5)return;const n=/kick|knee|sweep|house|dive|axe|flip|stomp|hurricane/.test(mv(f,i))?'dive':'jpunch';f.chain=[];f.atk={n,def:frames([n]),t:0,hit:{}};return}
 const A=f.atk;if(A){if(i!=7&&canChain(f,A,LET[i]))A.q=i;return}f.chain=[];f.ct=0;start(f,i,cmdMove(f,i,dir))}
function canChain(f,A,L){if(A.n=='special'||A.fin||A.n=='throw'||f.chain.length>=7)return false;const seq=f.chain.join('')+L;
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
 if(crit){startCrit(f,o,x,y,ang);return}
 addDaze(f,o,dmg*(big?2.1:1.3));
 burst(x,y,big?'#ff3e8a':'#ffd23f',big,big?['KA-BLAM!','SMASH!','KRAK!'][Math.random()*3|0]:['POW!','BONK!','WHAM!','BOP!'][Math.random()*4|0],ang,o.scr.gy,o.scr.sc);
 shake=big?26:13;freeze=big?150:80;punch=big?.09:.035;if(big){flash=.6;if(Math.random()<.25)say('criticalcomment')}sfx(big?'heavyhit':'hit')||beep(big?120:210,big?.28:.13);
 if(o.hp<=0){freeze=420;flash=1;punch=.18}}
// ---------- signature moves: each style has its own choreography ----------
// beat: d time, p pose, g gap to opponent, s depth offset, y own height, oy opponent height,
// h hit weight (3 = finisher), j limb, big limb size, charge limb, blur afterimages, hide vanish
let ULT=null,LINES=0;const STOP=850;
const B=(d,p,o)=>({d,p,...o});
const wind=m=>SEQ[m][0][1],strikeOf=m=>[...SEQ[m]].reverse().find(a=>a[2]);
const HIT=(m,h,o={},a=80,b=50)=>[B(a,wind(m)),B(b,strikeOf(m)[1],{h,j:strikeOf(m)[2].replace('!',''),...o})];
const COCK={by:24,tr:-34,ts:.84,hx:-16,bx:-24,h1x:54,h1y:-112,h2x:-86,h2y:-96,h2r:30,f1x:-56,f2x:48},
 BLAST={by:10,bx:48,tr:32,ts:1.12,hx:24,h1x:-58,h1y:-96,h2x:148,h2y:-112,f1x:-62,f2x:66},
 DUCKL={by:42,tr:36,hx:18,hr:14,h1x:30,h1y:-100,h2x:44,h2y:-96,f1x:-48,f2x:40},
 DUCKR={by:28,tr:-18,hx:-22,hr:-16,h1x:-2,h1y:-118,h2x:24,h2y:-114,f1x:-34,f2x:50},
 HOOK1={by:22,bx:22,tr:28,hx:14,h1x:124,h1y:-118,h1r:20,h2x:16,h2y:-122,f1x:-34,f2x:46},
 HOOK2={by:22,bx:16,tr:-6,h1x:18,h1y:-122,h2x:122,h2y:-120,h2r:-20,f1x:-46,f2x:36},
 PALMS={by:22,bx:34,tr:20,hx:12,h1x:118,h1y:-86,h1r:-90,h2x:128,h2y:-132,h2r:-90,f1x:-60,f2x:56},
 GATHER={by:30,tr:-14,bx:-16,h1x:-62,h1y:-92,h2x:-40,h2y:-84,f1x:-56,f2x:50},
 LIFT={by:-6,tr:-6,h1x:-4,h1y:-196,h2x:40,h2y:-200,f1x:-40,f2x:36},
 SPIN=(fl,y)=>({fl,by:-8,tr:-22,h1x:-66,h1y:-122,h2x:30,h2y:-130,f1x:-18,f1y:-y,f2x:104,f2y:-92,f2r:-12}),
 FLY={by:-10,tr:62,hx:18,h1x:96,h1y:-110,h2x:110,h2y:-90,f1x:-80,f1y:-60,f2x:-60,f2y:-30};
const SIGNATURE={
 // Dempsey roll: figure-eight weave, hooks that speed up, one huge finishing punch
 boxer:()=>{const L=[B(220,DUCKL,{g:160,s:0})];for(let i=0;i<4;i++)L.push(B(170-i*14,i%2?DUCKR:DUCKL,{g:140-i*18,s:i%2?55:-55,blur:1}));
  for(let i=0;i<8;i++){const d=Math.max(55,125-i*11),side=i%2;L.push(B(d,side?DUCKR:DUCKL,{g:82,s:side?42:-42,blur:1}),B(50,side?HOOK2:HOOK1,{g:72,s:side?-14:14,h:1,j:side?'h2':'h1',blur:1}))}
  L.push(B(140,DUCKL,{g:90,s:0}),B(520,COCK,{g:112,charge:'h2'}),B(65,BLAST,{g:74,h:3,j:'h2',big:2.6}));return L},
 brawler:()=>[...HIT('tackle',2,{g:70,blur:1},200,110),...HIT('headbutt',2,{g:62},150,60),...HIT('bodyblow',2),B(180,COCK,{g:100}),B(110,Sm[0][1],{charge:'h2'}),B(110,{fl:-1,...COCK}),B(110,Sm[0][1],{charge:'h2'}),B(220,COCK,{g:96,charge:'h2'}),B(70,Sm[1][1],{g:66,h:3,j:'h2',big:2.8,down:1,crack:1})],
 karate:()=>[B(500,{by:22,h1x:-6,h1y:-86,h2x:30,h2y:-90,f1x:-50,f2x:46},{g:240}),B(130,wind('chop'),{g:200}),B(90,strikeOf('chop')[1],{g:80,h:1,j:'h2',blur:1}),...HIT('sidekick',2,{g:96},140,60),B(650,COCK,{g:96,charge:'h2'}),B(55,BLAST,{g:66,h:3,j:'h2',big:2.2})],
 muay:()=>{const L=[B(200,Kn[0][1],{g:60,blur:1})];for(let i=0;i<3;i++)L.push(B(150,Kn[0][1],{g:62,oy:0}),B(60,Kn[1][1],{g:52,h:2,j:'f2',oy:22}));L.push(B(200,{by:30,ts:.74,tr:16,...base},{g:70,oy:0}),B(300,{tr:-14,h1x:-30,h1y:-150,h2x:10,h2y:-214,f1x:-20,f1y:-50,f2x:40,f2y:-80},{y:230,g:90,charge:'h2'}),B(110,{tr:40,hx:18,h1x:-40,h1y:-90,h2x:70,h2y:-86,f1x:-40,f1y:-40,f2y:-20},{y:60,g:40,h:3,j:'h2',big:2.2,down:1,crack:1}),B(160,Ed[1][1],{y:0}));return L},
 capoeira:()=>{const L=[B(240,{by:30,tr:20,h1x:-40,h1y:-40,h2x:40,h2y:-110,f1x:-50,f2x:40},{g:140,s:-60,blur:1}),B(240,DUCKR,{g:130,s:60,blur:1})];[[96,50],[40,80],[-96,0],[-40,-80],[96,-30]].forEach(([g0,s0])=>L.push(B(150,SPIN(-1,20),{g:g0,s:s0,y:20,blur:1}),B(60,SPIN(1,24),{h:1,j:'f2',blur:1})));
  L.push(B(260,{by:44,tr:30,h1x:-30,h1y:-8,h2x:30,h2y:-12,f1x:-50,f2x:20},{g:110,s:0,y:0,charge:'f2'}),B(190,Fl[0][1],{charge:'f2'}),B(80,Fl[1][1],{g:70,y:40,h:3,j:'f2',big:2.4,vy:1100}),B(200,SPIN(-1,20),{y:90}));return L},
 drunken:()=>[B(300,{tr:-34,hr:-30,h1x:-60,h1y:-60,h2x:40,h2y:-170,...base},{g:150,s:-40}),B(260,{tr:30,hr:30,h1x:30,h1y:-50,h2x:60,h2y:-40,...base},{g:110,s:40,blur:1}),...HIT('headbutt',2,{g:60,s:0},130,60),B(320,MOVE.ko(),{g:90}),...HIT('uppercut',2,{g:58,oy:60},180,60),...HIT('backfist',2,{g:60,oy:10},160,60),B(600,{by:20,tr:-44,hx:-26,hr:-40,h1x:-80,h1y:-90,h2x:-60,h2y:-80,...base},{g:150,oy:0,charge:'h'}),B(130,{bx:30,tr:70,hx:60,hr:40,h1x:-70,h1y:-90,h2x:-50,h2y:-90,f1x:-70,f1y:-40,f2x:-40,f2y:-20},{g:52,y:30,h:3,j:'h',big:2,blur:1})],
 cocky:()=>[B(420,{fl:-1,tr:-12,h1x:-20,h1y:-170,h2x:50,h2y:-180,...base},{g:150}),B(300,{fl:1,tr:10,h1x:-60,h1y:-90,h2x:70,h2y:-150,h2r:-90,f1x:-50,f2x:20,f2y:-50}),...HIT('slash',1,{g:76,blur:1}),...HIT('backfist',1),...HIT('uppercut',2,{oy:170},150,70),B(220,{ts:.8,by:30,...base}),B(240,{tr:-20,h1x:-40,h1y:-120,h2x:-4,h2y:-210,f1y:-50,f2y:-60},{y:230,g:60,oy:170,charge:'h2'}),B(90,{tr:34,h1x:-40,h1y:-130,h2x:90,h2y:-70,h2r:60,f1y:-30,f2y:-20},{y:140,h:3,j:'h2',big:2.5,down:1,crack:1}),B(380,{tr:-14,hr:-18,h1x:-40,h1y:-70,h2x:56,h2y:-160,...base},{y:0,g:90})],
 taekwondo:()=>[B(180,{tr:-8,by:-6,h1x:-20,h1y:-90,h2x:40,h2y:-100,f1y:-14,f2y:-10},{g:150}),...HIT('sidekick',2,{g:100,blur:1},160,60),...HIT('roundhouse',2,{g:90}),...HIT('axe',2,{g:88},120,60),B(260,{by:36,ts:.76,tr:20,...base},{g:120,charge:'f2'}),B(130,SPIN(-1,30),{y:80,g:100,charge:'f2',blur:1}),B(110,SPIN(1,40),{y:130,g:92,blur:1}),B(110,SPIN(-1,50),{y:150,g:88,blur:1}),B(80,SPIN(1,50),{y:96,g:84,h:3,j:'f2',big:2.6,blur:1}),B(240,SPIN(1,10),{y:0})],
 kungfu:()=>[B(360,{by:26,h1x:-60,h1y:-170,h2x:80,h2y:-110,h2r:-80,f1x:-60,f2x:52},{g:140,s:-40}),B(300,{fl:-1,by:26,h1x:-50,h1y:-100,h2x:60,h2y:-180,f1x:-56,f2x:56},{s:40,blur:1}),...HIT('chop',1,{g:78,s:0,blur:1}),...HIT('palm',2),...HIT('sidekick',2,{g:94}),B(700,GATHER,{g:150,charge:'h2'}),B(80,PALMS,{g:76,h:3,j:'h2',big:2.7,wave:1,blur:1})],
 arnis:()=>{const L=[B(240,{by:16,h1x:20,h1y:-190,h1r:-90,h2x:50,h2y:-190,h2r:-90,...base},{g:130})];const X=[[Sl[2][1],'h2'],[Bf[1][1],'h1'],[Ab[1][1],'h2'],[Cr[1][1],'h1']];for(let i=0;i<10;i++){const [p,j]=X[i%4];L.push(B(Math.max(45,100-i*7),i%2?Sl[0][1]:Ab[0][1],{g:84,s:i%2?22:-22}),B(45,p,{g:74,h:1,j,blur:1}))}
  L.push(B(200,GATHER,{g:130,s:0}),B(480,Sm[0][1],{g:120,charge:'h2'}),B(70,Sm[1][1],{g:70,h:3,j:'h2',big:2,down:1,crack:1,blur:1}));return L},
 wrestler:()=>[B(220,Th[0][1],{g:56,blur:1}),B(120,Th[1][1],{g:46,h:2,j:'h2'}),B(360,{by:30,ts:.8,tr:16,h1x:70,h1y:-90,h2x:84,h2y:-86,...base},{g:36}),B(260,LIFT,{g:18,oy:150}),B(400,{...LIFT,tr:-16},{charge:'h2'}),B(320,LIFT,{y:220,oy:370,blur:1}),B(120,{by:36,tr:44,hx:18,h1x:80,h1y:-60,h2x:96,h2y:-54,...base},{y:0,oy:10,g:44,h:3,j:'h2',down:1,crack:2,blur:1})],
 sumo:()=>[B(260,{by:20,tr:-14,f1x:-50,f2x:56,f2y:-150,h1x:-60,h1y:-90,h2x:60,h2y:-90},{g:170}),B(100,Sp[1][1],{crack:1,h:1,j:'f2'}),B(260,{by:20,tr:14,f2x:50,f1x:-56,f1y:-150,h1x:-60,h1y:-90,h2x:60,h2y:-90}),B(100,{by:34,h1x:-40,h1y:-70,h2x:50,h2y:-70,f1x:-58,f2x:56},{crack:1,h:1,j:'f1'}),B(200,{by:30,tr:34,h1x:-20,h1y:-60,h2x:50,h2y:-60,...base}),...HIT('tackle',2,{g:66,blur:1},150,120),B(130,Pm[1][1],{g:76,h:1,j:'h2'}),B(560,GATHER,{g:110,charge:'h2'}),B(80,PALMS,{g:70,h:3,j:'h2',big:3,blur:1})],
 ninja:()=>{const L=[B(300,{by:34,tr:26,h1x:20,h1y:-110,h2x:36,h2y:-110,h2r:-90,f1x:-50,f2x:40},{g:150}),B(140,Sl[0][1],{hide:1})];[[80,-30,0],[-80,30,0],[70,40,0],[-70,-40,0],[30,0,130],[-80,0,40]].forEach(([g0,s0,y],i)=>L.push(B(90,Sl[0][1],{g:g0,s:s0,y,hide:1}),B(60,i%2?Cl[1][1]:Sl[2][1],{h:1,j:'h2',blur:1})));
  L.push(B(160,Sl[0][1],{hide:1,g:40,s:0,y:260,oy:0}),B(420,Sm[0][1],{charge:'h2'}),B(80,Sm[1][1],{y:20,g:56,h:3,j:'h2',big:2.2,down:1,crack:1,blur:1}));return L},
 kickbox:()=>[...HIT('jab',1,{g:100}),...HIT('cross',1,{g:90}),...HIT('sweep',2,{g:96},130,60),...HIT('bodyblow',2,{g:74}),...HIT('sweep',2,{g:96},130,60),...HIT('knee',2,{g:56},150,60),B(180,{by:10,h1x:20,h1y:-136,h2x:48,h2y:-132,...base},{g:140}),B(480,{by:26,tr:14,fl:-1,h1x:10,h1y:-120,h2x:40,h2y:-120,f1x:-40,f2x:-30,f2y:-20},{charge:'f2'}),B(70,{fl:1,by:-12,tr:-38,hx:-16,h1x:-80,h1y:-110,h2x:-30,h2y:-90,f1x:-20,f2x:118,f2y:-170,f2r:-50},{g:80,h:3,j:'f2',big:2.5,blur:1})],
 wingchun:()=>{const L=[B(260,{by:14,h1x:40,h1y:-112,h2x:70,h2y:-120,h2r:-60,f1x:-28,f2x:22},{g:130})];for(let i=0;i<14;i++){const j=i%2?'h1':'h2';L.push(B(Math.max(34,70-i*4),j=='h2'?HOOK2:HOOK1,{g:92-i*1.5,h:1,j,blur:i>6?1:0}))}
  L.push(B(750,{by:20,tr:-2,h1x:-10,h1y:-100,h2x:88,h2y:-114,h2r:-30,f1x:-32,f2x:28},{g:96,charge:'h2'}),B(45,{by:18,bx:24,tr:14,hx:10,h1x:-40,h1y:-100,h2x:122,h2y:-114,f1x:-38,f2x:44},{g:68,h:3,j:'h2',big:2.2,wave:1}));return L},
 lucha:()=>[B(280,{fl:-1,tr:24,h1x:-30,h1y:-110,h2x:50,h2y:-110,...base},{g:260,blur:1}),B(220,Cl[0][1],{g:200}),B(150,Cl[1][1],{g:70,h:2,j:'h2',blur:1}),B(260,MOVE.run({c:0}),{g:-150,blur:1}),...HIT('dropkick',2,{g:90,y:30},200,110),B(220,{by:30,ts:.76,...base},{y:0,g:190}),B(320,{tr:-10,h1x:-70,h1y:-200,h2x:70,h2y:-200,f1x:-30,f1y:-20,f2x:30,f2y:-20},{y:280,g:130,charge:'h2'}),B(220,FLY,{y:34,g:26,h:3,j:'h2',big:1.8,down:1,crack:2,blur:1})]};
// name, theme color, finisher effect
const SPECIAL={brawler:['Jeepney Crash','#ffcf3a'],boxer:['Dempsey Roll','#ff3b30'],karate:['Great Wave Chop','#39c6ff'],muay:['Burning Elbow','#ff7a18'],capoeira:['Samba Cyclone','#3ddc84'],drunken:['Fireworks Headbutt','#ff5fd2'],cocky:['Final Encore','#d58bff'],taekwondo:['Thunder 540','#7fe3ff'],kungfu:['Golden Dragon Palm','#ffd23f'],arnis:['Sinawali Cross','#ffb347'],wrestler:['Volcano Bomb','#ff4a1c'],sumo:['Heaven Palm','#ffe9b0'],ninja:['Blood Moon Cut','#ff2d55'],kickbox:['Comet Kick','#ffa62b'],wingchun:['Glass Breaker Inch','#bff4ff'],lucha:['Fiesta Plancha','#ffd400']};
for(const k in SPECIAL)ST[k].sp=SPECIAL[k][0];
function beginUlt(f){const o=f.opp,beats=SIGNATURE[f.style]();beats.push(B(760,beats[beats.length-1].p,{}));SFX=null;PROJ=null;
 let sum=0;for(const b of beats)if(b.h&&b.h<3)sum+=b.h;
 f.y=f.vy=f.sq=f.vx=0;f.state='';f.auto=[];
 ULT={f,t:0,i:0,bt:0,beats,sum,dir:f.scr.dir,hist:[],stance:full(ST[f.style].idle(0)),from:full(ST[f.style].idle(0)),v:{g:200,s:0,y:0,oy:0}};
 if(o){const dir=o.p.x<f.p.x?-1:1,r=Math.hypot(o.p.x,o.p.z);if(r>220){o.p.x*=220/r;o.p.z*=220/r}
  Object.assign(ULT,{dir,v:{g:Math.max(70,Math.min(280,Math.abs(o.p.x-f.p.x))),s:f.p.z-o.p.z,y:0,oy:o.y}});f.fv={x:dir,z:0};o.fv={x:-dir,z:0};
  Object.assign(o,{atk:null,auto:[],state:'',cc:null,dizzy:0,stun:0,vx:0,vy:0,sq:0,mv:0,ss:0,run:0,cn:0,cdmg:0});f.cn=f.cdmg=0;ULT.cpu=!train&&!PVP&&(o.bot||WATCH||mode=='title');if(ULT.cpu)o.blk=Math.random()<.2?1:0}
 ULT.v0={...ULT.v};beep(300,.7,'sawtooth');say('specialcomment',1)}
function endUlt(){const f=ULT.f;ULT=null;f.atk=null;f.big=null;f.alpha=0;f.state='';f.air=0;if(f.y>0){f.y=Math.max(1,f.y);f.vy=-100}}
function ultStrike(b){const U=ULT,f=U.f,o=f.opp,fin=b.h==3,S=f.scr,P0=resolve(full(b.p)),jx=P0[b.j+'x'],jy=P0[b.j+'y']-U.v.y;
 let x=S.x+S.dir*jx*S.sc,y=S.gy+jy*S.sc;if(o){x=o.scr.x-S.dir*14*o.scr.sc;y=o.scr.gy-(80+o.y)*o.scr.sc}
 if(o&&o.blk&&!U.landed){burst(x,y,'#5ef2ff',1,'BLOCK',S.dir>0?0:Math.PI,o.scr.gy,o.scr.sc);o.hp=Math.max(1,o.hp-4);o.vx=-320;freeze=120;shake=14;sfx('block')||beep(700,.2);PROJ=null;endUlt();return}
 U.landed=1;
 if(o){const mult=.85+ST[f.style].pow*.05,d=fin?22*mult:14*mult*b.h/U.sum;f.cn++;f.cdmg=Math.round((U.total=(U.total||0)+d));o.hp=Math.max(fin?0:1,o.hp-d);o.hurt=fin?220:90}
 if(!fin){burst(x,y,'#ffd23f',0,'',(S.dir>0?0:Math.PI)+(Math.random()-.5)*1.4,o?o.scr.gy:S.gy,o?o.scr.sc:S.sc);shake=b.h>1?14:7;freeze=b.h>1?70:22;sfx(b.h>1?'heavyhit':'hit')||beep(b.h>1?150:230+(f.cn%6)*30,.09);return}
 U.done=1;const sc=o?o.scr:S;SFX={style:f.style,t:0,x,y,gy:o?o.scr.gy:S.gy,u:Math.max(.7,Math.min(1.5,sc.sc)),d:S.dir};burst(x,y,SPECIAL[f.style][1],1,ST[f.style].sp.toUpperCase()+'!');burst(x,y,'#ffd23f',1,'');fx.push({t:'ring',x,y,r:330,col:'#fff',l:1,life:520});
 if(b.wave)for(let i=1;i<4;i++)fx.push({t:'ring',x:x+S.dir*i*60,y,r:70+i*45,col:'#ffe29a',l:1,life:380+i*90});
 shake=46;freeze=430;flash=1;punch=.22;LINES=520;sfx('crit');sfx('special')||(beep(60,.8,'sawtooth'),setTimeout(()=>beep(110,.4,'square'),90));
 if(o){o.heavy=1;o.stun=700;o.state=b.down?'slam':'air';o.vy=b.down?(o.y>30?-1700:420):(b.vy||680);o.y=Math.max(2,o.y);o.air=0;o.vx=b.down?-120:-720}}
function ultStep(dt){const U=ULT,f=U.f,o=f.opp,s=dt/1000;U.t+=dt;f.c+=s;if(PROJ&&PROJ.U===U)PROJ.t+=dt;
 aura(f,U.t<STOP?3:Math.random()<.5?1:0);
 if(U.t<STOP){spring(f,resolve(U.stance),s);if(o){if(!U.cpu&&(o==P1||(PVP&&o==BOT))){const held=!!(o==P1?keys.shift:keys.shiftr);if(!held)U.ready=1;else if(U.ready)U.guard=1;o.blk=U.guard?1:0}spring(o,resolve(o.pose()),s)}
  if(o){f.p.x+=(o.p.x-U.dir*U.v.g-f.p.x)*Math.min(1,dt/120);f.p.z+=(o.p.z-f.p.z)*Math.min(1,dt/120);U.v.s=U.v0.s=f.p.z-o.p.z}return}
 const b=U.beats[U.i];U.bt+=dt;const u=Math.min(1,U.bt/b.d),e=ease(u),pose=full(b.p),now={};KEYS.forEach(k=>now[k]=U.from[k]+(pose[k]-U.from[k])*e);if(b.pc)now.by+=Math.sin(U.bt/38)*u*3;if(b.pc||b.proj)projBeat(U,b,u);
 for(const k of ['g','s','y','oy'])U.v[k]=U.v0[k]+((b[k]??U.v0[k])-U.v0[k])*e;
 U.blur=b.blur;f.y=U.v.y;f.alpha=b.hide?.07:0;f.big=b.big?{j:b.j,k:b.big}:null;
 if(b.d>200&&!b.charge&&U.i==U.beats.length-1)f.big=null;
 if(o){f.p={x:o.p.x-U.dir*U.v.g,z:o.p.z+U.v.s};
  if(!U.done){o.y=U.v.oy;o.state=o.y>8?'air':'';o.vy=o.y>8?650:0;o.stun=U.landed&&!o.blk?120:0;o.hurt-=dt;o.c+=s;spring(o,resolve(o.pose()),s)}
  else{if(o==P1||(PVP&&o==BOT)){o.iv=[0,0];o.blk=0}o.mv=o.ss=0;o.step(dt,f)}}
 spring(f,resolve(now),s);
 if(b.charge){const S=f.scr,P0=resolve(now),x=S.x+S.dir*P0[b.charge+'x']*S.sc,y=S.gy+(P0[b.charge+'y']-f.y)*S.sc;f.big={j:b.charge,k:1+u*.9};for(let i=0;i<3;i++){const a=Math.random()*7,r=50+Math.random()*70;fx.push({t:'s',x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:-Math.cos(a)*r*4,vy:-Math.sin(a)*r*4,col:pickC([SPECIAL[f.style][1],SPECIAL[f.style][1],'#fff']),l:1,life:230})}}
 U.hist.push({X:{...f.X},p:{x:f.p.x+OFF.x,z:f.p.z+OFF.z},y:f.y});if(U.hist.length>20)U.hist.shift();
 if(u<1)return;
 if(b.crack&&mode=='play'){smashGround((o||f).p.x,(o||f).p.z,b.crack>1?1.15:.75);shake=Math.max(shake,22)}
 if(b.h){ultStrike(b);if(ULT!==U)return}
 U.from=now;U.v0={...U.v};U.bt=0;if(++U.i>=U.beats.length)endUlt()}
// short afterimages on the fast beats only
function clones(){const U=ULT;if(!U||!U.blur)return[];const f=U.f,o=f.opp;
 return[3,2,1].map(i=>{const h=U.hist[Math.max(0,U.hist.length-1-i*3)];if(!h)return null;const q=Object.create(f);Object.assign(q,{p:h.p,X:h.X,y:h.y,state:'',big:null,ghost:.5-i*.12,trail:{h1:[],h2:[],f1:[],f2:[]},scr:o?{...proj(h.p.x,h.p.z),dir:f.scr.dir}:{x:W/2-i*30,gy:GY,sc:1.9,dir:1,d:0}});return q}).filter(Boolean)}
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
 qigong:{n:'Qigong',pow:4,spd:3,sp:'Azure Wave Cannon',sq:'palm chop qiwave',
  idle:s=>{const b=Math.sin(s*2.2);return{by:18+b*2,tr:-3,hx:2,h1x:26,h1y:-100+b*5,h1r:-40,h2x:54,h2y:-104-b*5,h2r:-70,f1x:-52,f2x:48}},
  block:{by:22,tr:-6,h1x:38,h1y:-128,h1r:-80,h2x:46,h2y:-120,h2r:-80,f1x:-50,f2x:44}},
 solar:{n:'Solar Fist',pow:4,spd:4,sp:'Sunspear Beam',sq:'jab cross roundhouse qiwave',
  idle:s=>{const b=Math.sin(s*3.2);return{by:10+b*3,tr:4,h1x:34,h1y:-134+b*4,h1r:-80,h2x:60,h2y:-142-b*4,h2r:-90,f1x:-40,f2x:36+b*4}},
  block:{by:14,tr:2,h1x:36,h1y:-146,h1r:-90,h2x:52,h2y:-140,h2r:-90,f1x:-40,f2x:34}},
 storm:{n:'Storm Fist',pow:3,spd:5,sp:'Skybreaker Bolt',sq:'jab chop sidekick hurricane',
  idle:s=>{const j=Math.sin(s*31)*2,b=Math.abs(Math.sin(s*5));return{by:8-b*5,tr:8,h1x:24+j,h1y:-130,h2x:50-j,h2y:-126,h2r:-30,f1x:-36,f1y:-b*8,f2x:34}},
  block:{by:14,tr:10,h1x:30,h1y:-140,h1r:-70,h2x:44,h2y:-130,h2r:-90,f1x:-36,f2x:32}},
 ember:{n:'Ember Kenpo',pow:5,spd:3,sp:'Phoenix Cannon',sq:'cross axe uppercut qiwave',
  idle:s=>{const b=Math.abs(Math.sin(s*4.5));return{by:12-b*8,tr:12,hx:4,h1x:16,h1y:-120+b*3,h2x:58,h2y:-124,h2r:-40,f1x:-42,f2x:40,f2y:-b*6}},
  block:{by:18,tr:14,h1x:34,h1y:-130,h1r:-90,h2x:44,h2y:-128,h2r:-90,f1x:-42,f2x:38}},
 void:{n:'Void Step',pow:4,spd:4,sp:'Eclipse Collapse',sq:'slash palm sweep qiwave',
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
// 3. signature choreography (the energy finishers)
// ============================================================
const QSTANCE={by:26,tr:-6,h1x:-20,h1y:-96,h2x:40,h2y:-100,f1x:-52,f2x:48},
 JUMPBACK={by:-14,tr:-24,hx:-8,hr:-12,h1x:-44,h1y:-120,h2x:34,h2y:-126,f1x:-24,f1y:-54,f2x:44,f2y:-42},
 QCHARGE={by:34,tr:-18,bx:-22,hx:-8,h1x:-66,h1y:-100,h1r:-60,h2x:-44,h2y:-96,h2r:-60,f1x:-60,f2x:54},
 QPUSH={by:20,bx:46,tr:24,ts:1.1,hx:18,h1x:96,h1y:-128,h1r:-90,h2x:112,h2y:-132,h2r:-90,f1x:-66,f2x:62},
 SUNUP={by:-6,tr:-10,ts:1.08,h1x:-6,h1y:-200,h1r:-90,h2x:34,h2y:-206,h2r:-90,f1x:-44,f2x:40},
 SUNTHRUST={by:22,bx:36,tr:30,ts:.9,hx:18,h1x:-60,h1y:-120,h1r:-40,h2x:108,h2y:-140,h2r:-40,f1x:-64,f2x:60},
 SKYCALL={by:4,tr:-14,hx:-6,h1x:26,h1y:-112,h2x:12,h2y:-236,h2r:-90,f1x:-40,f2x:34},
 SKYDROP={by:24,bx:30,tr:36,hx:16,h1x:20,h1y:-110,h2x:118,h2y:-132,h2r:-70,f1x:-50,f2x:52},
 VOIDOPEN={by:14,tr:-6,h1x:70,h1y:-134,h1r:-90,h2x:84,h2y:-150,h2r:-90,f1x:-52,f2x:46},
 VOIDPUSH={by:20,bx:30,tr:22,hx:14,h1x:90,h1y:-128,h1r:-90,h2x:108,h2y:-130,h2r:-90,f1x:-60,f2x:56};
// every energy finisher follows the same choreography: hit, leap back to range, gather energy in the hands (pc), release it (proj) and it flies across the stage to land (h:3)
Object.assign(SIGNATURE,{
 // palm strikes, back-flip to range, cup both hands at the hip while a blue sphere grows, then push out a beam
 qigong:()=>[B(380,QSTANCE,{g:200}),...HIT('palm',1,{g:90,blur:1},110,50),...HIT('chop',1,{g:88}),...HIT('dpalm',2,{g:84}),
  B(150,JUMPBACK,{y:90,g:150,blur:1}),B(210,JUMPBACK,{y:80,g:300,blur:1}),B(170,QCHARGE,{y:0,g:300}),
  B(1000,QCHARGE,{g:300,pc:1}),B(340,QPUSH,{g:300,proj:1,h:3,j:'h2'})],
 // raises a sun overhead and throws it like a spear
 solar:()=>[B(380,SUNUP,{g:200}),...HIT('jab',1,{g:90,blur:1}),...HIT('cross',1),...HIT('roundhouse',2,{g:92}),
  B(150,JUMPBACK,{y:90,g:150,blur:1}),B(210,JUMPBACK,{y:80,g:300,blur:1}),B(150,{by:8,tr:-6,...base},{y:0,g:300}),
  B(900,SUNUP,{g:300,pc:1}),B(240,SUNTHRUST,{g:300,proj:1,h:3,j:'h2'})],
 // vanishes to long range, calls static into a raised hand, and a bolt crosses the stage
 storm:()=>[B(300,{by:24,tr:-10,h1x:30,h1y:-120,h2x:46,h2y:-120,...base},{g:150}),...HIT('jab',1,{g:80,blur:1}),...HIT('chop',1),...HIT('sidekick',2,{g:94}),...HIT('hurricane',2,{g:90},140,60),
  B(90,{by:14,tr:-6,...base},{hide:1,g:300}),B(900,SKYCALL,{g:300,pc:1}),B(260,SKYDROP,{g:300,proj:1,h:3,j:'h2',down:1,crack:2})],
 // gathers fire in the back hand, then throws a flying fireball
 ember:()=>[B(300,COCK,{g:170}),...HIT('cross',1,{g:90,blur:1}),...HIT('axe',2,{g:88},120,60),...HIT('elbow',2,{g:70}),
  B(150,JUMPBACK,{y:70,g:200,blur:1}),B(200,JUMPBACK,{y:60,g:240,blur:1}),B(160,COCK,{y:0,g:240}),
  B(700,COCK,{g:240,pc:1}),B(320,BLAST,{g:240,proj:1,h:3,j:'h2'})],
 // blinks around the target, opens both hands, and throws a dark sphere that collapses on the target
 void:()=>{const L=[B(320,{by:28,tr:10,h1x:-40,h1y:-130,h2x:30,h2y:-70,...base},{g:170}),B(130,Sl[0][1],{hide:1,g:70,s:-60})];
  [[80,-30],[-80,30],[60,50],[-70,-40]].forEach(([g0,s0],i)=>L.push(B(90,Sl[0][1],{g:g0,s:s0,hide:1}),B(60,i%2?Pm[1][1]:Sl[2][1],{h:1,j:'h2',blur:1})));
  L.push(B(120,Sl[0][1],{hide:1,g:300,s:0}),B(800,VOIDOPEN,{g:300,pc:1}),B(560,VOIDPUSH,{g:300,proj:1,hold:460}),B(460,VOIDPUSH,{g:300,h:3,j:'h2',down:1,crack:2}));return L}});

// theme colour, used for the aura, impact burst and floor light
Object.assign(SPECIAL,{qigong:['Azure Wave Cannon','#39a8ff'],solar:['Sunspear Beam','#ffd23f'],storm:['Skybreaker Bolt','#b9a8ff'],ember:['Phoenix Cannon','#ff6a1e'],void:['Eclipse Collapse','#a45cff']});
for(const k in NEWMS)ST[k].sp=SPECIAL[k][0];

// ============================================================
// 5. roster: name, style, skin, shirt, trim, gloves, shoes, hair, hair style
// ============================================================
CAST.push(
 ['Mang Dagat','qigong','#c98a5c','#1f5fd0','#eaffff','#c98a5c','#222','#e8e8e8','beard'],
 ['Araw','solar','#e8a878','#f2b01e','#fff4c0','#e8a878','#8f2a1f','#3a1f12','spiky'],
 ['Bagyo','storm','#b9784a','#3a2f8f','#b9a8ff','#3a2f8f','#111','#1b1035','band'],
 ['Apoy','ember','#d99a6c','#c02a10','#ffcf3a','#ffcf3a','#3a1208','#1b1035','pony'],
 ['Hungkag','void','#c9a58a','#1b1230','#a45cff','#1b1230','#111','#a45cff','ninja']);
try{castCache=null}catch(e){}
})();
