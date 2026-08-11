'use strict';

const ENGINE = window.LinkFiveEngine;
if (!ENGINE) throw new Error('Link Five engine failed to load.');
const { WILD, shuffle: shuffleCore, generateBoard: generateBoardCore, registerSequences: registerSequencesCore, protectedIndices: protectedIndicesCore, targetIndices: targetIndicesCore, chooseTimeoutCard } = ENGINE;

const LANGS={en:'EN',zh:'中文',ja:'日本語'};
const storage={
 getItem(key){try{return window.localStorage.getItem(key)}catch(e){return null}},
 setItem(key,value){try{window.localStorage.setItem(key,value)}catch(e){}}
};
let lang=storage.getItem('linkFiveLang')||'zh';
let muted=storage.getItem('linkFiveMuted')==='1';
document.documentElement.lang=lang==='zh'?'zh-CN':lang==='ja'?'ja':'en';

const T={
 en:{menuTag:'A local two-player strategy card game',classic:'Classic Mode',competitive:'Competitive Mode',classicDesc:'11×11 · 39 icons × 3 · 4 wild corners',competitiveDesc:'9×9 · 38 random icons × 2 · 5 wild spaces',rules:'How to Play',startClassic:'Start Classic',startCompetitive:'Start Competitive',back:'Back',newGame:'New Game',confirm:'Confirm',playAgain:'Play Again',review:'Review Board',mainMenu:'Main Menu',red:'Red Player',blue:'Blue Player',select:'{player}: select a card',pass:'Pass to {player}',turn:'Turn {n}',time:'Time',deck:'Deck',hand:'{player} hand',matchComplete:'Match complete',boardLocked:'The board is locked for review',replace:'Replace Dead Card',deadUsed:'Dead-card replacement used this turn',choose:'Choose a card',normalTarget:'{card}: {n} matching position(s)',dead:'{card} is dead — replace it to continue',seedTarget:'{card}: choose any of {n} empty tiles',seedNone:'Wild Seed has no legal target',crowTarget:'{card}: remove one of {n} opponent pieces',crowNone:'Mischief Crow has no opponent piece to remove',selectFirst:'Select a card first',normalInvalid:'Choose an empty tile with the matching farm icon',seedInvalid:'Wild Seed can only use an empty ordinary tile',crowInvalid:'Mischief Crow can only remove an unprotected opponent piece',crowRemoved:'Crow removed one {player} piece',played:'Played {card}',line:'{player} completed line {n} of 2',winner:'{player} completed two lines of five!',wins:'{player} wins!',twoLines:'Two completed lines of five',pieceCount:'{player} has {n} piece(s) on the board',onlyCurrent:'Only the current player can reveal their pieces',timeoutNoCard:'Time expired. No card was available, so the turn passed.',timeoutNoPlayable:'Time expired. {n} dead card(s) were discarded and replaced, but no legal action was available. The turn passed.',timeoutPlayed:'Time expired. {card} was played automatically.',timeoutCrow:'Time expired. Mischief Crow was played automatically.',timeoutDeadPlay:'Time expired. {n} dead card(s) were discarded and replaced, then {card} was played automatically.',timeoutDeadCrow:'Time expired. {n} dead card(s) were discarded and replaced, then Mischief Crow was played automatically.',replaced:'Replaced {card}. Choose a card and continue.',alreadySwap:'You already replaced one dead card this turn',hasTarget:'This card still has a legal target',rulesTitle:'How to Play',rule1:'Complete two separate lines of five horizontally, vertically, or diagonally. The two lines may share no more than one piece.',rule2:'The board uses the active farm icons. Each icon appears the configured number of times, and identical icons never touch. Play a matching card to occupy one empty copy.',rule3:'There are four Wild Seeds in the deck. Play one to place your piece on any empty ordinary tile.',rule4:'There are four Mischief Crows in the deck. Play one to remove an unprotected opponent piece; your turn then ends immediately.',rule5:'Once a line of five is completed, every piece in that line is protected. Mischief Crow cannot remove a protected piece.',rule6:'During normal play, you may replace one dead card per turn and continue. At 0:00, dead cards are discarded and replaced until a legal action can be completed.',rule7:'Each turn begins at 2:00. During handoff, the board is blurred and the hand is covered. At 0:00, the game keeps selecting cards until it completes one legal action, then passes the turn.',rule8c:'All four corners count for both players. They have no farm icon and cannot be occupied or removed.',rule8p:'The four corners and the centre space count for both players. These five spaces have no farm icon and cannot be occupied or removed.',privacy:'The previous player’s hand is fully hidden. Pass the device before continuing.',reviewHint:'Click either player badge to review pieces',rule9:'A single move may complete two different lines of five at once; if it does, both lines count immediately toward the two-line win.',rule10:'If a longer run such as six or seven pieces contains a completed five, only the exact five-piece line recorded as completed becomes protected. Extra extensions are not protected unless they form another completed line.',assetError:'Some required game assets could not be loaded.',assetHint:'Keep the assets/ folder beside index.html and deploy the complete production folder.',generationError:'The board could not be generated safely. No game state was lost; you can retry.',retry:'Retry',version:'Production web build · original artwork · desktop + mobile browser',classicFooter:'Classic deck: 117 farm cards + 4 Wild Seeds + 4 Mischief Crows · 2:00 per turn',competitiveFooter:'Competitive deck: 76 farm cards + 4 Wild Seeds + 4 Mischief Crows · 2:00 per turn'},
 zh:{menuTag:'一款本地双人策略卡牌游戏',classic:'经典模式',competitive:'竞技模式',classicDesc:'11×11 · 39种图案各3格 · 4个万能角',competitiveDesc:'9×9 · 每局随机38种图案各2格 · 5个万能格',rules:'游戏规则',startClassic:'开始经典模式',startCompetitive:'开始竞技模式',back:'返回',newGame:'新游戏',confirm:'确认交接',playAgain:'再来一局',review:'复盘棋盘',mainMenu:'主菜单',red:'红方',blue:'蓝方',select:'{player}：请选择一张手牌',pass:'请将设备交给{player}',turn:'第 {n} 回合',time:'时间',deck:'牌堆',hand:'{player}手牌',matchComplete:'对局结束',boardLocked:'棋盘已锁定，可进行复盘',replace:'更换死牌',deadUsed:'本回合的死牌更换机会已使用',choose:'选择一张手牌',normalTarget:'{card}：有 {n} 个可落子位置',dead:'{card}已无合法位置，可更换后继续行动',seedTarget:'{card}：可从 {n} 个空格中任选一个',seedNone:'万能种子当前没有合法目标',crowTarget:'{card}：可移除对手的 {n} 枚棋子之一',crowNone:'捣蛋乌鸦当前没有可移除的对方棋子',selectFirst:'请先选择一张手牌',normalInvalid:'请选择一个图案相同的空格',seedInvalid:'万能种子只能放在普通空格中',crowInvalid:'捣蛋乌鸦只能移除未受保护的对方棋子',crowRemoved:'乌鸦移除了{player}的一枚棋子',played:'已打出{card}',line:'{player}完成了第 {n} 条五连',winner:'{player}完成了两条五连！',wins:'{player}获胜！',twoLines:'已完成两条五连',pieceCount:'{player}在棋盘上共有 {n} 枚棋子',onlyCurrent:'只有当前玩家可以高亮自己的棋子',timeoutNoCard:'时间到。当前没有可用手牌，回合自动结束。',timeoutNoPlayable:'时间到。系统自动弃置并补抽了 {n} 张死牌，但仍没有可执行的合法行动，回合结束。',timeoutPlayed:'时间到，系统自动打出了{card}。',timeoutCrow:'时间到，系统自动使用了捣蛋乌鸦。',timeoutDeadPlay:'时间到。系统自动弃置并补抽了 {n} 张死牌，随后随机打出了{card}。',timeoutDeadCrow:'时间到。系统自动弃置并补抽了 {n} 张死牌，随后使用了捣蛋乌鸦。',replaced:'已更换{card}。请选择一张手牌继续行动。',alreadySwap:'本回合已经更换过一次死牌',hasTarget:'这张牌仍有合法目标，不能更换',rulesTitle:'游戏规则',rule1:'横向、纵向或斜向完成两条五连即可获胜。两条连线最多只能共用一枚棋子。',rule2:'棋盘使用当前模式的农场图案，每种出现规定次数，且相同图案不会相邻。打出普通牌后，在相同图案的空格中选择一个落子。',rule3:'牌堆中有4张万能种子。打出后，可以在任意一个普通空格中放下自己的棋子。',rule4:'牌堆中有4张捣蛋乌鸦。打出后可移除一枚未受保护的对方棋子，随后立即结束回合。',rule5:'一条五连完成后，其中所有棋子立即受到保护。捣蛋乌鸦不能移除受保护的棋子。',rule6:'正常操作时，每回合可更换一次死牌并继续行动。倒计时归零后，系统会弃置并补抽死牌，直到完成一次合法行动。',rule7:'每回合从2:00开始倒计时。交接时棋盘会模糊，手牌区域会被完全遮挡。时间归零后，系统会持续随机选择手牌，直到完成一次合法行动，然后切换玩家。',rule8c:'四个角同时属于双方，不包含农场图案，也不能被占领或移除。',rule8p:'四个角和棋盘中心同时属于双方。这五个万能格不包含农场图案，也不能被占领或移除。',privacy:'上一位玩家的手牌已完全隐藏。请交接设备后再继续。',reviewHint:'点击任一玩家头像可高亮其棋子',rule9:'同一次落子可以同时完成两条不同的五连；如果发生，两条连线都会立即计入获胜进度。',rule10:'如果出现6连或7连等更长连续棋子，只有被记录为已完成的那一组准确五格受到保护；额外延伸部分不会自动获得保护，除非它们另行组成一条合法五连。',assetError:'部分必要的游戏资源加载失败。',assetHint:'请确保 assets/ 文件夹与 index.html 位于同一目录，并部署完整生产环境文件夹。',generationError:'棋盘无法安全生成。当前没有保存错误的对局状态，可以重新尝试。',retry:'重新尝试',version:'生产环境网页版 · 原版美术 · 支持电脑与手机浏览器',classicFooter:'经典牌堆：117张普通牌 + 4张万能种子 + 4张捣蛋乌鸦 · 每回合2:00',competitiveFooter:'竞技牌堆：76张普通牌 + 4张万能种子 + 4张捣蛋乌鸦 · 每回合2:00'},
 ja:{menuTag:'2人で遊べるローカル戦略カードゲーム',classic:'クラシックモード',competitive:'競技モード',classicDesc:'11×11・39種×3マス・ワイルド4隅',competitiveDesc:'9×9・毎局38種×2マス・ワイルド5マス',rules:'遊び方',startClassic:'クラシックを開始',startCompetitive:'競技モードを開始',back:'戻る',newGame:'新しいゲーム',confirm:'引き継ぐ',playAgain:'もう一度',review:'盤面を見る',mainMenu:'メインメニュー',red:'赤プレイヤー',blue:'青プレイヤー',select:'{player}：カードを選んでください',pass:'{player}に端末を渡してください',turn:'ターン {n}',time:'残り時間',deck:'山札',hand:'{player}の手札',matchComplete:'対戦終了',boardLocked:'盤面は固定され、振り返りができます',replace:'出せないカードを交換',deadUsed:'この手番のカード交換は使用済みです',choose:'カードを選んでください',normalTarget:'{card}：置ける場所は {n} か所です',dead:'{card}は出せません。交換して手番を続けられます',seedTarget:'{card}：{n} 個の空きマスから選べます',seedNone:'万能の種を置ける場所がありません',crowTarget:'{card}：相手のコマ {n} 個から1個を取り除けます',crowNone:'いたずらガラスで取り除ける相手のコマがありません',selectFirst:'先にカードを選んでください',normalInvalid:'同じ農場アイコンの空きマスを選んでください',seedInvalid:'万能の種は普通の空きマスに置いてください',crowInvalid:'いたずらガラスは保護されていない相手のコマだけを取り除けます',crowRemoved:'カラスが{player}のコマを1個取り除きました',played:'{card}を使用しました',line:'{player}が{n}本目の5連を完成させました',winner:'{player}が5連を2本完成させました！',wins:'{player}の勝利！',twoLines:'5連を2本完成',pieceCount:'{player}のコマは盤上に {n} 個あります',onlyCurrent:'現在のプレイヤーだけが自分のコマを確認できます',timeoutNoCard:'時間切れです。使用できるカードがないため手番を交代します。',timeoutNoPlayable:'時間切れです。出せないカードを{n}枚捨てて補充しましたが、合法な行動がなかったため手番を交代します。',timeoutPlayed:'時間切れのため、{card}を自動で使用しました。',timeoutCrow:'時間切れのため、いたずらガラスを自動で使用しました。',timeoutDeadPlay:'時間切れです。出せないカードを{n}枚捨てて補充した後、{card}を自動で使用しました。',timeoutDeadCrow:'時間切れです。出せないカードを{n}枚捨てて補充した後、いたずらガラスを使用しました。',replaced:'{card}を交換しました。カードを選んで手番を続けてください。',alreadySwap:'この手番ではすでにカードを1回交換しています',hasTarget:'このカードには置ける場所があるため交換できません',rulesTitle:'遊び方',rule1:'縦・横・斜めのいずれかで5個のラインを2本完成させると勝利です。2本のラインが共有できるコマは1個までです。',rule2:'盤面にはモードに応じた農場アイコンが配置され、同じアイコン同士は隣接しません。カードと同じアイコンの空きマスにコマを置きます。',rule3:'山札には万能の種が4枚あります。使用すると、普通の空きマスに自分のコマを置けます。',rule4:'山札にはいたずらガラスが4枚あります。保護されていない相手のコマを1個取り除き、その時点で手番が終了します。',rule5:'5連が完成すると、そのライン上のコマはすべて保護されます。いたずらガラスでは取り除けません。',rule6:'通常は1手番に1回、出せないカードを交換して続行できます。0:00後は出せないカードを捨てて補充し、合法な行動ができるまで続けます。',rule7:'各手番は2:00から始まります。交代中は盤面をぼかし、手札を完全に隠します。0:00になると合法な行動を1回完了するまで自動選択し、その後手番を交代します。',rule8c:'四隅は両プレイヤー共通です。農場アイコンはなく、占有も除去もできません。',rule8p:'四隅と中央の1マスは両プレイヤー共通です。この5マスには農場アイコンがなく、占有も除去もできません。',privacy:'前のプレイヤーの手札は完全に隠れています。端末を渡してから続けてください。',reviewHint:'プレイヤーバッジを押すとコマの位置を確認できます',rule9:'1回の着手で異なる5連を2本同時に完成した場合、両方をただちに勝利進捗として数えます。',rule10:'6連や7連など5個を超える連続ができた場合、保護されるのは完成したものとして記録された正確な5マスだけです。延長部分は別の5連として完成しない限り保護されません。',assetError:'必要なゲーム素材の一部を読み込めませんでした。',assetHint:'assets/ フォルダを index.html と同じ階層に置き、本番フォルダ全体をデプロイしてください。',generationError:'盤面を安全に生成できませんでした。ゲーム状態は失われていないため、再試行できます。',retry:'再試行',version:'本番向けWeb版 · オリジナル素材 · PC・スマホブラウザ対応',classicFooter:'クラシック山札：通常117枚＋万能の種4枚＋いたずらガラス4枚 · 1手番2:00',competitiveFooter:'競技山札：通常76枚＋万能の種4枚＋いたずらガラス4枚 · 1手番2:00'}
};
const CARD_DEFS=[
['01_apple','Apple','苹果','りんご','🍎'],['02_pear','Pear','梨','なし','🍐'],['03_strawberry','Strawberry','草莓','いちご','🍓'],['04_blueberry_basket','Blueberry Basket','蓝莓篮','ブルーベリーかご','🫐'],['05_pumpkin','Pumpkin','南瓜','かぼちゃ','🎃'],['06_carrot','Carrot','胡萝卜','にんじん','🥕'],['07_corn','Corn','玉米','とうもろこし','🌽'],['08_tomato','Tomato','番茄','トマト','🍅'],['09_eggplant','Eggplant','茄子','なす','🍆'],['10_sunflower','Sunflower','向日葵','ひまわり','🌻'],['11_tulip','Tulip','郁金香','チューリップ','🌷'],['12_mushroom','Mushroom','蘑菇','きのこ','🍄'],['13_wheat','Wheat','小麦','麦','🌾'],['14_hay_bale','Hay Bale','干草捆','干し草ロール','🟨'],['15_watering_can','Watering Can','洒水壶','じょうろ','🚿'],['16_shovel','Shovel','铲子','スコップ','🪏'],['17_rake','Rake','耙子','くまで','🧹'],['18_bucket','Bucket','水桶','バケツ','🪣'],['19_milk_bottle','Milk Bottle','牛奶瓶','ミルクびん','🥛'],['20_egg_basket','Egg Basket','鸡蛋篮','卵かご','🧺'],['21_barn','Barn','谷仓','納屋','🏚️'],['22_tractor','Tractor','拖拉机','トラクター','🚜'],['23_windmill','Windmill','风车','風車','🌬️'],['24_chicken','Chicken','母鸡','ニワトリ','🐔'],['25_rooster','Rooster','公鸡','おんどり','🐓'],['26_cow','Cow','奶牛','牛','🐄'],['27_sheep','Sheep','绵羊','ひつじ','🐑'],['28_pig','Pig','小猪','ぶた','🐖'],['29_duck','Duck','鸭子','あひる','🦆'],['30_horse','Horse','马','うま','🐎'],['31_bee','Bee','蜜蜂','はち','🐝'],['32_butterfly','Butterfly','蝴蝶','ちょう','🦋'],['33_sprout','Sprout','嫩芽','芽','🌱'],['34_apple_tree','Apple Tree','苹果树','りんごの木','🌳'],['35_fence','Fence','栅栏','柵','🪵'],['36_scarecrow','Scarecrow','稻草人','かかし','🧑‍🌾'],['37_strawberry_jam','Strawberry Jam','草莓酱','いちごジャム','🫙'],['38_cheese','Cheese','奶酪','チーズ','🧀'],['39_goat','Goat','山羊','やぎ','🐐']
];
const ASSET_ROOT=new URL('./assets/',document.baseURI).href;
const CARD_ASSET_BASE=ASSET_ROOT+'cards/';
const SPECIAL_ASSET_BASE=ASSET_ROOT+'special/';
const CARDS=Object.fromEntries(CARD_DEFS.map(([id,en,zh,ja,icon])=>[id,{
 id,en,zh,ja,icon,kind:'normal',
 image:`${CARD_ASSET_BASE}${id}.png`
}]));
const SPECIAL={
 seed:{id:'special_wild_seed',kind:'seed',image:`${SPECIAL_ASSET_BASE}wild_seed.png`,icon:'🌱',en:'Wild Seed',zh:'万能种子',ja:'万能の種'},
 crow:{id:'special_crow',kind:'crow',image:`${SPECIAL_ASSET_BASE}mischief_crow.png`,icon:'🐦‍⬛',en:'Crow',zh:'乌鸦',ja:'カラス'}
};
function tr(key,vars={}){const resolved={...vars};if(resolved.cardId){resolved.card=cardName(getCard(resolved.cardId));delete resolved.cardId}let s=T[lang][key]??T.en[key]??key;for(const [k,v] of Object.entries(resolved))s=s.replaceAll('{'+k+'}',String(v));return s}
function imageTag(src,alt,className=''){
 return `<img class="${className}" src="${src}" alt="${escapeHtml(alt||'')}" draggable="false" loading="eager">`;
}
function cardName(card){if(!card)return '';if(card.kind==='seed')return T[lang].seedName||SPECIAL.seed[lang]||SPECIAL.seed.en;if(card.kind==='crow')return SPECIAL.crow[lang]||SPECIAL.crow.en;return card[lang]||card.en}

class AudioManager{
 constructor(){
  this.muted=muted;
  this.files={
   click:ASSET_ROOT+'sounds/button_click.wav',
   turn:ASSET_ROOT+'sounds/turn_complete.wav',
   line:ASSET_ROOT+'sounds/line_complete.wav',
   win:ASSET_ROOT+'sounds/victory.wav'
  };
  this.cache={};
 }
 get(name){
  if(this.muted)return null;
  if(!this.cache[name]){
   const a=new Audio(this.files[name]);
   a.preload='auto';
   a.volume=name==='click'?.34:name==='turn'?.48:name==='line'?.55:.62;
   this.cache[name]=a;
  }
  return this.cache[name];
 }
 preloadAll(){
  for(const [name,src] of Object.entries(this.files)){
   if(this.cache[name])continue;
   const a=new Audio(src);a.preload='auto';a.volume=name==='click'?.34:name==='turn'?.48:name==='line'?.55:.62;this.cache[name]=a;try{a.load()}catch(e){}
  }
 }
 play(name){
  const a=this.get(name);
  if(!a)return;
  try{
   a.currentTime=0;
   const p=a.play();
   if(p&&p.catch)p.catch(()=>{});
  }catch(e){}
 }
 click(){this.play('click')}
 turn(){this.play('turn')}
 line(){this.play('line')}
 win(){this.play('win')}
 toggle(){
  this.muted=!this.muted;
  muted=this.muted;
  storage.setItem('linkFiveMuted',this.muted?'1':'0');
  if(this.muted){
   Object.values(this.cache).forEach(a=>{try{a.pause();a.currentTime=0}catch(e){}});
  }
 }
}const audio=new AudioManager();

const TURN_MS=120000;
const state={
 screen:'menu',mode:'classic',activeCards:[],board:[],owners:[],deck:[],discard:[],hands:{red:[],blue:[]},
 current:'red',pending:null,waiting:false,deadSwap:false,selected:null,turn:1,time:TURN_MS,turnDeadline:0,
 messageKey:'select',messageVars:{player:'Red Player'},winner:null,completed:{red:[],blue:[]},latestSequence:[],latestPlaced:null,
 hint:null,hintUntil:0,review:false,reviewWinner:null,reviewFocus:null,reasonKey:'',reasonVars:{},
 ruleMode:'classic',rulesReturnScreen:'menu',fatalError:'',lastRenderedSecond:-1,autoPlaying:false
};
function setMessage(key,vars={}){state.messageKey=key;state.messageVars=vars}
function messageText(){return tr(state.messageKey,state.messageVars)}
function setReason(key='',vars={}){state.reasonKey=key;state.reasonVars=vars}
function reasonText(){return state.reasonKey?tr(state.reasonKey,state.reasonVars):''}
function playerName(p){return p==='red'?tr('red'):tr('blue')}
function opponent(p=state.current){return p==='red'?'blue':'red'}
function activeConfig(){return state.mode==='classic'?{size:11,copies:3,count:39,wild:new Set([0,10,110,120])}:{size:9,copies:2,count:38,wild:new Set([0,8,40,72,80])}}
function shuffle(a){return shuffleCore(a)}
function generateBoard(){
 const cfg=activeConfig();
 state.board=generateBoardCore({size:cfg.size,copies:cfg.copies,activeIds:state.activeCards.map(c=>c.id),wildIndices:cfg.wild});
 return state.board;
}
function makeDeck(){const cfg=activeConfig();state.deck=[];for(const c of state.activeCards)for(let i=0;i<cfg.copies;i++)state.deck.push(c.id);for(let i=0;i<4;i++)state.deck.push(SPECIAL.seed.id);for(let i=0;i<4;i++)state.deck.push(SPECIAL.crow.id);state.deck=shuffle(state.deck)}
function getCard(id){if(id===SPECIAL.seed.id)return SPECIAL.seed;if(id===SPECIAL.crow.id)return SPECIAL.crow;return CARDS[id]}
function drawCard(p){if(!state.deck.length){if(!state.discard.length)return false;state.deck=shuffle(state.discard.splice(0))}state.hands[p].push(state.deck.pop());return true}
function protectedIndices(){return protectedIndicesCore(state.completed)}
function targetIndices(cardId){const card=getCard(cardId);return targetIndicesCore({board:state.board,owners:state.owners,card,opponent:opponent(),completed:state.completed})}
function registerSequence(placed,p){
 const added=registerSequencesCore({placed,player:p,owners:state.owners,size:activeConfig().size,completed:state.completed});
 if(added.length){state.latestSequence=added[added.length-1];state.latestPlaced=placed}
 return added;
}
function tryGenerateBoard(){
 let lastError=null;
 for(let attempt=0;attempt<5;attempt++){
  try{generateBoard();return true}catch(error){lastError=error;state.activeCards=shuffle(state.activeCards)}
 }
 state.fatalError=lastError?.message||'Board generation failed';
 state.screen='error';
 return false;
}
function newGame(){
 const cfg=activeConfig();
 state.activeCards=state.mode==='competitive'?shuffle(CARD_DEFS.slice()).slice(0,cfg.count).map(x=>CARDS[x[0]]):CARD_DEFS.map(x=>CARDS[x[0]]);
 if(!tryGenerateBoard()){render();return}
 makeDeck();
 state.owners=Array(cfg.size*cfg.size).fill(null);cfg.wild.forEach(i=>state.owners[i]=WILD);
 state.discard=[];state.hands={red:[],blue:[]};
 for(let i=0;i<5;i++){drawCard('red');drawCard('blue')}
 Object.assign(state,{
  current:'red',pending:null,waiting:false,deadSwap:false,selected:null,turn:1,time:TURN_MS,turnDeadline:Date.now()+TURN_MS,
  winner:null,completed:{red:[],blue:[]},latestSequence:[],latestPlaced:null,hint:null,hintUntil:0,review:false,reviewWinner:null,reviewFocus:null,
  reasonKey:'',reasonVars:{},screen:'game',fatalError:'',autoPlaying:false,lastRenderedSecond:-1
 });
 setMessage('select',{player:playerName('red')});
 render();
}
function setMode(mode){state.mode=mode;state.ruleMode=mode;newGame()}
function selectCard(i){
 if(state.waiting||state.winner||state.review)return;
 const hand=state.hands[state.current];
 if(i<0||i>=hand.length)return;
 state.selected=i;
 const id=hand[i],card=getCard(id),n=targetIndices(id).length;
 if(card.kind==='normal')setMessage(n?'normalTarget':'dead',{cardId:card.id,n});
 else if(card.kind==='seed')setMessage(n?'seedTarget':'seedNone',{cardId:card.id,n});
 else setMessage(n?'crowTarget':'crowNone',{cardId:card.id,n});
 audio.click();render();
}
function selectedCard(){const h=state.hands[state.current];return state.selected===null?null:getCard(h[state.selected])}
function consume(){const h=state.hands[state.current],id=h.splice(state.selected,1)[0];state.discard.push(id);state.selected=null;drawCard(state.current);return getCard(id)}
function queueSwitch(reasonKey='',reasonVars={}){
 state.pending=opponent();state.waiting=true;state.reasonKey=reasonKey;state.reasonVars=reasonVars;state.selected=null;state.deadSwap=false;state.hint=null;state.time=0;state.turnDeadline=0;
 setMessage('pass',{player:playerName(state.pending)});render();
}
function confirmSwitch(){
 if(!state.waiting||!state.pending)return;
 state.current=state.pending;state.pending=null;state.waiting=false;state.deadSwap=false;state.selected=null;state.time=TURN_MS;state.turnDeadline=Date.now()+TURN_MS;state.turn++;setReason();
 setMessage('select',{player:playerName(state.current)});audio.turn();render();
}
function playAt(index,automated=false,autoDead=0){
 if(state.winner||state.waiting||state.review)return;
 const card=selectedCard();
 if(!card){setMessage('selectFirst');render();return}
 const targets=targetIndices(card.id);
 if(!targets.includes(index)){
  setMessage(card.kind==='normal'?'normalInvalid':card.kind==='seed'?'seedInvalid':'crowInvalid');render();return;
 }
 if(card.kind==='crow'){
  const removed=state.owners[index];state.owners[index]=null;
  if(state.latestPlaced===index){state.latestPlaced=null;state.latestSequence=[]}
  consume();
  if(automated)setMessage(autoDead?'timeoutDeadCrow':'timeoutCrow',{n:autoDead});
  else setMessage('crowRemoved',{player:playerName(removed)});
  audio.turn();queueSwitch(state.messageKey,state.messageVars);return;
 }
 state.owners[index]=state.current;state.latestPlaced=index;
 const used=consume();const added=registerSequence(index,state.current);const count=state.completed[state.current].length;
 if(count>=2){state.winner=state.current;setMessage('winner',{player:playerName(state.winner)});audio.win();render();return}
 if(added.length){setMessage('line',{player:playerName(state.current),n:count});audio.line()}
 else setMessage('played',{cardId:used.id});
 if(automated)setMessage(autoDead?'timeoutDeadPlay':'timeoutPlayed',autoDead?{n:autoDead,cardId:used.id}:{cardId:used.id});
 audio.turn();
 queueSwitch(state.messageKey,state.messageVars);
}
function replaceDead(){
 if(state.winner||state.waiting||state.review)return;
 const card=selectedCard();
 if(!card){setMessage('selectFirst');render();return}
 if(state.deadSwap){setMessage('alreadySwap');render();return}
 if(targetIndices(card.id).length){setMessage('hasTarget');render();return}
 const h=state.hands[state.current],dead=h.splice(state.selected,1)[0];state.discard.push(dead);state.selected=null;drawCard(state.current);state.deadSwap=true;setMessage('replaced',{cardId:dead});audio.click();render();
}
function randomLegalChoice(cardIds){
 const choices=[];
 for(const id of cardIds){const targets=targetIndices(id);if(targets.length)choices.push({id,targets})}
 return choices.length?choices[Math.floor(Math.random()*choices.length)]:null;
}
function removeOneCardFromPool(id){
 let idx=state.deck.indexOf(id);if(idx>=0){state.deck.splice(idx,1);return true}
 idx=state.discard.indexOf(id);if(idx>=0){state.discard.splice(idx,1);return true}
 return false;
}
function findLegalCardOutsideHand(){
 const pool=[...state.deck,...state.discard];
 return randomLegalChoice(pool);
}
function autoPlay(){
 if(state.winner||state.waiting||state.review||state.autoPlaying)return;
 state.autoPlaying=true;
 try{
  const hand=state.hands[state.current];
  if(!hand.length){queueSwitch('timeoutNoCard');return}
  const pool=[...state.deck,...state.discard];
  const choice=chooseTimeoutCard({hand,pool,getTargets:id=>targetIndices(id)});
  if(!choice){state.selected=null;queueSwitch('timeoutNoPlayable',{n:hand.length});return}
  if(choice.source==='hand'){
   const handIndex=hand.indexOf(choice.cardId);state.selected=handIndex;
   const targets=targetIndices(choice.cardId);
   playAt(targets[Math.floor(Math.random()*targets.length)],true,0);
   return;
  }
  // A legal card exists somewhere in the remaining pool. Replace the dead
  // hand cards, preserving the normal five-card hand size before the legal
  // action is completed.
  const targetHandSize=hand.length;
  let dead=0;
  while(state.hands[state.current].length){
   const h=state.hands[state.current];
   const idx=Math.floor(Math.random()*h.length);
   const id=h.splice(idx,1)[0];state.discard.push(id);dead++;
  }
  let sourceIndex=state.deck.indexOf(choice.cardId);
  if(sourceIndex>=0)state.deck.splice(sourceIndex,1);
  else{sourceIndex=state.discard.indexOf(choice.cardId);if(sourceIndex>=0)state.discard.splice(sourceIndex,1)}
  state.hands[state.current].push(choice.cardId);
  while(state.hands[state.current].length<targetHandSize){if(!drawCard(state.current))break}
  state.selected=state.hands[state.current].indexOf(choice.cardId);
  const targets=targetIndices(choice.cardId);
  if(!targets.length){state.selected=null;queueSwitch('timeoutNoPlayable',{n:dead});return}
  playAt(targets[Math.floor(Math.random()*targets.length)],true,dead);
 }finally{state.autoPlaying=false}
}
function showHint(p){
 if(state.winner||state.review){state.hint=p;state.hintUntil=Date.now()+1800;setMessage('pieceCount',{player:playerName(p),n:state.owners.filter(x=>x===p).length});render();return}
 if(p!==state.current){setMessage('onlyCurrent');render();return}
 state.hint=p;state.hintUntil=Date.now()+1800;setMessage('pieceCount',{player:playerName(p),n:state.owners.filter(x=>x===p).length});render();
}
function toggleReview(){
 if(!state.winner)return;
 state.review=true;state.reviewWinner=state.winner;state.waiting=false;state.pending=null;state.selected=null;state.reviewFocus=null;setMessage('reviewHint');render();
}
function exitReview(){state.review=false;state.reviewFocus=null;setMessage('winner',{player:playerName(state.winner)});render()}
function syncTimer(now=Date.now()){
 if(state.screen!=='game'||state.winner||state.waiting||state.review||!state.turnDeadline)return false;
 const remaining=Math.max(0,state.turnDeadline-now);
 const crossed=state.time>0&&remaining===0;
 state.time=remaining;
 updateTimerDom();
 if(crossed){autoPlay();return true}
 return false;
}
function updateTimerDom(){
 const el=document.querySelector('.timer-value');const timer=document.querySelector('.timer');if(!el||!timer)return;
 const second=Math.ceil(Math.max(0,state.time)/1000);
 el.textContent=fmtTime(state.time);timer.classList.toggle('warn',state.time<=30000);
}
function tick(){
 syncTimer(Date.now());
 if(state.hint&&Date.now()>state.hintUntil){state.hint=null;render()}
 requestAnimationFrame(tick);
}
function fmtTime(ms){const s=Math.max(0,Math.ceil(ms/1000)),m=Math.floor(s/60),sec=s%60;return `${m}:${String(sec).padStart(2,'0')}`}
function escapeHtml(s){return String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function langButtons(){return `<div class="langs">${Object.entries(LANGS).map(([k,v])=>`<button class="lang ${lang===k?'active':''}" data-lang="${k}">${v}</button>`).join('')}</div>`}
function bind(){
 document.querySelectorAll('[data-action]').forEach(el=>el.onclick=()=>handleAction(el.dataset.action));
 document.querySelectorAll('[data-lang]').forEach(el=>el.onclick=()=>{lang=el.dataset.lang;document.documentElement.lang=lang==='zh'?'zh-CN':lang==='ja'?'ja':'en';storage.setItem('linkFiveLang',lang);audio.click();render()});
 document.querySelectorAll('[data-mode]').forEach(el=>el.onclick=()=>{audio.click();setMode(el.dataset.mode)});
 document.querySelectorAll('[data-card]').forEach(el=>el.onclick=()=>selectCard(+el.dataset.card));
 document.querySelectorAll('[data-cell]').forEach(el=>el.onclick=()=>playAt(+el.dataset.cell));
 document.querySelectorAll('[data-player]').forEach(el=>el.onclick=()=>{state.reviewFocus=el.dataset.player;showHint(el.dataset.player)});
}
function handleAction(a){
 audio.click();
 switch(a){
  case'menuRules':state.rulesReturnScreen=state.screen;state.screen='rules';state.ruleMode=state.mode;break;
  case'menuSound':audio.toggle();break;
  case'backMenu':state.screen='menu';break;
  case'rulesBack':state.screen=state.rulesReturnScreen||'menu';break;
  case'rulesStart':setMode(state.ruleMode);return;
  case'newGame':newGame();return;
  case'confirm':confirmSwitch();return;
  case'replace':replaceDead();return;
  case'playAgain':newGame();return;
  case'review':toggleReview();return;
  case'exitReview':exitReview();return;
  case'mainMenu':state.screen='menu';break;
  case'gameBack':state.screen='menu';break;
  case'ruleClassic':state.ruleMode='classic';break;
  case'ruleCompetitive':state.ruleMode='competitive';break;
 }
 render();
}
function renderMenu(){return `<div class="screen menu"><div class="menu-head">${langButtons()}<button class="btn small" data-action="menuSound">${muted?'🔇':'🔊'}</button></div><div class="hero">${imageTag(ASSET_ROOT+'logo/logo.png','Link Five','brand-logo')}<div class="brandline"><div class="brand">Link Five</div></div><div class="tagline">${tr('menuTag')}</div><div class="mode-grid"><button class="mode-card classic" data-mode="classic"><h2>${tr('classic')}</h2><p>${tr('classicDesc')}</p><div class="mode-accent">${tr('startClassic')} →</div></button><button class="mode-card comp" data-mode="competitive"><h2>${tr('competitive')}</h2><p>${tr('competitiveDesc')}</p><div class="mode-accent">${tr('startCompetitive')} →</div></button></div><div class="menu-bottom"><button class="btn" data-action="menuRules">${tr('rules')}</button></div><div class="version">${tr('version')}</div></div></div>`}
function renderRules(){const mode=state.ruleMode;const rules=[tr('rule1'),tr('rule2'),tr('rule3'),tr('rule4'),tr('rule5'),tr('rule6'),tr('rule7'),mode==='classic'?tr('rule8c'):tr('rule8p'),tr('rule9'),tr('rule10')];return `<div class="screen rules"><div class="topbar"><button class="btn small" data-action="rulesBack">${tr('back')}</button><div class="brand">${tr('rulesTitle')}</div><div class="top-actions">${langButtons()}<button class="btn primary" data-action="rulesStart">${mode==='classic'?tr('startClassic'):tr('startCompetitive')}</button></div></div><div class="rules-tabs"><button class="btn small ${mode==='classic'?'active':''}" data-action="ruleClassic">${tr('classic')}</button><button class="btn small ${mode==='competitive'?'active':''}" data-action="ruleCompetitive">${tr('competitive')}</button></div><div class="rule-grid">${rules.map((body,i)=>`<div class="rule-card"><div class="rule-num rule-${i+1}">${i+1}</div><div><h3>${ruleTitle(i)}</h3><p>${escapeHtml(body)}</p></div></div>`).join('')}</div><div class="rule-footer">${mode==='classic'?tr('classicFooter'):tr('competitiveFooter')}</div></div>`}
function ruleTitle(i){const a=[['Two lines to win','两条五连获胜','5連を2本作れば勝利'],['Normal card','普通牌','通常カード'],['Wild Seed','万能种子','万能の種'],['Mischief Crow','捣蛋乌鸦','いたずらガラス'],['Protected lines','已完成连线受保护','完成ラインの保護'],['Dead card swap','死牌更换','出せないカードの交換'],['Private handoff and timer','隐私交接与计时','手札を隠して交代・制限時間'],['Wild spaces','万能格','ワイルドマス'],['Same-turn double line','同一手完成两条五连','同じ手番で2本完成'],['Long lines and protection','6连/7连的保护范围','6連・7連の保護範囲']];return a[i][lang==='zh'?1:lang==='ja'?2:0]}
function activeConfigFor(mode){return mode==='classic'?{size:11,copies:3,count:39,wild:new Set([0,10,110,120])}:{size:9,copies:2,count:38,wild:new Set([0,8,40,72,80])}}
function renderGame(){
 const cfg=activeConfig(),current=playerName(state.current),selected=state.review?null:selectedCard(),targets=new Set(selected?targetIndices(selected.id):[]),prot=protectedIndices(),completed=new Map();
 for(const p of ['red','blue'])for(const seq of state.completed[p])for(const i of seq)completed.set(i,p);
 const redCount=state.owners.filter(x=>x==='red').length,blueCount=state.owners.filter(x=>x==='blue').length;
 const timeWarn=state.time<=30000;const subtitle=state.mode==='classic'?`${tr('classic')} · 11×11 · ${tr('twoLines')}`:`${tr('competitive')} · 9×9 · ${tr('twoLines')}`;
 const reviewBar=state.review?`<div class="review-bar"><div><strong>${tr('matchComplete')}</strong><span>${tr('boardLocked')}</span></div><button class="btn small" data-action="exitReview">${tr('back')}</button></div>`:'';
 const handBlock=state.waiting?'':state.review?`<div class="review-summary"><div class="review-summary-title">${tr('reviewHint')}</div><div class="review-stats"><div><span>${tr('red')}</span><strong>${redCount}</strong></div><div><span>${tr('blue')}</span><strong>${blueCount}</strong></div></div></div>`:`<div class="hand-card"><div class="hand-head"><div><div class="hand-title">${tr('hand',{player:current})}</div><div class="hand-sub">${tr('choose')}</div></div></div><div class="hand">${state.hands[state.current].map((id,i)=>renderCard(id,i)).join('')}</div></div>`;
 const controls=state.waiting?'':state.review?`<div class="controls"><button class="btn dark" data-action="mainMenu">${tr('mainMenu')}</button></div>`:`<div class="controls"><button class="btn red" data-action="replace" ${(!selected||targets.size||state.deadSwap)?'disabled':''}>${tr('replace')}</button>${state.deadSwap?`<div class="dead-status">${tr('deadUsed')}</div>`:''}</div>`;
 const messageBlock=state.waiting?'':`<div class="message-card">${escapeHtml(messageText())}</div>`;
 return `<div class="screen game-screen ${state.review?'is-review':''}"><div class="game-top"><div class="left"><button class="btn small" data-action="gameBack">${tr('back')}</button></div><div class="center-title"><img class="brand-logo game" src="${ASSET_ROOT}logo/logo.png" alt="Link Five" draggable="false"></div><div class="right"><button class="btn small game-mobile-tool" data-action="menuRules" aria-label="${escapeHtml(tr('rules'))}" title="${escapeHtml(tr('rules'))}">☰</button><button class="btn small game-mobile-tool" data-action="newGame" aria-label="${escapeHtml(tr('newGame'))}" title="${escapeHtml(tr('newGame'))}">↻</button><button class="btn small" data-action="menuSound" aria-label="${escapeHtml(tr('sound'))}" title="${escapeHtml(tr('sound'))}">${muted?'🔇':'🔊'}</button></div></div>${reviewBar}<div id="gameContent" class="game-layout ${state.waiting?'blurred':''}"><section class="board-panel"><div class="board-header"><div class="subtitle">${subtitle}</div><div class="explain">${state.review?tr('boardLocked'):(selected?`<span class="target-count">${targets.size}</span> target(s)`:tr('choose'))}</div></div><div class="board-wrap"><div class="board" style="grid-template-columns:repeat(${cfg.size},1fr)">${state.board.map((id,i)=>renderCell(id,i,targets,prot,completed)).join('')}${renderLineLayer(cfg.size)}</div></div></section><aside class="side"><div class="status-card"><div class="status-row"><div class="current-token ${state.current}">${state.current==='red'?'R':'B'}</div><div class="current-info"><div class="current-name">${current}</div><div class="current-turn">${tr('turn',{n:state.turn})}</div></div><div class="timer ${timeWarn?'warn':''}"><div class="timer-label">${tr('time')}</div><div class="timer-value">${fmtTime(state.time)}</div></div><div class="deckbox"><div class="decknum">${state.deck.length}</div><div class="decklabel">${tr('deck')}</div></div></div><div class="player-badges"><button class="player-badge red ${state.reviewFocus==='red'?'focus':''}" data-player="red"><span class="mini-token red">R</span><span class="badge-text"><strong>${tr('red')}</strong>${redCount} · ${state.completed.red.length}/2</span></button><button class="player-badge blue ${state.reviewFocus==='blue'?'focus':''}" data-player="blue"><span class="mini-token blue">B</span><span class="badge-text"><strong>${tr('blue')}</strong>${blueCount} · ${state.completed.blue.length}/2</span></button></div></div>${selected&&!state.waiting?`<div class="selection-preview"><strong>${escapeHtml(cardName(selected))}</strong> · ${targets.size} ${lang==='zh'?'个合法目标':lang==='ja'?'か所':'legal target(s)'}</div>`:''}${handBlock}${messageBlock}${controls}<div class="utility-row"><button class="btn small" data-action="menuRules">${tr('rules')}</button><button class="btn small" data-action="newGame">${tr('newGame')}</button></div></aside></div>${!state.review&&state.winner?renderWinnerOrReview():''}${state.waiting?renderHandoff():''}</div>`}
function renderCell(id,i,targets,prot,completed){
 const owner=state.owners[i],isWild=owner===WILD,cls=['cell'];
 if(targets.has(i))cls.push('target',getCard(id).kind);
 if(completed.has(i))cls.push('completed');
 if(state.latestPlaced===i)cls.push('latest');
 if(prot.has(i))cls.push('protected');
 if(state.reviewFocus&&owner===state.reviewFocus)cls.push('focus-piece');
 if(selectedCard()?.kind==='crow'&&targets.has(i))cls.push('crow-target');
 let inner=isWild?`<div class="wild-space"><span class="wild-mini red">R</span><span class="wild-mini blue">B</span></div>`:`<div class="icon">${imageTag(getCard(id).image,cardName(getCard(id)))}</div>`;
 if(owner==='red'||owner==='blue')inner+=`<div class="piece ${owner}"><span class="piece-core">${owner==='red'?'R':'B'}</span><span class="piece-shine"></span>${state.hint===owner?'<span class="halo"></span>':''}</div>`;
 const label=isWild?(lang==='zh'?'万能格':lang==='ja'?'ワイルドマス':'Wild space'):cardName(getCard(id));
 return `<button class="${cls.join(' ')}" data-cell="${i}" aria-label="${escapeHtml(label)}" ${state.review?'disabled':''}>${inner}</button>`;
}
function renderLineLayer(size){let html='<svg class="line-layer" viewBox="0 0 100 100" preserveAspectRatio="none">';for(const p of ['red','blue'])for(const seq of state.completed[p]){const a=seq[0],b=seq[seq.length-1],ar=Math.floor(a/size),ac=a%size,br=Math.floor(b/size),bc=b%size;const x1=(ac+.5)/size*100,y1=(ar+.5)/size*100,x2=(bc+.5)/size*100,y2=(br+.5)/size*100;html+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${p==='red'?'#e53935':'#1e88e5'}" stroke-width="1.5" stroke-linecap="round" opacity=".82"/>`}return html+'</svg>'}
function renderCard(id,i){const c=getCard(id),kind=c.kind,selected=state.selected===i;return `<button class="card ${kind} ${selected?'selected':''}" data-card="${i}"><span class="card-icon">${imageTag(c.image,cardName(c))}</span><span class="card-name">${escapeHtml(cardName(c))}</span>${kind==='seed'?'<span class="special-tag">＋</span>':kind==='crow'?'<span class="special-tag">−</span>':''}</button>`}
function renderHandoff(){return `<div class="modal-backdrop handoff-backdrop"><div class="modal handoff-modal"><div class="modal-token ${state.pending}">${state.pending==='red'?'R':'B'}</div><h2>${escapeHtml(tr('pass',{player:playerName(state.pending)}))}</h2><p>${tr('privacy')}</p><div class="modal-reason">${escapeHtml(reasonText())}</div><div class="modal-actions"><button class="btn primary" data-action="confirm">${tr('confirm')}</button></div></div></div>`}
function renderWinnerOrReview(){return `<div class="modal-backdrop"><div class="modal"><div class="modal-token ${state.winner}">${state.winner==='red'?'R':'B'}</div><h2>${escapeHtml(tr('wins',{player:playerName(state.winner)}))}</h2><p>${tr('twoLines')}</p><div class="modal-actions winner-actions"><button class="btn primary" data-action="playAgain">${tr('playAgain')}</button><button class="btn red" data-action="review">${tr('review')}</button><button class="btn dark" data-action="mainMenu">${tr('mainMenu')}</button></div></div></div>`}
function renderError(){return `<div class="boot-screen"><div class="boot-card error"><div class="boot-icon">!</div><h1>Link Five</h1><p>${escapeHtml(state.fatalError||'Game could not be started.')}</p><p class="boot-detail">${escapeHtml(tr('generationError'))}</p><button class="btn primary" data-action="newGame">${tr('retry')}</button><button class="btn" data-action="backMenu">${tr('mainMenu')}</button></div></div>`}
function fitBoard(){const wrap=document.querySelector('.board-wrap'),board=document.querySelector('.board');if(!wrap||!board)return;const size=Math.max(0,Math.floor(Math.min(wrap.clientWidth,wrap.clientHeight)));if(size>0){board.style.width=size+'px';board.style.height=size+'px';}}
function render(){let root=document.getElementById('app');root.innerHTML=state.screen==='menu'?renderMenu():state.screen==='rules'?renderRules():state.screen==='error'?renderError():renderGame();bind();requestAnimationFrame(fitBoard);updateTimerDom();}

const REQUIRED_IMAGES=[
 ...CARD_DEFS.map(x=>({label:x[0],src:`${CARD_ASSET_BASE}${x[0]}.png`})),
 {label:'wild_seed',src:`${SPECIAL_ASSET_BASE}wild_seed.png`},
 {label:'mischief_crow',src:`${SPECIAL_ASSET_BASE}mischief_crow.png`},
 {label:'logo',src:`${ASSET_ROOT}logo/logo.png`}
];
const REQUIRED_AUDIO=[
 {label:'button_click',src:`${ASSET_ROOT}sounds/button_click.wav`},
 {label:'turn_complete',src:`${ASSET_ROOT}sounds/turn_complete.wav`},
 {label:'line_complete',src:`${ASSET_ROOT}sounds/line_complete.wav`},
 {label:'victory',src:`${ASSET_ROOT}sounds/victory.wav`}
];
function loadWithTimeout(loader,timeout=8000){return new Promise(resolve=>{let settled=false;const finish=v=>{if(settled)return;settled=true;resolve(v)};loader(finish);setTimeout(()=>finish(false),timeout)})}
function loadImage(src){return loadWithTimeout(done=>{const img=new Image();img.onload=()=>done(true);img.onerror=()=>done(false);img.src=src})}
function loadAudio(src){return loadWithTimeout(done=>{const a=new Audio();a.preload='auto';a.onloadedmetadata=()=>done(true);a.onerror=()=>done(false);a.src=src;a.load()})}
function renderBoot(message,detail=''){document.getElementById('app').innerHTML=`<div class="boot-screen"><div class="boot-card"><div class="boot-spinner"></div><h1>Link Five</h1><p>${escapeHtml(message)}</p>${detail?`<div class="boot-detail">${escapeHtml(detail)}</div>`:''}</div></div>`}
function renderAssetError(missing){document.getElementById('app').innerHTML=`<div class="boot-screen"><div class="boot-card error"><div class="boot-icon">!</div><h1>Link Five</h1><p>${escapeHtml(tr('assetError'))}</p><p class="boot-detail">${escapeHtml(tr('assetHint'))}</p><div class="missing-list">${missing.map(x=>`<div>${escapeHtml(x)}</div>`).join('')}</div><button id="assetReload" class="btn primary">${tr('retry')}</button></div></div>`;document.getElementById('assetReload')?.addEventListener('click',()=>location.reload())}
async function boot(){
 try{
  renderBoot(lang==='zh'?'正在加载游戏资源…':'Loading game assets…');
  const imageResults=await Promise.all(REQUIRED_IMAGES.map(x=>loadImage(x.src)));
  const audioResults=await Promise.all(REQUIRED_AUDIO.map(x=>loadAudio(x.src)));
  const missingImages=imageResults.map((ok,i)=>ok?null:REQUIRED_IMAGES[i].src).filter(Boolean);
  const missingAudio=audioResults.map((ok,i)=>ok?null:REQUIRED_AUDIO[i].src).filter(Boolean);
  if(missingImages.length){renderAssetError(missingImages);return}
  if(missingAudio.length) console.warn('[Link Five] Optional audio assets unavailable:',missingAudio);
  audio.preloadAll();
  render();requestAnimationFrame(tick);
 }catch(error){
  state.fatalError=error?.stack||String(error);state.screen='error';render();
 }
}
window.addEventListener('resize',()=>requestAnimationFrame(fitBoard),{passive:true});
window.addEventListener('orientationchange',()=>setTimeout(fitBoard,80),{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncTimer(Date.now())});
boot();
