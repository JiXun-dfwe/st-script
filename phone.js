const TRACKER_HTML = "<!DOCTYPE html>\n<html lang=\"zh-CN\">\n<head>\n<meta charset=\"UTF-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<style>\n/* 身体状态追踪器：小手机的“状态”页，把聊天里最新一楼的 <body_record> 画成账册卡片。由 管理工具.js 装进 iframe；栏目格式以 状态栏栏目契约.md 为准 */\n.lg{--paper:#f7f4ec;--sheet:#fbf9f3;--ink:#2b2a27;--muted:#8a8373;--rule:#ddd5c4;--faint:#ece6d8;--seal:#a8322d;--acc:#a8322d;--pink:#e27d9c}\n.lg[data-theme=\"night\"]{--paper:#1b1a17;--sheet:#23211d;--ink:#e9e3d4;--muted:#9a917e;--rule:#3a362e;--faint:#2c2924;--seal:#d0574f;--pink:#e48aa6}\n*{box-sizing:border-box;margin:0;padding:0;scrollbar-width:none;-webkit-tap-highlight-color:transparent}\n::-webkit-scrollbar{display:none}\nbody{background:transparent;font-family:\"Songti SC\",\"Noto Serif SC\",\"PingFang SC\",serif;font-size:13px}\n.mono{font-family:ui-monospace,Menlo,Consolas,monospace}\n.lg{background:var(--paper);color:var(--ink);min-height:100vh;position:relative;transition:background .3s,color .3s}\n.hd{display:flex;align-items:center;gap:10px;min-height:44px;padding:8px 14px;border-bottom:1px solid var(--rule)}\n.hd-s{flex:1;min-width:0;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.hd-s b{letter-spacing:.1em;margin-right:6px}.hd-s span{color:var(--acc)}\n.btn{font-size:12px;color:var(--muted);border:1px solid var(--rule);background:var(--sheet);padding:3px 12px;border-radius:6px;cursor:pointer;white-space:nowrap;transition:color .15s,border-color .15s,background .15s}\n.btn:hover{color:var(--seal);border-color:var(--seal)}\n.btn.on{color:var(--paper);background:var(--acc);border-color:var(--acc)}\n.bd{padding:12px 14px 14px}\n/* 进场：小手机打开或切回状态页时由外面调 enter()；动画放在 iframe 里面做，整个 iframe 一起动会闪 */\n@keyframes in{from{opacity:0;transform:translateY(4px)}}\n.lg.enter .bd{animation:in .2s ease-out}\n\n.tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px}\n.tab{min-width:0;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:4px 10px;cursor:pointer;color:var(--muted);border:1px solid var(--rule);border-radius:6px;font-size:13px;transition:background .2s,color .2s,border-color .2s}\n.tab b{color:var(--ink)}\n.tab small{margin-left:6px;font-size:11px}\n.tab.on{background:var(--acc);border-color:var(--acc);color:var(--paper)}\n.tab.on b{color:var(--paper)}\n\n.card{background:var(--sheet);border:1px solid var(--faint);border-radius:12px;padding:14px 16px}\n.who{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 12px;padding-bottom:10px;border-bottom:2px solid var(--ink)}\n.who .id{min-width:0}\n.who>.tipbox{grid-column:1/-1}\n.who .fl{color:var(--muted);font-size:12px;letter-spacing:.1em;margin-bottom:2px}\n.who h2{font-size:22px;letter-spacing:.15em}\n/* 【她】名字后面那几项：名字下面两个一排 */\n.who .traits{display:grid;grid-template-columns:repeat(2,max-content);gap:2px 18px;margin-top:6px;font-size:13px}\n.who .traits em{font-style:normal;font-size:11px;color:var(--muted);letter-spacing:.1em;margin-right:5px}\n.who .traits [data-tip]{cursor:pointer;text-decoration:underline dotted var(--muted);text-underline-offset:3px}\n.nw{font-style:normal;font-size:10px;color:var(--acc);border:1px solid var(--acc);border-radius:4px;padding:0 4px;margin-left:4px;vertical-align:1px}\n.stamp{width:58px;height:58px;border:2px solid var(--seal);color:var(--seal);border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(-12deg);font-weight:700;line-height:1.05;opacity:.9;flex-shrink:0}\n.stamp .n{font-size:17px}.stamp .w{font-size:12px;letter-spacing:.1em}\n\n.sec{margin-top:18px}\n.sec-h{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted);letter-spacing:.3em;cursor:pointer;user-select:none;border-radius:6px}\n.sec-h:focus-visible{outline:2px solid var(--pc);outline-offset:3px}\n.sec-h .line{flex:1;border-top:1px solid var(--rule)}\n.sec-h b{color:var(--pc);letter-spacing:.1em;font-size:13.5px}\n.chev{width:7px;height:7px;margin:0 4px 3px;border-right:1.5px solid var(--muted);border-bottom:1.5px solid var(--muted);transform:rotate(45deg);transition:transform .3s cubic-bezier(.2,.8,.2,1)}\n.sec.fold .chev{transform:translateY(3px) rotate(-135deg)}\n.sec-b{display:grid;grid-template-rows:1fr;transition:grid-template-rows .3s cubic-bezier(.2,.8,.2,1),opacity .2s}\n.sec.fold .sec-b{grid-template-rows:0fr;opacity:0}\n.sec-b>div{min-height:0;overflow:hidden}\n.sec.quiet .sec-h{cursor:default}\n.sec.quiet .sec-h b{color:var(--muted);font-weight:400}\n.ladder{display:grid;grid-template-columns:repeat(var(--n),1fr);margin:10px 0 6px;border:1px solid var(--rule);border-radius:10px;overflow:hidden}\n.rung{text-align:center;padding:6px 0 5px;font-size:12.5px;color:var(--muted);border-right:1px solid var(--rule);transition:background .3s,color .3s}\n.rung:last-child{border-right:none}\n.rung i{display:block;font-style:normal;font-size:10px;opacity:.7}\n.rung.done{color:var(--ink);background:var(--faint)}\n.rung.now{background:var(--pc);color:var(--paper);font-weight:700}\n.rung.gate{box-shadow:inset 3px 0 0 var(--seal);position:relative}\n.rung.gate::before{content:\"关\";position:absolute;top:2px;left:6px;font-size:9px;color:var(--seal);font-weight:700}\n.rung.now.gate::before{color:var(--paper)}\n.note{font-size:13.5px;padding:4px 0 2px;line-height:1.65}\n.next{display:flow-root;margin:8px 0 4px;padding:6px 12px;border-left:3px solid var(--pc);border-radius:8px;background:var(--faint);font-size:13px;line-height:1.7}\n.next em{font-style:normal;color:var(--pc);font-weight:700;margin-right:4px}\n.next .r{float:right;margin:-1px -5px -1px 8px}\n.next .tipbox{clear:both}\ntable{width:100%;border-collapse:collapse}\ntd{padding:7px 0;border-bottom:1px solid var(--faint);vertical-align:top;line-height:1.6;font-size:15px}\ntr:last-child td{border-bottom:none}\n/* “——”后面的补充说明：值下面另起一行，从栏名那里起头 */\ntr.has-note td{border-bottom:none;padding-bottom:0}\ntr.nr td{padding-top:2px;color:var(--muted);font-size:13px}\ntd.k{width:3.8em;white-space:nowrap;color:var(--muted);font-size:12px;letter-spacing:.2em;padding-top:9px}\n.tag{display:inline-block;border:1px solid var(--rule);background:var(--paper);padding:0 9px;margin:2px 5px 2px 0;font-size:12.5px;line-height:1.8;border-radius:6px}\n.lb{display:inline-block;margin-right:6px}\n/* 姿势、衣着的格子是长句：小字单独一行，内容另起一行，每格都这样排 */\n.blk .lb{display:block;margin:0}.blk .lb>em{display:block;margin:2px 0 0}\n.lb>em{font-style:normal;font-size:11px;color:var(--muted);letter-spacing:.1em;margin-right:4px}\n.tag.lock{color:var(--muted);border-style:dashed}\n.tag.new{border-color:var(--acc);color:var(--acc)}\n.tag.new::after{content:\"新\";font-size:10px;border:1px solid var(--acc);border-radius:4px;padding:0 4px;margin-left:4px}\n.tag.hi{border-color:var(--acc);color:var(--acc)}\n.tag.max{background:var(--seal);border-color:var(--seal);color:var(--paper)}\n.sec-h .tag{letter-spacing:0;margin:0}\n.tag[data-tip]{cursor:pointer;text-decoration:underline dotted var(--muted);text-underline-offset:3px}\n.tipbox{font-size:12.5px;background:var(--faint);border-left:3px solid var(--acc);border-radius:8px;padding:6px 10px;margin:6px 0 2px;line-height:1.6}\n.bar{height:8px;background:var(--faint);border:1px solid var(--rule);border-radius:999px;margin:5px 0 3px;position:relative;overflow:hidden}\n.bar>span{position:absolute;inset:0 auto 0 0;background:var(--acc);border-radius:999px;transition:width .5s cubic-bezier(.2,.8,.2,1)}\n.bar.mid{overflow:visible;margin-bottom:17px}\n.bar.mid>span{background:var(--pink)}\n.bar.mid::after{content:'';position:absolute;left:50%;top:-5px;bottom:-5px;width:2px;margin-left:-1px;border-radius:1px;background:var(--seal)}\n.bar.mid::before{content:'动情';position:absolute;left:50%;top:calc(100% + 5px);transform:translateX(-50%);font-size:10px;line-height:1;color:var(--muted);letter-spacing:.1em}\n.bar.over>span{background:repeating-linear-gradient(45deg,var(--acc) 0 4px,var(--seal) 4px 8px)}\n.num{font-size:13px}\n.dim{color:var(--muted);font-size:13px}\n/* 趾甲括号里的细节：标签下面另起一行，一词一块，换行只在词和词之间 */\n.spec{margin-top:2px}\n.spec i{font-style:normal;white-space:nowrap;color:var(--muted);font-size:12px;line-height:1.8;margin:2px 8px 2px 0;display:inline-block}\n.up,.dn{font-size:11px;margin-left:5px;font-family:ui-monospace,Menlo,monospace;letter-spacing:0;font-weight:400}\n.up{color:var(--seal)}.dn{color:var(--muted)}\n.tally{font-size:15px;color:var(--acc);margin-left:6px;display:inline-flex;gap:3px;vertical-align:-3px}\n.dots{display:inline-flex;gap:4px;margin-right:8px}\n.dots i{width:10px;height:10px;border:1px solid var(--pc);border-radius:50%}\n.dots i.on{background:var(--pc)}\n\n.split{display:grid;grid-template-columns:1fr 1fr;margin-top:18px;border:1px solid var(--rule);border-radius:10px;overflow:hidden}\n.split>div{padding:9px 12px;font-size:13.5px;line-height:1.65}\n.split>div:first-child{border-right:1px solid var(--rule)}\n.split .lr{display:block}\n.tp[data-tip]{cursor:pointer;text-decoration:underline dotted var(--muted);text-underline-offset:3px}\n.rung[data-tip],.stamp[data-tip]{cursor:pointer}\n.split .t,.secret .t{font-size:11px;color:var(--muted);letter-spacing:.2em;display:block;margin-bottom:3px;font-style:normal}\n.tier{font-weight:700;color:var(--seal)}\n.secret{margin-top:10px;padding:10px 12px;border-radius:10px;background:var(--faint);color:var(--seal);font-style:italic;font-size:14px;cursor:pointer;line-height:1.65}\n.secret .v{filter:blur(4.5px);transition:filter .3s;user-select:none}\n.secret.show .v{filter:none;user-select:auto}\n.empty{color:var(--muted);text-align:center;padding:18px}\n\n/* 过往 */\n.hbar{display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap}\n.spark{width:100%;height:64px;display:block;border:1px solid var(--rule);border-radius:10px;background:var(--sheet);margin-bottom:10px}\n.hwrap{max-height:240px;overflow:auto;margin-bottom:12px;border:1px solid var(--faint);border-radius:10px}\n.hist th{font-weight:400;font-size:11px;color:var(--muted);text-align:left;padding:6px 8px;letter-spacing:.1em;border-bottom:1px solid var(--rule);position:sticky;top:0;background:var(--paper)}\n.hist td{padding:5px 8px;font-size:12.5px;cursor:pointer;white-space:nowrap}\n.hist tr:hover td{background:var(--faint)}\n.hist tr.sel td{background:var(--faint);color:var(--acc)}\n\n/* 修改此楼 */\n.modal{position:fixed;inset:0;background:var(--paper);z-index:9;padding:14px 16px;display:flex;flex-direction:column;gap:10px;opacity:0;pointer-events:none;transform:translateY(6px);transition:opacity .2s,transform .25s cubic-bezier(.2,.8,.2,1)}\n.modal.on{opacity:1;pointer-events:auto;transform:none}\n/* 正文里的卡片：高度跟内容走，修改框接在卡片下面 */\n.lg.inline{min-height:0}\n.lg.inline .modal{position:static;display:none;opacity:1;pointer-events:auto;transform:none;border-top:1px solid var(--rule)}\n.lg.inline .modal.on{display:flex}\n.modal .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}\n.modal textarea{flex:1;min-height:220px;width:100%;background:var(--sheet);color:var(--ink);border:1px solid var(--rule);border-radius:10px;padding:10px;font-size:12.5px;line-height:1.55;resize:vertical;font-family:ui-monospace,Menlo,Consolas,monospace}\n.ed-form{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:2px}\n.ed-sec{background:var(--sheet);border:1px solid var(--faint);border-radius:10px;padding:8px 10px}\n.ed-sec summary{cursor:pointer;font-weight:700;font-size:12.5px;color:var(--seal);letter-spacing:.1em;user-select:none}\n.ed-grid{display:grid;grid-template-columns:1fr;gap:6px;margin-top:8px}\n.ed-field{display:flex;flex-direction:column;gap:2px}\n.ed-field label{font-size:11px;color:var(--muted)}\n.ed-field input,.ed-field select{width:100%;background:var(--paper);color:var(--ink);border:1px solid var(--rule);border-radius:6px;padding:5px 8px;font-size:12.5px;font-family:inherit}\n@media (max-width:480px){.hd{gap:6px;padding:8px 10px 8px 14px}.split{grid-template-columns:1fr}.split>div:first-child{border-right:none;border-bottom:1px solid var(--rule)}.rung i{display:none}}\n/* 手机屏上的小号小手机：名字下面一项一排，阶梯字缩小 */\n@media (max-width:320px){.card{padding:12px}.who .traits{grid-template-columns:max-content}.rung{font-size:11.5px}}\n@media (prefers-reduced-motion:reduce){.lg,.lg *{animation:none!important;transition:none!important}}\n<\/style>\n<\/head>\n<body>\n<div class=\"lg\" id=\"lg\">\n  <div class=\"hd\">\n    <span class=\"hd-s\" id=\"hds\"><\/span>\n    <span class=\"btn\" id=\"bView\" style=\"display:none\">看完整<\/span>\n    <span class=\"btn\" id=\"bEdit\">修改此楼<\/span>\n    <span class=\"btn\" id=\"bHist\">过往<\/span>\n  <\/div>\n  <div class=\"bd\" id=\"bd\"><\/div>\n  <div class=\"modal\" id=\"modal\" aria-hidden=\"true\">\n    <div class=\"row\"><b style=\"letter-spacing:.2em\">修改<\/b><span class=\"dim\" id=\"mfl\"><\/span><span style=\"flex:1\"><\/span><select id=\"edRole\" style=\"display:none;background:var(--sheet);color:var(--ink);border:1px solid var(--rule);border-radius:6px;padding:2px 6px;font-size:12px\"><\/select><span class=\"btn\" id=\"bEdMode\" style=\"display:none\">JSON 原文<\/span><\/div>\n    <div class=\"ed-form\" id=\"edForm\" style=\"display:none\"><\/div>\n    <textarea id=\"ed\" spellcheck=\"false\" aria-label=\"这一楼的状态栏原文\"><\/textarea>\n    <div class=\"row\"><span class=\"btn\" id=\"bSave\">存回原楼层<\/span><span class=\"btn\" id=\"bRevert\">撤回<\/span><span class=\"btn\" id=\"bClose\">关闭<\/span><span class=\"dim\" id=\"hint\" role=\"status\"><\/span><\/div>\n  <\/div>\n<\/div>\n<script>\n(() => {\n  const q = id => document.getElementById(id);\n  const lg = q('lg');\n  // 小手机注入：chat() 给酒馆的聊天数组，save(楼层, 全文) 存回那一楼；正文里的卡片另有 floor（固定看这一楼）、inline、resize(高度)\n  const host = window.frameElement && window.frameElement.__host;\n\n  // 子宫、口部有往里推的阶梯；足部、胸部没有，脚累、下巴、乳头是轻重三态\n  const LADDERS = {\n    子宫: { stages: ['紧闭', '软化', '微张', '回应', '卡入', '入宫'], key: '宫口', max: 6, extra: '锁宫', tips: '宫口阶段' },\n    口部: { stages: ['舔', '含住', '满口', '抵喉', '入喉', '齐根'], key: '喉', max: 5, tips: '喉阶段' },\n    臀部: { stages: ['闭着', '揉松', '容指', '过环', '入里', '抵弯', '过弯'], key: '后穴', max: 6, tips: '后穴阶段' },\n  };\n  const STATES = { 脚累: ['轻松', '发紧', '抽筋'], 下巴: ['轻松', '发紧', '撑不住'], 乳头: ['软', '挺', '肿'] };\n  // 每段的完整行看哪一栏、日常行看哪一栏（契约“部位各段可能整段缺失”）\n  const PARTS = [\n    { name: '子宫', full: '宫口', daily: '开宫' },\n    { name: '口部', full: '喉', daily: '口技' },\n    { name: '足部', full: '脚累', daily: '足技' },\n    { name: '胸部', full: '胸上', daily: '乳交' },\n    { name: '臀部', full: '后穴', daily: '后穴经历' },\n  ];\n  const PAPER = ['#6b6a66', '#8a6d5a', '#b5615a', '#b8434a', '#a12a3a', '#8e1b2e', '#6d1023'];\n  // 夜间底色深，纸面那套深红后几级看不见，换一套亮的\n  const NIGHT = ['#a39d92', '#c49a82', '#d98577', '#e0707a', '#e65f72', '#ea5a74', '#e0566f'];\n  const shade = frac => (lg.dataset.theme === 'night' ? NIGHT : PAPER)[Math.round(frac * 6)];\n\n  // 旧楼层的旧名：照新名显示、查说明\n  // 11-14 怕痒、柔韧、乳头三组去掉前缀，旧楼层的写法照新名显示和查说明（柔韧常就是中）\n  // 11-15【清理】改名：没清理＝未清理、清理过＝已清理\n  const OLD = { 没清理: '未清理', 清理过: '已清理', 怕痒强: '强', 怕痒中: '中', 怕痒弱: '弱', 柔韧好: '好', 柔韧常: '中', 柔韧差: '差', 乳头敏感: '敏感', 乳头寻常: '寻常', 乳头迟钝: '迟钝', 花苞: '雀啄', 铁关: '金石', 双关: '瓮城', 泉眼: '醴泉', 含羞: '惊鸿', 馋嘴: '纳川', 针眼: '芥子', 紧攥: '握固', 棉窝: '柳绵', 果冻: '回澜', 温泉: '华清', 吞吐: '潮信', 丝绸: '天衣', 心尖: '灵犀', 暖炉: '燧火', 引信: '醍醐', 逆回: '如初', 留门: '待晓', 吮吸: '回应' };\n  // 点开说明：文案以 前端文案清单.md 的定稿为准（小猫出稿、哥哥定），改文案改那份清单再换进来\n  const TIPS = {\n      \"娇小\": \"个子矮、骨架小，小穴天生较浅。\",\n      \"纤细\": \"个子不矮、身段清瘦，臀腿不显肉，深顶时小腹容易显出形状。\",\n      \"匀称\": \"身段不胖不瘦，腰臀线条顺畅，肉感匀称。\",\n      \"丰满\": \"腰收得住，臀腿饱满有肉，撞上去软肉直颤。\",\n      \"丰腴\": \"全身丰软，腰腹也带着软肉，压上去温软绵密。\",\n      \"纯情害羞\": \"羞于看也羞于说，只会挡脸、并腿、咬唇，藏的动作常被水声和颤抖拆穿。\",\n      \"温柔体贴\": \"先顾着对方感受、顺着动作配合，直到被顶得顾不上体贴时才露出真反应。\",\n      \"傲娇嘴硬\": \"嘴上逞强否认，身体却诚实地湿透夹紧；松口也只肯换个别扭说法。\",\n      \"高冷禁欲\": \"话少冷静、不露情绪，动情后句子先被撞断，脸上还强撑着冷淡。\",\n      \"娇气怕痛\": \"一点酸胀就委屈喊疼、推拒撒娇，一边哼唧讨价还价，条件里透出真正想要什么。\",\n      \"强势御姐\": \"习惯按着对方定节奏；一旦主导权被夺走，嘴里的命令说到一半就变了调。\",\n      \"爽朗直率\": \"大方直接不扭捏，偏偏被顶到陌生的深处时卡了壳，找不到词说出口。\",\n      \"妩媚撩人\": \"习惯带笑迎合、主动勾人，直到被干乱节奏，再撑不住那份从容。\",\n      \"胆小怯懦\": \"容易受惊瑟缩，稍微重一点就往后躲，害怕时抓紧的偏偏正是弄怕她的人。\",\n      \"痴迷依恋\": \"眼里只有心上人，越近越想贴上去；做过之后可能会把被顶进深处当成占有的证明，主动迎上去。\",\n      \"本色\": \"把性当成私密又羞耻的事，需要足够的理由。\",\n      \"动摇\": \"嘴上不承认也不主动，事后却会走神想起，被提起就羞恼。\",\n      \"默许\": \"对方开口便不再拒绝，只是还得按性子给自己找个台阶。\",\n      \"暗求\": \"想要时会用很小的动作暗示，做完又嘴硬不认。\",\n      \"坦诚\": \"人前看不出异样，只有单独在心上人面前才说得出想要。\",\n      \"沉溺\": \"坦然承认身体和心里的需要，本来的性情和底线不变。\",\n      \"紧闭\": \"宫口紧紧合拢，龟头顶上去只碰得到紧实的软壁。\",\n      \"软化\": \"被动情的水液和顶弄泡软，龟头压上去有了塌陷的余地。\",\n      \"微张\": \"软肉中央磨开一道细缝，龟头抵上去能摸到微张的边缘。\",\n      \"回应\": \"宫口对龟头有了动静，顺着体质吮吸、啄咬或往外顶推。\",\n      \"卡入\": \"龟头挤进宫口卡住一半，整圈软肉绷紧箍着。\",\n      \"入宫\": \"龟头整颗挤过宫口滑进子宫腔，内壁贴着肉棒包裹上来。\",\n      \"锁宫\": \"宫口收紧锁死，把龟头咬在子宫里，没放松下来拔不出来。\",\n      \"极难\": \"宫口高悬，非得顶压住宫口连着高潮才算数，够不着就打不开。\",\n      \"偏浅\": \"小穴天生较浅，肉棒没进多少就撞上宫口。\",\n      \"适中\": \"小穴深浅适中，动情湿透后能顺畅容纳深入。\",\n      \"偏深\": \"小穴天生幽深，动情延展后能吃进更长一截。\",\n      \"下沉\": \"上身竖直时子宫往下沉，小穴变浅，宫口迎着龟头。\",\n      \"斜沉\": \"上身半躺或前倾时骨盆略低，子宫微微下沉。\",\n      \"水平\": \"平躺或侧卧时骨盆与胸口齐平，小穴深浅不增不减。\",\n      \"上溜\": \"塌腰跪趴或垫高臀部时子宫往深处溜，小穴被拉长。\",\n      \"未触底\": \"肉棒还没探到小穴尽头，够不着宫口。\",\n      \"抵住宫口·露出\": \"龟头已经顶到宫口，小穴外还露着一截肉棒。\",\n      \"顶压宫口\": \"龟头抵住宫口往里压，把小穴往深处撑长一截。\",\n      \"卡入·露出\": \"龟头卡进宫口一半，小穴外还露着一截肉棒。\",\n      \"入宫·未触底\": \"龟头已经进入子宫腔，离宫底还有余地。\",\n      \"入宫·齐根\": \"龟头进入子宫，整根肉棒全部没入。\",\n      \"入宫·顶推宫底\": \"龟头抵到宫底，每往前送一下都把子宫往深处顶高。\",\n      \"入宫·抵死\": \"宫底已经被顶到头再也没法让，外面还露着一截肉棒。\",\n      \"有经验·没开过宫\": \"小穴有过经验，宫口和子宫里面还是第一次。\",\n      \"开过几次\": \"记得宫口被顶开的感觉，虽有阻力，知道怎么放松。\",\n      \"开过很多次\": \"宫口已经熟稔，龟头一抵上去就会自己软下来。\",\n      \"舔\": \"嘴唇和舌尖在肉棒外面舔弄。\",\n      \"含住\": \"张嘴把龟头含在唇舌间。\",\n      \"满口\": \"肉棒塞满口腔，龟头顶到上颚和舌根。\",\n      \"抵喉\": \"龟头越过舌根，顶在喉口上。\",\n      \"入喉\": \"龟头撑开喉口进入咽喉，堵住呼吸。\",\n      \"小口\": \"嘴小，含住肉棒时唇圈绷紧，含不了多久下巴就发酸。\",\n      \"常口\": \"嘴型适中，含纳时唇舌贴合。\",\n      \"阔口\": \"嘴型宽裕，连着含许久下巴也撑得住。\",\n      \"反射强\": \"喉口生理反射强烈，龟头一抵上去就收缩干呕，要多适应几回。\",\n      \"反射中\": \"顶到喉口时会泛起干呕，稳住适应几次才能顺下去。\",\n      \"反射弱\": \"喉口反射轻，稍微抵着停一停就能吞进喉里。\",\n      \"气短\": \"气短，肉棒一进喉咙很快就憋不住，急着退出来换气。\",\n      \"气平\": \"气息平平，进喉后能憋上一阵再退出来喘气。\",\n      \"气长\": \"气息绵长，被肉棒堵着喉咙也能多憋一阵。\",\n      \"未及喉\": \"只含在口腔里，龟头还没够到喉口。\",\n      \"抵喉·露出\": \"龟头顶在喉口上，嘴外还露着一截肉棒。\",\n      \"入喉·露出\": \"龟头已经进到喉里，嘴外还露着一截肉棒。\",\n      \"撑不住\": \"下巴酸麻得张不开，得吐出来歇息。\",\n      \"空\": \"嘴里没有精液。\",\n      \"含着\": \"精液含在舌面和口腔里，还没咽也没吐。\",\n      \"咽了\": \"把射进嘴里的精液咽了下去。\",\n      \"吐了\": \"张嘴把嘴里的精液吐了出来。\",\n      \"漏了\": \"嘴里含不住，精液混着口水从嘴角漏出来。\",\n      \"呛了\": \"精液冲上喉口没来得及咽，呛得咳嗽流泪，甚至从鼻子里出来。\",\n      \"没含过\": \"第一次含肉棒，收牙和摆舌头都很生涩。\",\n      \"含过\": \"含过几回，懂得用唇舌吮吸，还没进过喉咙。\",\n      \"会入喉\": \"有过深喉的经验，知道怎么放松喉口。\",\n      \"精心\": \"常泡脚抹油，从脚背到脚跟都养得软嫩。\",\n      \"随意\": \"平时顾不上护脚，脚底和脚跟带着点薄糙。\",\n      \"刚保养过\": \"当天做过保养，双脚又软又滑。\",\n      \"平常\": \"处于平时的自然状态，软硬跟保养习惯走。\",\n      \"干糙\": \"好些天没顾上打理，脚跟和脚底有些干涩。\",\n      \"素\": \"趾甲没涂颜色，透着本来的淡粉色。\",\n      \"涂了\": \"趾甲涂着颜色或款式，甲面硬滑。\",\n      \"剥落\": \"甲油磨掉了尖，或甲油胶长出一截翘了边，碰上去有棱。\",\n      \"没用过\": \"第一次用脚，两只脚掌对不齐、使不上力，容易滑开。\",\n      \"用过\": \"用脚做过几回，稳得住节奏。\",\n      \"软\": \"乳头平软地伏在乳晕上。\",\n      \"挺\": \"受凉或动情，乳头充血立起来。\",\n      \"慢热\": \"身子热得慢，快到时一分心就掉回去，要更久、更对路的刺激。\",\n      \"没见过\": \"从没见过真的肉棒，心里没尺，看什么尺寸都觉得大得装不下。\",\n      \"生理书\": \"只见过课本上的平面图，认得标准名称，对勃起后的热度、青筋和分量毫无概念。\",\n      \"片里漫画\": \"眼光被夸张的画面拉高，普通尺寸觉得小，真碰上大的又被实物的压迫感吓到。\",\n      \"见过一个\": \"只见过一根肉棒，那根就是心里的尺；遇上别人比得出大小，却不知道哪个才算寻常。\",\n      \"见过几个\": \"心里有以前见过的几根肉棒做参照，是长是短一眼就能比出落差。\",\n      \"见过很多\": \"见过的肉棒多，寻常尺寸毫无波澜，只有罕见的尺寸才会稀奇、认真对待。\",\n      \"宫口朝前\": \"宫口朝向身前，从正面进入时正好对准，开宫难度适中。\",\n      \"宫口朝后\": \"宫口朝向后方，要从背后斜向上顶才对得准，较难顶开。\",\n      \"宫颈低垂\": \"宫口垂得低，小穴也浅一截，龟头进去几乎一直贴着宫口，容易顶开。\",\n      \"宫颈高悬\": \"宫口高悬在深处，小穴较深，要骨盆下沉且方向对准才够得着，极难顶开。\",\n      \"浅子宫\": \"宫腔窄浅，入宫后很快顶到宫底，射进不多精液就会灌满。\",\n      \"中子宫\": \"宫腔深浅适中，能稳稳容纳闯进来的肉棒与精液。\",\n      \"深子宫\": \"宫腔幽深宽裕，入宫后还能往里深送一大截，能存下许多精液。\",\n      \"天生松软\": \"宫口天生松软，不用前戏动情也不要高潮，只要不猛撞，顺着往里压就能一路滑进子宫。\",\n      \"偏松\": \"抵着宫口时快感涨得快，磨开也快，该要的高潮照旧。\",\n      \"常规\": \"宫口松紧寻常，靠动情和高潮一步步磨开。\",\n      \"偏紧\": \"宫口紧，抵着时快感涨得慢，要多磨一阵才松动。\",\n      \"雀啄\": \"宫口肉厚，中间一道软缝，被顶时会自己一张一合地啄着龟头。\",\n      \"金石\": \"宫口厚而韧，前面怎么顶都只凹一点，撑到头时整圈一下松开。\",\n      \"重瓣\": \"宫口叠着几层软肉环，撑开一层，里面一层又裹上来。\",\n      \"瓮城\": \"宫口分里外两道，外口张开含住龟头后，里面还有一道闭着的内口。\",\n      \"醴泉\": \"宫口水多，每被撞一下就往外涌出一股热液。\",\n      \"惊鸿\": \"宫口怕重不怕轻，顶重了就收紧往上缩，轻磨久了才慢慢松开，放松信任时更快。\",\n      \"纳川\": \"宫口松软，高潮时会自己往下沉，张开口把龟头往子宫里吸。\",\n      \"芥子\": \"宫口小而紧，卡入时整圈绷紧勒住龟头；锁宫锁得更死，拔出时最难。\",\n      \"走珠\": \"宫口圆滑，顶快了龟头就从旁边滑开，放慢稳住才贴得住。\",\n      \"沉璧\": \"动情后宫口会自己往下沉，离得更近、更好对准。\",\n      \"润物\": \"宫口吃软不吃硬，原本要高潮才开的阶段，慢慢久磨也能一点点化开。\",\n      \"握固\": \"宫壁厚而紧，收缩着把龟头整个握住；锁宫锁得更死、解得更慢。\",\n      \"柳绵\": \"宫壁软而厚，龟头一顶就塌陷下去，四面软肉涌上来裹住。\",\n      \"回澜\": \"宫壁厚实有弹性，被挤压后会回弹往外推。\",\n      \"华清\": \"宫内又热又湿，内壁布满细褶，进去就被热液和细褶缠住。\",\n      \"潮信\": \"宫壁会自己一阵阵收缩，不动时也在吸着龟头。\",\n      \"天衣\": \"宫壁顺滑，贴着龟头却不勒。\",\n      \"灵犀\": \"宫底有一处敏感点，龟头一碰到整个子宫就痉挛，容易直接高潮。\",\n      \"燧火\": \"宫内比小穴烫，抽送越久里面越烫。\",\n      \"云深\": \"宫底软，顶到底还会往上让出一大截余地，越放松让得越多。\",\n      \"壁立\": \"宫底厚而硬，顶到底就结结实实停住，分毫不让。\",\n      \"封坛\": \"射精时把精液往深处吸，拔出几乎不倒流，在宫内留存得更久。\",\n      \"贪杯\": \"子宫比常人更能装，灌满后小腹鼓起明显。\",\n      \"漏壶\": \"宫口合不严，精液存不住，坐着躺着不动也会慢慢往外渗。\",\n      \"醍醐\": \"宫口沾到精液就往里抽缩，被射上宫口或灌入宫内那一下快感猛涨，可能直接高潮。\",\n      \"朝露\": \"宫壁吸收精液快，小腹的满胀感很快化作暖意散开。\",\n      \"余醺\": \"宫内还存着精液时深处微微发热，比平时更容易动情。\",\n      \"念旧\": \"只要是进过子宫的人，下次再抵上宫口一碰就软，推得更快。\",\n      \"初春\": \"只认第一个进过子宫的人，对他宫口一碰就软，对旁人反而更难开。\",\n      \"如初\": \"每场过后宫口都长回原样，每次都和第一次一样紧。\",\n      \"待晓\": \"入宫后宫口要睡一觉才合严，当天再来还半开着。\",\n      \"空谷\": \"开过宫后，隔一天没被进过子宫深处就发空发坠，空得越久下次抵上宫口越容易去。\",\n      \"慧根\": \"身体学得快，入宫几回就变得熟稔。\",\n      \"巧舌\": \"舌头灵活有力，含着时能自己翻花样，只舔和含住不累下巴。\",\n      \"生津\": \"口水多，肉棒一塞满嘴就顺着嘴角往下淌。\",\n      \"绛唇\": \"嘴唇敏感，被磨蹭撑开时自己也会动情，单靠含着也能到高潮。\",\n      \"通幽\": \"喉口往下顺畅不挡，入喉后往下吞得更快。\",\n      \"伤弓\": \"喉口记仇，被硬压一次就会缩紧，这一场磨出的适应全部作废。\",\n      \"叩关\": \"喉口敏感，被龟头抵着稳住时会小小动情。\",\n      \"缠丝\": \"入喉后喉咙一圈圈收紧夹住；退出来要慢，猛退会呛咳、得多歇一阵。\",\n      \"顺流\": \"吞咽快，龟头顶着喉口射进来也来得及咽下去，不呛。\",\n      \"含章\": \"嘴闭得紧，射进嘴里的精液不从嘴角漏出。\",\n      \"溯洄\": \"喉咙敏感，含在嘴里射都容易呛，顶着喉口射一定呛。\",\n      \"绕梁\": \"精液味道留得久，喝水漱口都不散，睡一觉才散。\",\n      \"识途\": \"喉口记得被撑开的感觉，过过一次喉口，往后每场都更容易放行。\",\n      \"守拙\": \"嘴和舌头再熟练，喉口每次也都要重新磨开。\",\n      \"高弓\": \"足弓高，两只脚掌合拢中间有道凹槽，裹得住肉棒。\",\n      \"常弓\": \"足弓适中，两只脚掌合拢能贴住肉棒。\",\n      \"平足\": \"脚底平坦，两只脚合起来裹不住，只能夹或踩着磨。\",\n      \"强\": \"脚底很怕痒，动情后痒意会转成强烈的酥麻快感，一停下又变回痒。\",\n      \"弱\": \"脚底不太怕痒，被挠或舔脚心时反应平淡。\",\n      \"好\": \"脚腕柔韧，两只脚掌对夹也能撑上许久，不易发紧抽筋。\",\n      \"差\": \"腿脚偏僵，对夹撑不了多久就发紧抽筋。\",\n      \"抽筋\": \"脚背或小腿绷紧抽痛，得停下来歇缓一阵才回得来。\",\n      \"会美甲\": \"自己涂得匀、边缘干净，款式和甲油胶都做得出来。\",\n      \"不会美甲\": \"自己只涂得了纯色甲油，容易涂出边、留刷痕气泡，做款式得去店里或找人做。\",\n      \"凝脂\": \"脚底和脚跟天生软嫩不起茧，平常也像刚保养过一样软，很久不管才干糙。\",\n      \"沁汗\": \"脚汗多，紧张或动情很快就潮，光脚夹容易滑、丝袜里发潮，被闻被舔更难为情。\",\n      \"印雪\": \"脚上皮肤薄，被用力握、揉、咬过的地方会留红印，睡一觉才消。\",\n      \"酥心\": \"脚心和情欲连得近，不用等湿透，痒意就比常人更早转成酥麻，连不太怕痒的动情后也会转。\",\n      \"知足\": \"用脚踩、夹肉棒时自己也有感觉，但只靠用脚到不了高潮。\",\n      \"灵趾\": \"脚趾修长灵活，光脚时没熟练也能勾夹龟头，丝袜里勾得住、夹不紧。\",\n      \"弯月\": \"两只脚掌合拢时能往里弯，比原本的足弓裹得更深一层。\",\n      \"学步\": \"两只脚总是对不齐，学得慢，要多练许多场才熟练。\",\n      \"A\": \"浅浅一层软肉，单手就盖得住，揉下去贴着胸骨，乳头更显；乳交夹不住，只能蹭。\",\n      \"B\": \"小巧一团，单手刚好盖住，揉得到薄软肉下的胸骨，乳头显眼；乳交夹不住，只能磨蹭。\",\n      \"C\": \"大小适中，一只手刚好握满。\",\n      \"D\": \"饱满圆润，单手抓上去沉甸甸地撑满掌心，动起来晃动明显。\",\n      \"E\": \"丰隆饱满，一只手握不住，要两只手合捧一只。\",\n      \"F\": \"沉甸甸坠在胸前，双手捧着软肉还会往指缝外溢，跪趴时垂落明显。\",\n      \"G\": \"分量沉重，两只手托着一只都嫌沉，晃动久了扯得胸口发胀。\",\n      \"半球\": \"上下一样浑圆，托起来、躺下都是圆的，乳交包得住。\",\n      \"水滴\": \"上半平、下半满，重量坠在下面，乳头微翘，乳交包得住。\",\n      \"圆锥\": \"底盘窄、往前收尖，乳头顶在最前面，乳交包得浅。\",\n      \"圆盘\": \"底盘宽而扁，贴着胸口铺开，晃动少，乳交包得浅。\",\n      \"纺锤\": \"乳身修长，往前又往下，晃动最大、跪趴时垂得最长，乳交能从下往上裹住一截。\",\n      \"挺实\": \"紧实有弹性，躺下也立着，晃动少，捏下去有回弹。\",\n      \"绵软\": \"乳肉绵软，躺下往两边摊，动起来晃得大，手指按下去能陷进去。\",\n      \"聚拢\": \"两只挨得近，不用挤就自带一道乳沟。\",\n      \"外扩\": \"中间隔开，躺下更往两边散；乳交要用手往中间推才合得拢，松手就散。\",\n      \"迟钝\": \"乳头感觉迟钝，揉捻难起反应；动情靠的是被看、被说的羞耻感。\",\n      \"上翘\": \"臀线从腰下高高翘起，站着也显弧度，跪趴塌腰时顶得最高。\",\n      \"浑圆\": \"两侧与上下都饱满浑圆，坐下时软肉往四周摊开一圈。\",\n      \"扁平\": \"臀部轮廓平缓，软肉贴着骨盆，跪趴时也撅不起多少弧度。\",\n      \"紧实\": \"臀肉紧致有韧劲，捏下去回弹利落，撞上去晃动很小。\",\n      \"软弹\": \"臀肉饱满有弹性，抓握时手指陷进一截，撞上去荡开层层臀浪。\",\n      \"软糯\": \"臀肉绵软丰润，一抓整根手指都陷进去，被压着就往两边摊开，撞一下晃动许久。\",\n      \"紧\": \"后穴入口天生紧窄，哪怕做足润滑，也得抵着入口多磨几回才肯慢慢松开。\",\n      \"松\": \"后穴入口天生偏松，润滑充足时揉开外圈，抵着停一停就能顺进去。\",\n      \"泛红\": \"臀肉表面浮起一层薄红，过一阵就会自己消退。\",\n      \"红印\": \"臀上印着清晰的红痕，要睡一觉才消得掉。\",\n      \"未清理\": \"还没用灌肠器专门清理过，只上厕所或冲洗外面不算，最多探入手指，肉棒进不去。\",\n      \"清理中\": \"正拿灌肠器清理着，还没弄完，这会儿后面还不能碰。\",\n      \"已清理\": \"用灌肠器专门把里面清理干净了，还得她肯配合才能进；过了大半天或睡一觉后需重新清理。\",\n      \"闭着\": \"后穴入口紧紧闭合，褶皱收拢，还没被揉开。\",\n      \"揉松\": \"沾着润滑在入口揉弄，外面那圈软肉放松下来。\",\n      \"容指\": \"入口已经能探进手指，再往里那圈软肉还紧绷着。\",\n      \"过环\": \"清理干净、做足润滑且她肯放松，龟头撑开入口两道紧环挤了进去。\",\n      \"入里\": \"龟头越过入口两道紧环，在里面温软的深处抽送进出。\",\n      \"抵弯\": \"龟头顶到里面深处那道弯，坠胀发疼，过不过得去看她放不放松，整场停在这儿也正常。\",\n      \"过弯\": \"抵住深处那道弯，等她整个人彻底放松下来，龟头才顺势滑过去顶到最深处。\",\n      \"未适应\": \"里面那道环还紧缩着，得做足润滑抵在入口稳住、不缩开地慢慢磨几回；没磨够就猛顶反而箍得更紧。\",\n      \"已过\": \"这一场已经撑开过入口两道环，退出来再往里送能直接进，不用重磨。\",\n      \"精液\": \"射进后穴的精液不会吸收，存留着动一动就往外漏，夹紧也只忍得住一阵，得去厕所才排得干净。\",\n      \"塞着\": \"后穴里塞着东西，入口一直被撑开，走路、坐下或弯腰时里面都顶着。\",\n      \"白虎\": \"天生无毛、光洁细腻，触感敏锐无遮挡。\",\n      \"蝶翼\": \"外阴瓣肉丰润微展如蝶翼，开合间紧致贴合。\",\n      \"微隙\": \"入口天生窄细如一线微隙，初入时包裹感极强。\",\n      \"敛囊\": \"外口收拢紧实、内里却柔韧有余地，进出时兜裹得紧。\",\n      \"玉环\": \"入口内侧有一圈紧致软肉环，每次进出都箍紧龟头。\",\n      \"千叠\": \"内壁褶皱密而细软，抽送时层层叠叠地摩擦过去。\",\n      \"细漪\": \"内壁布满细腻横纹，受刺激时像水波一样轻颤。\",\n      \"连珠\": \"腔道内分布着几道柔和凸起，一节节卡着柱身。\",\n      \"幽径\": \"通道曲折紧窄，深处弯转，顶进去时贴合得毫无空隙。\",\n      \"微垄\": \"内壁有纵向软肉脊，抽插时顺着柱身来回蹭磨。\",\n      \"含珠\": \"内壁靠前处藏着一粒敏感软珠，碰到就容易发颤动情。\",\n      \"点犀\": \"深处有一点格外敏感的软肉，顶准了快感会猛然蹿起。\",\n      \"双弦\": \"腔道两侧有两条紧韧软弦，进出时一左一右夹着磨。\",\n      \"柔藻\": \"内壁软肉如水藻般绵密缠绕，湿透后吸裹感更明显。\",\n      \"惊弦\": \"受刺激时内壁会突发细密震颤，一碰就一跳一跳地夹。\",\n      \"吞波\": \"越往深处越会自己往里吞吸，抽送时像有潮水往里拽。\",\n      \"衔珠\": \"高潮或动情时深处会一紧一松地含咬住龟头不放。\",\n      \"盈川\": \"天生爱液丰沛，没怎么前戏也很快湿滑成水。\",\n      \"逢春\": \"内里温润多汁，越是连着抽送水液越多、越滑顺。\",\n      \"怀温\": \"体内温度天生比常人偏高，一进去就被热意紧紧裹住。\",\n      \"卷云\": \"舌尖灵活会打卷，舔弄时能顺着冠沟兜圈包住。\",\n      \"猫苔\": \"舌面纹理略粗糙，舔过去带着细微颗粒感，刮蹭更麻。\",\n      \"樱口\": \"唇瓣小巧饱满、开合紧实，含住时唇圈把柱身勒得紧。\",\n      \"软腮\": \"两颊内侧软肉厚实，深含时贴着柱身挤压包裹。\",\n      \"虎齿\": \"齿列微有尖度，没收好时容易轻磕到，刻意轻咬又很刺激。\",\n      \"暖津\": \"口腔天生温热多津，一含上去就又热又滑。\",\n      \"喉锁\": \"咽喉开口紧窄，卡在喉口时那一圈箍得格外有力。\",\n      \"疾舌\": \"舌头动作快而连贯，能高频抖动舔弄敏感处。\",\n      \"藏锋\": \"平时把牙齿藏得极稳，含得再急也不容易刮疼。\",\n      \"玉棱\": \"上颚弧度清晰有棱，顶上去时能顺着摩擦龟头。\",\n      \"吸川\": \"含住时吮吸力道极稳，两颊一凹就把柱身往里吸。\",\n      \"鼻韵\": \"含满嘴时还能稳稳用鼻腔换气，哼出的鼻音顺着震动传过去。\",\n      \"疏喉\": \"咽喉通道宽顺少阻滞，适应后容易一路深吞进去。\",\n      \"微凉\": \"双脚平时偏凉，刚贴上去时带着一截清凉反差。\",\n      \"映青\": \"脚背肤薄白皙，隐约透出淡青血管，视觉与触感都很娇嫩。\",\n      \"素滑\": \"脚面和脚底皮肤天生细滑少纹路，摩擦时顺溜不刮。\",\n      \"怀暖\": \"双脚天生暖烘烘的，踩住或夹住时立刻把热意渡过去。\",\n      \"纤趾\": \"脚趾修长分明，合拢或拨弄时指缝也能夹住细节。\",\n      \"平掌\": \"脚掌宽平贴合面大，踩踏和夹压时受力很稳。\",\n      \"玉踝\": \"脚踝纤细骨感，握在手里一整圈刚好扣住。\",\n      \"劲弓\": \"足弓紧实有力量，两脚合夹时中间凹槽能把柱身卡牢。\",\n      \"绵跖\": \"脚底肉垫厚实绵软，踩揉或抵压时软绵有弹性。\",\n      \"圆踵\": \"脚跟圆润饱满，光脚蹭磨或抵着压迫时格外贴手。\",\n      \"凝酥\": \"胸乳肤质细腻如凝脂，视觉与手感都透着温润软滑。\",\n      \"弹雪\": \"乳肉紧致富有弹力，晃动或拍压后回弹得很快。\",\n      \"垂铃\": \"胸型饱满有垂坠感，俯身或跪趴时自然下垂晃荡。\",\n      \"展翼\": \"胸廓舒展、两峰微向外开，仰卧时向两侧自然铺开。\",\n      \"聚峰\": \"天生向中间聚拢，不用刻意挤就能夹出深沟。\",\n      \"双异\": \"左右胸围或敏感度略有差异，一侧更软或更怕碰。\",\n      \"蕴温\": \"胸口和乳肉比体表更暖，夹住时像埋进温热的软枕。\",\n      \"易酥\": \"胸部神经敏锐，揉捏久了整片胸口都会泛起酥麻感。\",\n      \"泌乳\": \"受刺激或特定时期会渗出乳汁，越揉越湿润香甜。\",\n      \"小樱\": \"乳头小巧精致，在乳晕上点缀得像颗小樱桃。\",\n      \"含苞\": \"乳头平时微陷或半含，受凉或动情才一点点挺出来。\",\n      \"朱印\": \"乳晕色泽偏红润鲜明，视觉上格外醒目。\",\n      \"淡雪\": \"乳晕颜色浅淡接近肤色，透着干净稚嫩感。\",\n      \"莲籽\": \"乳头圆润紧实像颗莲子，捏在指尖很有存在感。\",\n      \"深黛\": \"乳晕颜色深沉浓郁，对比白皙胸脯反差明显。\",\n      \"丰蕊\": \"乳头饱满偏大，含咬或夹蹭时存在感十足。\",\n      \"挺梢\": \"乳头天生微翘立起，隔着薄衣也容易顶出轮廓。\",\n      \"骤立\": \"受冷风或轻触的瞬间就会猛地立硬起来。\",\n      \"紧阖\": \"平时两瓣臀肉和臀缝合得紧，拨开时能感到明显阻滞。\",\n      \"软腻\": \"臀肉细滑柔腻，手掌贴上去揉推时像揉一团暖玉。\",\n      \"幽壑\": \"臀瓣厚实、臀缝深陷，夹紧时能把柱身埋进深沟。\",\n      \"蜂腰\": \"腰肢极细而下接丰臀，从背面看腰臀落差格外惊人。\",\n      \"高翘\": \"臀峰位置高且挺翘，站姿或俯身时弧度自然高耸。\",\n      \"敛胯\": \"骨盆偏窄、胯部内收，后入时紧贴感更明显。\",\n      \"留丹\": \"臀上肤色易受刺激泛红，轻轻几下就透出红晕。\",\n      \"浪涌\": \"臀肉丰厚松软，每次撞击都会顺着余波荡出一圈臀浪。\",\n      \"暖臀\": \"臀部体温偏高、贴靠上去暖融融的，冬日或赤裸时尤甚。\",\n      \"紧环\": \"后穴外环紧束有力，刚抵上去时必须稳住慢慢撑开。\",\n      \"重关\": \"后穴内外两道括约肌都很清晰，过完外环还有第二道关。\",\n      \"曲径\": \"后庭通道微弯，深入时必须顺着弧度调整角度。\",\n      \"叠襞\": \"入口周围与内壁褶皱繁密，撑开时层层摩擦过去。\",\n      \"错纹\": \"内壁纹理交错细密，抽送时各个方向都有刮蹭感。\",\n      \"翻瓣\": \"用力抽出时入口软肉会跟着微微外翻，再顶进去又卷回。\",\n      \"暗磨\": \"越是停在里面不动，深处肠壁越会悄悄蠕动贴磨。\",\n      \"骤咬\": \"快感或惊吓来得太急时，括约肌会猛地收缩死死咬住。\",\n      \"前敏\": \"隔着前壁能清晰感受到前方敏感点的震动，前后一齐夹击更受不了。\"\n  };\n  // 同一个词在不同栏意思不同（齐根、轻松、熟练、寻常……），按栏查；小腹的“无”“明显”太泛，也按栏查\n  const SCOPED_TIPS = {\n      \"难度\": {\n          \"易\": \"宫口低垂贴着龟头，高潮或久磨都能顶开。\",\n          \"中\": \"正面正对宫口，每推进一级都要高潮。\",\n          \"难\": \"宫口偏后，每推进一级都要连着高潮才松口。\"\n      },\n      \"小腹\": {\n          \"无\": \"小腹平坦，看不出里面的形状。\",\n          \"隐约\": \"小腹微微浮起一点轮廓，按上去摸得到。\",\n          \"明显\": \"小腹被里面的肉棒或精液撑起清晰的弧度。\",\n          \"被顶大\": \"小腹被撑大一圈，鼓胀发紧。\"\n      },\n      \"开宫经历\": {\n          \"没经验\": \"小穴和宫口都是第一次，撑开时阻力大。\"\n      },\n      \"喉阶段\": {\n          \"齐根\": \"整根肉棒全部吞进嘴里，嘴唇贴上小腹。\"\n      },\n      \"含深\": {\n          \"齐根\": \"整根肉棒全部含进嘴里，嘴唇贴着小腹。\"\n      },\n      \"下巴\": {\n          \"轻松\": \"才含没多久，两颊和下巴还轻松。\",\n          \"发紧\": \"连着含了一阵，腮帮和下巴开始发酸发紧。\"\n      },\n      \"口技\": {\n          \"熟练\": \"唇舌与深喉都很熟练，进喉前懂得先换气。\"\n      },\n      \"保养习惯\": {\n          \"寻常\": \"日常洗脚打理，双脚干净、软硬适中。\"\n      },\n      \"脚累\": {\n          \"轻松\": \"脚腕和足弓还轻松有力。\",\n          \"发紧\": \"连着用脚一阵，脚背和脚腕开始发酸发紧。\"\n      },\n      \"足技\": {\n          \"熟练\": \"力道和快慢拿捏自如，光脚时能用脚趾勾夹龟头。\"\n      },\n      \"乳交\": {\n          \"没做过\": \"第一次用胸夹，手推不拢、胸往下滑，节奏容易乱。\",\n          \"做过\": \"用胸做过几回，拢得稳肉棒。\",\n          \"熟练\": \"自己拿捏节奏，夹、蹭、用乳头刮龟头换着来。\"\n      },\n      \"高潮难易\": {\n          \"敏感\": \"体质敏感，稍微撩拨就很快攀上高潮；余韵里再碰容易连着去。\",\n          \"寻常\": \"反应不快不慢，刺激对路就能到高潮。\"\n      },\n      \"怕痒\": {\n          \"中\": \"脚底怕痒，动情后痒意会转成酥麻，一停下又变回痒。\"\n      },\n      \"柔韧\": {\n          \"中\": \"脚腕柔韧适中，连着用脚一阵开始发紧，用久了会抽筋。\"\n      },\n      \"乳头\": {\n          \"敏感\": \"乳头敏感，一吸咬揉捏就很快动情、容易肿，玩得久而对路时只靠玩胸也能到高潮。\",\n          \"寻常\": \"乳头敏感度寻常，玩弄时会慢慢动情，只靠玩胸到不了高潮，连着弄一阵才肿。\"\n      },\n      \"乳头状态\": {\n          \"肿\": \"充血红肿，一碰就又刺又麻，睡一觉才消，衣服蹭到都有感觉。\"\n      },\n      \"留印\": {\n          \"易\": \"臀上皮肤娇嫩，抓握或拍打稍微重一点就泛红，留下一道道清晰的指印。\",\n          \"中\": \"皮肤留印寻常，轻揉慢拍不显，用力抓掐或拍打才会浮起红印。\",\n          \"难\": \"臀上皮肤不易显印，寻常抓拍不留痕迹，非得下重手才会红肿起来。\"\n      },\n      \"入口\": {\n          \"中\": \"后穴入口松紧寻常，做足润滑揉软后，抵住适应两回就能放行。\"\n      },\n      \"印子\": {\n          \"肿\": \"臀肉红肿发烫，两三天都消不下去，坐下或躺平压着都会疼。\"\n      },\n      \"后穴经历\": {\n          \"没经验\": \"后穴还是第一次，被撑开时便意一涌上来就慌着夹紧，越夹越箍得疼。\",\n          \"做过\": \"后穴被进过几回，知道那股便意只是感觉，懂得慢慢放松入口。\",\n          \"熟练\": \"后穴已经熟稔，入口容易揉开，润滑充足且放松时单靠后面也可能到高潮。\"\n      },\n      \"后穴里\": {\n          \"空\": \"后穴里面是空的，没有精液也没有塞着东西。\"\n      },\n      \"臀交\": {\n          \"没做过\": \"第一次用屁股夹，腰塌不住、两边拢不稳，节奏一快就散。\",\n          \"做过\": \"用臀缝夹过几回，拢得住肉棒、稳得住节奏。\",\n          \"熟练\": \"塌腰发力与快慢拿捏自如，臀缝裹着肉棒磨得稳当。\"\n      }\n  };\n  const tip = (v, scope = '') => SCOPED_TIPS[scope]?.[v] ?? TIPS[v];\n\n  const LS = 'body_record_';\n  const get = (k, d) => { try { const v = localStorage.getItem(LS + k); return v === null ? d : v; } catch (e) { return d; } };\n  const put = (k, v) => { try { localStorage.setItem(LS + k, v); } catch (e) { /* 存不了就只在本次生效 */ } };\n  const folded = () => { try { return JSON.parse(get('fold', '[]')); } catch (e) { return []; } };\n\n  const esc = s => String(s ?? '').replace(/[&<>\"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;' })[c]);\n  const note = s => { s = String(s ?? ''); const m = s.match(/\\s*(?:——|—|--)\\s*/); return !m ? [s.trim(), ''] : [s.slice(0, m.index).trim(), s.slice(m.index + m[0].length).trim()]; };\n  const segs = s => String(s ?? '').split(/[｜|]/).map(x => x.trim()).filter(Boolean);\n  const numOf = (re, s) => { const m = String(s ?? '').match(re); return m ? parseFloat(m[1]) : null; };\n  const norm = s => String(s ?? '').replace(/\\s+/g, '');\n\n  // 死紧：卡在哪一级从【子宫】括号里取，四句整句照定稿；认不出卡在哪就不给说明\n  const TIGHT_TIPS = {\n      \"卡在软化\": \"宫口死紧，动情的水液泡不软它，湿透后还要抵着宫口反复久磨才肯软化。\",\n      \"卡在微张\": \"宫口死紧，非得顶压住宫口、连着比平时多高潮一次，才磨得开细缝。\",\n      \"卡在卡入\": \"宫口死紧，必须先对准宫口稳稳抵住一阵、不躲不偏，再高潮才卡得进去。\",\n      \"卡在入宫\": \"宫口死紧，卡入后得停着不动，等高潮过后整个人松下来的那一下才压得进子宫。\"\n  };\n  function tightTip(v) {\n    const g = v.match(/卡关[级：:\\s]*([^）)]+)/), at = g && (OLD[g[1].trim()] ?? g[1].trim());\n    return at ? TIGHT_TIPS[`卡在${at}`] : undefined;\n  }\n  function tag(v, cls = '', scope = '') {\n    const lock = /未知/.test(v), isNew = /（新）|\\(新\\)/.test(v);\n    v = v.replace(/（新）|\\(新\\)|🔒/g, '').trim();\n    v = OLD[v] ?? v;\n    v = v.replace(/·漏出/g, '·露出'); // 长度差档 11-14 改名，旧楼层照新名显示\n    const key = v.replace(/[（(].*?[）)]/g, '').trim(), hint = !lock && (key === '死紧' ? tightTip(v) : tip(OLD[key] ?? key, scope));\n    return `<span class=\"tag${lock ? ' lock' : ''}${isNew ? ' new' : ''}${cls ? ' ' + cls : ''}\"${hint ? ` data-tip=\"${esc(hint)}\"` : ''}>${lock ? '🔒 未揭晓' : esc(v)}<\/span>`;\n  }\n  const tags = v => segs(v).flatMap(s => s.split(/[＋+]/)).filter(s => s.trim() !== '无').map(s => tag(s)).join('');\n  const plainTags = v => segs(v).map(s => tag(s)).join('');\n  // 几项都没揭晓（未知🔒＋未知🔒）只画一个锁\n  const tp = (v, scope = '') => {\n    const k = String(v ?? '').replace(/[（(].*?[）)]/g, '').trim(), t = tip(k, scope);\n    return t ? `<span class=\"tp\" data-tip=\"${esc(t)}\" data-k=\"${esc(k)}\">${esc(v)}<\/span>` : esc(v);\n  };\n  const multi = (s, scope = '') => s.split(/[＋+]/).filter(x => x.replace(/（新）|\\(新\\)/g, '').trim() !== '无')\n    .filter((x, i, a) => !/未知/.test(x) || a.findIndex(y => /未知/.test(y)) === i).map(x => tag(x, '', scope)).join('');\n  // 一栏按｜分几格时每格前面加小字；格数对不上（旧块、整栏未揭晓、齐根）返回 null，照原样不标\n  const labeled = (v, labels, each, parts = segs(v)) => (parts.length !== labels.length ? null\n    // 模型有时自己带上栏名（小腹：无），小字已经写了就去掉\n    : parts.map((s, i) => { const t = each(s.replace(new RegExp(`^${labels[i]}[：:]\\\\s*`), ''), i); return t ? `<span class=\"lb\"><em>${labels[i]}<\/em>${t}<\/span>` : ''; }).join(''));\n  const LABELS = {\n    姿势: ['体位', '她的手', '她的脚', '他的手'],\n    衣着: ['身上', '褪下'],\n    小穴: ['天生', '能容'],\n    子宫: ['宫位', '大小', '松紧', '特质'],\n    深浅: ['重力', '顶到', '小腹'],\n    口: ['嘴型', '喉咙', '气息', '特质'],\n    含深: ['含到', '露外'],\n    脚: ['鞋码', '足弓', '怕痒', '柔韧', '特质'],\n    保养: ['习惯', '手艺', '眼下', '趾甲'],\n    胸: ['罩杯', '胸型', '手感', '间距', '乳头', '特质'],\n    臀: ['臀形', '肉感', '留印', '入口', '特质'],\n    臀上: ['印子', '表面'],\n    后深: ['进到', '露外'],\n  };\n  // 同一个词在不同格意思不同（怕痒、柔韧都有“中”，乳头和体质都有“敏感”“寻常”），按格查说明\n  const CELL_SCOPE = { 脚: [, , '怕痒', '柔韧'], 胸: [, , , , '乳头'], 臀: ['臀形', '肉感', '留印', '入口'] };\n  const lbTags = (m, k) => labeled(m[k], LABELS[k], (s, i) => multi(s, CELL_SCOPE[k]?.[i])) ?? tags(m[k]);\n  const lbEach = (m, k, each) => labeled(m[k], LABELS[k], each) ?? segs(m[k]).map(each).join('');\n  const lbPlain = (m, k) => lbEach(m, k, s => tag(s));\n  const blk = h => h && `<div class=\"blk\">${h}<\/div>`; // 空栏照旧不出这一行\n  // 【保养】：括号里的｜不拆；趾甲后面括号里的细节在标签下面另起一行，用小字\n  const care = v => {\n    let specs = '';\n    const parts = String(v ?? '').split(/[｜|](?![^（(]*[）)])/).map(x => x.trim()).filter(Boolean);\n    const one = (s, i) => {\n      const nw = /（新）|\\(新\\)/.test(s) ? '（新）' : '';\n      s = s.replace(/（新）|\\(新\\)/g, '').trim();\n      const r = s.match(/^([^（(]+)[（(](.+)[）)]$/);\n      if (r) specs += `<div class=\"spec\">${r[2].trim().split(/\\s+/).map(w => `<i>${esc(w)}<\/i>`).join('')}<\/div>`;\n      return tag((r ? r[1] : s) + nw, '', i === 0 ? '保养习惯' : '');\n    };\n    const tagsHtml = labeled(v, LABELS.保养, one, parts) ?? parts.map(one).join('');\n    return tagsHtml + specs;\n  };\n  const row = (k, v, n = '') => (v ? `<tr${n ? ' class=\"has-note\"' : ''}><td class=\"k\">${k}<\/td><td>${v}<\/td><\/tr>${n ? `<tr class=\"nr\"><td colspan=\"2\">${esc(n)}<\/td><\/tr>` : ''}` : '');\n  const noteRow = (k, v) => { const [a, b] = note(v); return row(k, esc(a), b); };\n  const dots = (n, m) => `<span class=\"dots\">${Array.from({ length: m }, (_, i) => `<i class=\"${i < n ? 'on' : ''}\"><\/i>`).join('')}<\/span>`;\n  const bar = (val, max, cls = '') => `<div class=\"bar${cls}${max && val > max ? ' over' : ''}\"><span style=\"width:${max ? Math.min(100, val / max * 100) : 0}%\"><\/span><\/div>`;\n  function arrow(a, b, unit = '') {\n    if (a == null || b == null || a === b) return '';\n    const d = Math.round((a - b) * 10) / 10;\n    return `<span class=\"${d > 0 ? 'up' : 'dn'}\" title=\"比上一楼\">${d > 0 ? '↑+' + d : '↓' + -d}${unit}<\/span>`;\n  }\n  // 正字按笔顺画\n  const STROKES = [[2, 2, 14, 2], [8, 2, 8, 16], [8, 9, 13, 9], [4, 9, 4, 16], [1, 16, 15, 16]];\n  function tally(n) {\n    if (!n) return '—';\n    let h = '';\n    for (let g = 0; g < n; g += 5) h += `<svg viewBox=\"0 0 16 18\" width=\"15\" height=\"17\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" aria-hidden=\"true\">${STROKES.slice(0, Math.min(5, n - g)).map(l => `<line x1=\"${l[0]}\" y1=\"${l[1]}\" x2=\"${l[2]}\" y2=\"${l[3]}\"/>`).join('')}<\/svg>`;\n    return h;\n  }\n\n  // 一块 <body_record> → 栏目表＋箭头和过往要比的几个数\n  function parse(text) {\n    return (String(text ?? '').match(/<body_record>[\\s\\S]*?<\\/body_record>/g) || []).map(b => {\n      const m = {};\n      b.split(/\\r?\\n/).forEach(l => { const r = l.match(/^\\s*【(.+?)】\\s*(.*)$/); if (r) m[r[1].trim()] = r[2].trim(); });\n      const who = segs(m['她'] || '无名');\n      const stage = (k, max) => (m[k] ? Math.min(max, numOf(/(\\d)\\s*\\//, m[k]) ?? 0) : null);\n      return {\n        name: who[0], traits: who.slice(1), m,\n        daily: !m['姿势'],\n        womb: stage('宫口', 6), mouth: stage('喉', 5), anus: stage('后穴', 6),\n        cm: numOf(/约\\s*([\\d.]+)\\s*cm/i, m['小穴']),\n        semen: m['灌注'] ? numOf(/([\\d.]+)\\s*\\//, m['灌注']) ?? 0 : null,\n        joy: numOf(/(\\d+)\\s*%/, m['愉悦']),\n        tier: numOf(/^\\s*(\\d)/, note(m['心'])[0]),\n      };\n    });\n  }\n\n  // MVU stat_data → 与 parse() 相同结构的记录数组（前端界面零改动）\n  const mvuVal = v => (Array.isArray(v) ? String(v[0] ?? '') : String(v ?? '')).trim();\n  function parseMvu(sd) {\n    if (!sd || typeof sd !== 'object') return [];\n    const roles = sd.角色 && typeof sd.角色 === 'object' ? (Array.isArray(sd.角色) ? sd.角色[0] : sd.角色) : null;\n    if (!roles || typeof roles !== 'object') return [];\n    const cock = mvuVal(sd.肉棒);\n    const out = [];\n    for (const [key, raw] of Object.entries(roles)) {\n      if (key.startsWith('$') || !raw || typeof raw !== 'object') continue;\n      const r = Array.isArray(raw) ? raw[0] : raw;\n      if (!r || typeof r !== 'object') continue;\n      const m = {};\n      const mode = mvuVal(r.模式);\n      const daily = mode ? (mode !== '性爱' && mode !== '完整') : !mvuVal(r.姿势);\n      m['她'] = mvuVal(r.她) || key;\n      if (cock) m['肉棒'] = cock;\n      if (mvuVal(r.余韵)) m['余韵'] = mvuVal(r.余韵);\n      if (mvuVal(r.姿势)) m['姿势'] = mvuVal(r.姿势);\n      if (mvuVal(r.衣着)) m['衣着'] = mvuVal(r.衣着);\n      if (mvuVal(r.愉悦)) m['愉悦'] = mvuVal(r.愉悦);\n      if (mvuVal(r.身体)) m['身体'] = mvuVal(r.身体);\n      if (mvuVal(r.心)) m['心'] = mvuVal(r.心);\n      if (mvuVal(r.未说出口)) m['未说出口'] = mvuVal(r.未说出口);\n\n      const unpack = (partObj, fullKeys, dailyKeys) => {\n        if (!partObj || typeof partObj !== 'object') return;\n        const po = Array.isArray(partObj) ? partObj[0] : partObj;\n        if (!po || typeof po !== 'object') return;\n        const disp = mvuVal(po.展示);\n        const showFull = disp === '完整' || forceFull || (!daily && disp !== '日常');\n        for (const k of (showFull ? fullKeys : dailyKeys)) {\n          const v = mvuVal(po[k]);\n          if (v) m[k] = v;\n        }\n      };\n      unpack(r.子宫, ['宫口', '下一级', '深浅', '小穴', '子宫', '灌注', '开宫'], ['小穴', '子宫', '灌注', '开宫']);\n      unpack(r.口部, ['口', '喉', '含深', '气', '下巴', '嘴里', '口技'], ['口', '余味', '口技']);\n      unpack(r.足部, ['脚', '穿着', '保养', '脚累', '脚上', '足技'], ['脚', '穿着', '保养', '足技']);\n      unpack(r.胸部, ['胸', '乳头', '胸上', '乳交'], ['胸', '乳头', '乳交']);\n      unpack(r.臀部, ['臀', '臀上', '清理', '后穴', '后深', '后穴里', '后穴经历', '臀交'], ['臀', '臀上', '清理', '后穴里', '后穴经历', '臀交']);\n      const uo = r.子宫 && typeof r.子宫 === 'object' ? (Array.isArray(r.子宫) ? r.子宫[0] : r.子宫) : null;\n      if (uo && mvuVal(uo.名器)) m['子宫名器'] = mvuVal(uo.名器);\n\n      if (r.生理 && typeof r.生理 === 'object') {\n        const so = Array.isArray(r.生理) ? r.生理[0] : r.生理;\n        if (so && typeof so === 'object') {\n          if (mvuVal(so.周期)) m['生理周期'] = mvuVal(so.周期);\n          if (mvuVal(so.受孕率)) m['受孕率'] = mvuVal(so.受孕率);\n          if (mvuVal(so.近况)) m['生理近况'] = mvuVal(so.近况);\n        }\n      }\n\n      const who = segs(m['她'] || key);\n      const stage = (k, max) => (m[k] ? Math.min(max, numOf(/(\\d)\\s*\\//, m[k]) ?? 0) : null);\n      out.push({\n        name: who[0] || key,\n        traits: who.slice(1),\n        m,\n        daily,\n        womb: stage('宫口', 6),\n        mouth: stage('喉', 5),\n        anus: stage('后穴', 6),\n        cm: numOf(/约\\s*([\\d.]+)\\s*cm/i, m['小穴']),\n        semen: m['灌注'] ? (numOf(/([\\d.]+)\\s*\\//, m['灌注']) ?? 0) : null,\n        joy: numOf(/(\\d+)\\s*%/, m['愉悦']),\n        tier: numOf(/^\\s*(\\d)/, note(m['心'])[0]),\n      });\n    }\n    return out;\n  }\n\n  const STATE_SCOPE = { 乳头: '乳头状态' };\n  function stateTag(k, v) {\n    const i = STATES[k].indexOf(String(v ?? '').trim());\n    return v ? tag(v, i === 1 ? 'hi' : i === 2 ? 'max' : '', STATE_SCOPE[k] ?? k) : '';\n  }\n\n  function ladder(part, m, gate = -1) {\n    const P = LADDERS[part], v = note(m[P.key]);\n    const n = Math.min(P.max, numOf(/(\\d)\\s*\\//, v[0]) ?? 0);\n    const top = P.stages.length - 1, locked = Boolean(P.extra) && n > top, now = Math.min(n, top);\n    const color = shade(locked ? 1 : now / top * (P.extra ? 5 / 6 : 1));\n    const scope = P.tips ?? '';\n    const html = `<div class=\"ladder\" style=\"--n:${P.stages.length}\">${P.stages.map((s, i) =>\n      `<div class=\"rung${i < now ? ' done' : i === now ? ' now' : ''}${i === gate ? ' gate' : ''}\"${i === gate ? ' title=\"卡关级\"' : ''}${tip(s, scope) ? ` data-tip=\"${esc(tip(s, scope))}\" data-k=\"${esc(s)}\"` : ''}><i class=\"mono\">${i}<\/i>${s}${i === now && locked ? '🔒' : ''}<\/div>`).join('')}<\/div>`;\n    return { html, color, note: v[1], head: `${locked ? P.extra : P.stages[now]} <span class=\"mono\">${n}/${P.max}<\/span>` };\n  }\n\n  // 一节：标题行＋可折叠的内容；没有内容就只有标题行\n  function section(part, color, head, body, badge = '') {\n    if (!body) return `<div class=\"sec quiet\" style=\"--pc:${color}\"><div class=\"sec-h\">${part}<b>${head}<\/b>${badge}<span class=\"line\"><\/span><\/div><\/div>`;\n    const fold = folded().includes(part);\n    return `<div class=\"sec${fold ? ' fold' : ''}\" data-part=\"${part}\" style=\"--pc:${color}\">\n      <div class=\"sec-h\" role=\"button\" tabindex=\"0\" aria-expanded=\"${!fold}\">${part}<b>${head}<\/b>${badge}<span class=\"line\"><\/span><i class=\"chev\"><\/i><\/div>\n      <div class=\"sec-b\"><div>${body}<\/div><\/div><\/div>`;\n  }\n\n  // 灌注：当前可以超过最大，最多 1.5 倍；子宫没判时最大写 ?\n  function fill(v, prev) {\n    const cur = numOf(/([\\d.]+)\\s*\\//, v) ?? 0, max = numOf(/\\/\\s*([\\d.]+)/, v) ?? 0;\n    return `<span class=\"num mono\">${cur} / ${max || '?'} ml<\/span>${arrow(cur, prev, 'ml')}${bar(cur, max)}`;\n  }\n  const filled = v => v && !/^\\s*0\\s*\\//.test(v);\n  function nextLine(v) {\n    const s = segs(v); if (!s.length) return '';\n    const head = s[0].replace(/^→\\s*/, ''), i = head.search(/[：:]/);\n    const lab = i < 0 ? '下一级' : head.slice(0, i);\n    return `<div class=\"next\"><span class=\"r\">${s.slice(1).map(x => tag(x, /难/.test(x) ? 'hi' : '', '难度')).join('')}<\/span><em>${/解锁/.test(lab) ? '🔓 ' : ''}${esc(lab)}<\/em>${esc(i < 0 ? head : head.slice(i + 1))}<\/div>`;\n  }\n\n  const GATE_TIPS = {\n      \"未适应\": \"喉口还在抗拒，得抵着喉口稳住、不退开地慢慢磨几回；被硬压反而往回缩。\",\n      \"适应够了\": \"这一场喉口已经磨够了，进不进还要看肯不肯配合、肉棒够不够长。\",\n      \"已过喉口\": \"这一场已经过过喉口，退出来再往里送能直接进，不用重磨。\"\n  };\n  function ringGate(v, stage) {\n    const ad = v.match(/适应\\s*(\\d+)\\s*\\/\\s*(\\d+)/);\n    const [text, key, cls] = /已过/.test(v) ? ['已过环', '已过', 'max']\n      : ad && stage < 3 && +ad[1] < +ad[2] ? [`未适应 ${ad[1]}/${ad[2]}`, '未适应', ''] : [];\n    const hint = text && tip(key, '过环适应');\n    return text ? `<span class=\"tag${cls ? ' ' + cls : ''}\"${hint ? ` data-tip=\"${esc(hint)}\" data-k=\"${esc(text)}\"` : ''}>${text}<\/span>` : '';\n  }\n  const tagOf = (v, scope) => (v ? tag(v, '', scope) : '');\n  // 【臀上】印子｜干净或沾着 —— 半句：两格前面加小字，半句放在下面\n  const buttRow = v => { const [a, b] = note(v); return row('臀上', lbEach({ 臀上: a }, '臀上', (s, i) => tag(s, '', i === 0 ? '印子' : '')), b); };\n  const tipNoteRow = (k, v) => { const [a, b] = note(v); return row(k, tp(a, k), b); };\n  function throatGate(throat, stage) {\n    const ad = throat.match(/适应\\s*(\\d+)\\s*\\/\\s*(\\d+)/);\n    const [text, key, cls] = /已过/.test(throat) ? ['已过喉口', '已过喉口', 'max']\n      : stage !== 3 || !ad ? []\n      : +ad[1] < +ad[2] ? [`未适应 ${ad[1]}/${ad[2]}`, '未适应', ''] : ['适应够了', '适应够了', 'hi'];\n    return text ? `<span class=\"tag${cls ? ' ' + cls : ''}\" data-tip=\"${esc(GATE_TIPS[key])}\">${text}<\/span>` : '';\n  }\n\n  const mqValid = v => v && !/^\\s*(?:无|未知[🔒]?|—|-)\\s*$/.test(v);\n  const mqTags = v => String(v ?? '').split(/[｜|+＋、，,]+/).map(x => x.trim()).filter(x => x && !/^(?:无|未知[🔒]?|—|-)$/.test(x)).map(s => tag(s, 'hi')).join('');\n  const FULL = {\n    子宫(m, p, pv) {\n      const gk = String(m['子宫'] ?? '').match(/卡关[级：:\\s]*(紧闭|软化|微张|回应|吮吸|卡入|入宫)/);\n      const L = ladder('子宫', m, gk ? LADDERS.子宫.stages.indexOf(OLD[gk[1]] ?? gk[1]) : -1);\n      return section('子宫', L.color, L.head + arrow(p.womb, pv.womb, '级'), L.html + (L.note ? `<div class=\"note\">${esc(L.note)}<\/div>` : '') + nextLine(m['下一级'])\n        + `<table>${row('小穴', lbPlain(m, '小穴') + arrow(p.cm, pv.cm, 'cm') + (mqValid(m['子宫名器']) ? `<span class=\"lb\"><em>名器<\/em>${mqTags(m['子宫名器'])}<\/span>` : ''))}${row('子宫', lbTags(m, '子宫'))}\n        ${row('深浅', lbEach(m, '深浅', (s, i) => tag(s, /被顶大|抵死|顶推/.test(s) ? 'hi' : '', i === 2 ? '小腹' : '')))}${m['灌注'] ? row('灌注', fill(m['灌注'], pv.semen), note(m['灌注'])[1]) : ''}${row('开宫', tp(m['开宫'], '开宫经历'))}<\/table>`);\n    },\n    口部(m, p, pv) {\n      const L = ladder('口部', m);\n      const air = String(m['气'] ?? '').match(/(\\d+)\\s*\\/\\s*(\\d+)/);\n      return section('口部', L.color, L.head + arrow(p.mouth, pv.mouth, '级'), L.html + (L.note ? `<div class=\"note\">${esc(L.note)}<\/div>` : '')\n        + `<table>${row('口', lbTags(m, '口'))}\n        ${row('气', air ? dots(+air[1], +air[2]) + `<span class=\"dim\">还剩 ${air[1]} 轮<\/span>` : esc(m['气']))}${row('下巴', stateTag('下巴', m['下巴']))}\n        ${row('含深', lbEach(m, '含深', s => tag(s, '', '含深')))}${(([a, b]) => row('嘴里', tp(a), b))(note(m['嘴里']))}${row('口技', tp(m['口技'], '口技'))}<\/table>`, throatGate(note(m['喉'])[0], p.mouth));\n    },\n    足部(m) {\n      const i = Math.max(0, STATES.脚累.indexOf(m['脚累']));\n      return section('足部', shade(i / 2 * 5 / 6), stateTag('脚累', m['脚累']), `<table>${row('脚', lbTags(m, '脚'))}${m['穿着'] ? noteRow('穿着', m['穿着']) : row('保养', care(m['保养']))}\n        ${noteRow('脚上', m['脚上'])}${row('足技', tp(m['足技'], '足技'))}<\/table>`);\n    },\n    胸部(m) {\n      const nip = note(m['乳头']), i = Math.max(0, STATES.乳头.indexOf(nip[0]));\n      return section('胸部', shade(i / 2 * 5 / 6), stateTag('乳头', nip[0]), (nip[1] ? `<div class=\"note\">${esc(nip[1])}<\/div>` : '')\n        + `<table>${row('胸', lbTags(m, '胸'))}${noteRow('胸上', m['胸上'])}${row('乳交', tp(m['乳交'], '乳交'))}<\/table>`);\n    },\n    臀部(m, p, pv) {\n      const L = ladder('臀部', m);\n      return section('臀部', L.color, L.head + arrow(p.anus, pv.anus, '级'), L.html + (L.note ? `<div class=\"note\">${esc(L.note)}<\/div>` : '')\n        + `<table>${row('臀', lbTags(m, '臀'))}${buttRow(m['臀上'])}${row('清理', tagOf(m['清理'], '清理'))}\n        ${row('后深', lbPlain(m, '后深'))}${tipNoteRow('后穴里', m['后穴里'])}${row('后穴经历', tp(m['后穴经历'], '后穴经历'))}${row('臀交', tp(m['臀交'], '臀交'))}<\/table>`,\n        ringGate(note(m['后穴'])[0], p.anus));\n    },\n  };\n  // 日常行：标题写经历，下面只留会变的；天生的几栏只给模型看\n  const DAILY = {\n    子宫: (m, p, pv) => section('子宫', shade(0), esc(m['开宫'] || '—'), filled(m['灌注']) ? `<table>${row('灌注', fill(m['灌注'], pv.semen))}<\/table>` : '', mqValid(m['子宫名器']) ? mqTags(m['子宫名器']) : ''),\n    口部: m => section('口部', shade(0), esc(m['口技'] || '—'), m['余味'] && !/^\\s*已平复\\s*$/.test(m['余味']) ? `<table>${row('余味', esc(m['余味']))}<\/table>` : ''),\n    足部: m => section('足部', shade(0), esc(m['足技'] || '—'), m['穿着'] ? `<table>${noteRow('穿着', m['穿着'])}<\/table>` : (m['保养'] ? `<table>${row('保养', care(m['保养']))}<\/table>` : '')),\n    // 乳头软着不占地方，挺了、肿了才列出来\n    胸部: m => { const n = note(m['乳头'])[0]; return section('胸部', shade(0), esc(m['乳交'] || '—'), n && n !== '软' ? `<table>${row('乳头', stateTag('乳头', n))}<\/table>` : ''); },\n    // 印子没了、表面干净、未清理、后穴里空的都不列（清理中、已清理照列）\n    臀部: m => {\n      const mark = note(m['臀上'])[0], rows = (mark && !(/无/.test(mark) && /干净/.test(mark)) ? buttRow(m['臀上']) : '')\n        + (/清理过|已清理|清理中/.test(m['清理'] ?? '') ? row('清理', tagOf(m['清理'], '清理')) : '')\n        + (m['后穴里'] && !/^\\s*空/.test(m['后穴里']) ? tipNoteRow('后穴里', m['后穴里']) : '');\n      return section('臀部', shade(0), esc(m['后穴经历'] || '—'), rows ? `<table>${rows}<\/table>` : '');\n    },\n  };\n  const physioSec = m => {\n    if (!m['生理周期'] && !m['受孕率'] && !m['生理近况']) return '';\n    const cyc = m['生理周期'] || '监测中';\n    const hot = /孕期|已受孕|排卵/.test(cyc + (m['受孕率'] || ''));\n    const rows = (m['受孕率'] ? row('受孕率', esc(m['受孕率'])) : '')\n      + (m['生理近况'] ? row('近况', esc(m['生理近况'])) : '');\n    return section('生理', hot ? shade(.75) : shade(.25), esc(cyc), rows ? `<table>${rows}<\/table>` : '', m['受孕率'] ? `<span class=\"dim\">${esc(m['受孕率'])}<\/span>` : '');\n  };\n  const parts = (p, pv) => PARTS.map(P => (p.m[P.full] ? FULL[P.name](p.m, p, pv) : p.m[P.daily] ? DAILY[P.name](p.m, p, pv) : '')).join('') + physioSec(p.m);\n\n  function common(m) {\n    const joy = numOf(/(\\d+)\\s*%/, m['愉悦']) ?? 0, climax = numOf(/高潮\\s*(\\d+)/, m['愉悦']) ?? 0, edge = numOf(/寸止\\s*(\\d+)/, m['愉悦']);\n    return `<table>${row('姿势', blk(lbPlain(m, '姿势')))}${row('衣着', blk(lbPlain(m, '衣着')))}\n      ${row('愉悦', `<span class=\"num mono\">${joy}%<\/span><span class=\"dim\" style=\"margin-left:10px\">本场高潮<\/span><span class=\"tally\" title=\"${climax} 次\">${tally(climax)}<\/span>`\n        + `${edge ? `<span class=\"dim\" style=\"margin-left:10px\">寸止 ${edge} 次<\/span>` : ''}${bar(joy, 100, ' mid')}`)}<\/table>`;\n  }\n\n  // 【她】的一项：（新）画成小标记，未揭晓写“未知”\n  // 【她】第 2～5 项：前面加小字说是什么；有说明的点开看\n  const TRAIT_LABELS = ['体型', '性格', '体质', '见识'];\n  const trait = (s, i) => {\n    const v = /未知/.test(s) ? '未知' : s.replace(/（新）|\\(新\\)/g, '').trim(), hint = tip(v, i === 2 ? '高潮难易' : '');\n    return `<span><em>${TRAIT_LABELS[i]}<\/em><span${hint ? ` data-tip=\"${esc(hint)}\"` : ''}>${esc(v)}<\/span>${/（新）|\\(新\\)/.test(s) ? '<i class=\"nw\">新<\/i>' : ''}<\/span>`;\n  };\n\n  // pv：她上一楼的记录，用来画箭头；floor：这张卡来自第几楼\n  function card(p, pv = {}, floor = -1) {\n    const m = p.m, heart = note(m['心']), t = heart[0].match(/(\\d+)\\s*([^\\s（(—-]*)/);\n    const showDaily = p.daily && !forceFull;\n    const wWord = t ? t[2] : (heart[0] ? heart[0].slice(0, 4) : '');\n    const stamp = showDaily ? '<div class=\"stamp\"><span class=\"w\">日常<\/span><\/div>'\n      : `<div class=\"stamp\" title=\"心之刻度\"${wWord && tip(wWord) ? ` data-tip=\"${esc(tip(wWord))}\" data-k=\"${esc(wWord)}\"` : ''}>${t ? `<span class=\"n mono\">${t[1]}<\/span>` : ''}<span class=\"w\">${esc(wWord || '?')}<\/span><\/div>`;\n    const body = note(m['身体']), learned = String(body[0] ?? '').split(/[｜|+＋、，,]+/).map(x => x.trim()).filter(s => s && s !== '无');\n    const topTable = showDaily ? `<table>${row('余韵', esc(m['余韵'] || '已平复'))}<\/table>` : `${common(m)}${m['余韵'] && !/^\\s*已平复\\s*$/.test(m['余韵']) ? `<table>${row('余韵', esc(m['余韵']))}<\/table>` : ''}`;\n    return `<div class=\"card\"><div class=\"who\"><div class=\"id\">${floor >= 0 ? `<div class=\"fl\">第 ${floor} 楼<\/div>` : ''}<h2>${esc(p.name)}<\/h2>\n      <div class=\"traits\">${p.traits.slice(0, 4).map(trait).join('')}<\/div><\/div>${stamp}<\/div>\n      ${topTable}${parts(p, pv)}\n      <div class=\"split\"><div><span class=\"t\">身体已学会<\/span><b>${learned.map(s => `<span class=\"lr\">${esc(s.replace(/（新）|\\(新\\)/g, '').trim())}${/（新）|\\(新\\)/.test(s) ? '<i class=\"nw\">新<\/i>' : ''}<\/span>`).join('') || '<span class=\"dim\">—<\/span>'}<\/b>${body[1] ? `<br>${esc(body[1])}` : ''}<\/div>\n        <div><span class=\"t\">心仍说${arrow(p.tier, pv.tier)}<\/span>${heart[1] ? esc(heart[1]) : (heart[0] ? `<span class=\"tier\">${esc(heart[0])}<\/span>` : '<span class=\"dim\">—<\/span>')}<\/div><\/div>\n      ${m['未说出口'] ? `<div class=\"secret\"><span class=\"t\">未说出口 · 点开<\/span><span class=\"v\">${esc(m['未说出口'])}<\/span><\/div>` : ''}<\/div>`;\n  }\n\n  // —— 聊天记录与 MVU 变量读取\n  function chat() { try { return host.chat() || []; } catch (e) { return []; } }\n  const textOf = msg => (msg && msg.mes) || '';\n  function statAt(i) { try { return host && host.getStat ? host.getStat(i) : null; } catch (e) { return null; } }\n  function recordsAt(i) {\n    const mvu = parseMvu(statAt(i));\n    if (mvu.length) return mvu;\n    const msg = chat()[i];\n    return msg ? parse(textOf(msg)) : [];\n  }\n  // 同一个人：去空白后相同，或一个包含另一个（模型有时写全名、有时只写名）\n  const same = (a, b) => { a = norm(a); b = norm(b); return a === b || (a.length > 1 && b.length > 1 && (a.includes(b) || b.includes(a))); };\n  // 某人每一楼的记录，从早到晚；同一楼只取她的第一块\n  function history(name) {\n    const out = [];\n    chat().forEach((msg, i) => {\n      if (msg && msg.is_user) return;\n      const hit = recordsAt(i).find(p => same(p.name, name));\n      if (hit) out.push({ floor: i, p: hit });\n    });\n    return out;\n  }\n  // 最新一条带 MVU 变量（或旧版状态栏）的楼层\n  function latestFloor() {\n    const c = chat();\n    for (let i = c.length - 1; i >= 0; i--) {\n      if (c[i] && c[i].is_user) continue;\n      if (recordsAt(i).length) return i;\n    }\n    return -1;\n  }\n  const prevOf = (name, floor) => { let pv = {}; if (floor >= 0) history(name).forEach(e => { if (e.floor < floor) pv = e.p; }); return pv; };\n\n  // 过往：折线画心之刻度（所有人都有），表里列各部位走到哪\n  function spark(hs, sel) {\n    const w = Math.max(240, q('bd').clientWidth - 30), h = 64, pad = 10, n = hs.length;\n    const x = i => (n < 2 ? w / 2 : pad + i * (w - pad * 2) / (n - 1)), y = s => h - 8 - s * (h - 18) / 5;\n    let g = '';\n    for (let s = 0; s <= 5; s++) g += `<line x1=\"0\" x2=\"${w}\" y1=\"${y(s)}\" y2=\"${y(s)}\" stroke=\"var(--faint)\"/>`;\n    const pts = hs.map((e, i) => ({ x: x(i), y: y(e.p.tier ?? 0), e }));\n    g += `<polyline fill=\"none\" stroke=\"var(--acc)\" stroke-width=\"1.5\" points=\"${pts.map(o => o.x + ',' + o.y).join(' ')}\"/>`;\n    g += pts.map(o => `<circle cx=\"${o.x}\" cy=\"${o.y}\" r=\"${o.e.floor === sel ? 5 : 3.2}\" fill=\"${o.e.p.daily ? 'var(--muted)' : 'var(--acc)'}\" stroke=\"var(--sheet)\" data-f=\"${o.e.floor}\" style=\"cursor:pointer\"><title>第 ${o.e.floor} 楼 · 心 ${o.e.p.tier ?? '?'}<\/title><\/circle>`).join('');\n    return `<svg class=\"spark\" viewBox=\"0 0 ${w} ${h}\" role=\"img\" aria-label=\"心之刻度随楼层变化\">${g}<\/svg>`;\n  }\n  function histView() {\n    const hs = history(active);\n    if (!hs.length) return '<div class=\"empty\">读不到聊天记录（需要酒馆助手），或她还没有记录<\/div>';\n    if (!hs.some(e => e.floor === histSel)) histSel = hs[hs.length - 1].floor;\n    const k = hs.findIndex(e => e.floor === histSel);\n    const cell = v => `<td class=\"mono\">${v ?? '—'}<\/td>`;\n    const rows = hs.map(e => `<tr data-f=\"${e.floor}\"${e.floor === histSel ? ' class=\"sel\"' : ''}>${cell(e.floor)}${cell(e.p.tier)}${e.p.daily ? '<td class=\"dim\">日常<\/td>' : cell(e.p.joy + '%')}${cell(e.p.womb != null ? e.p.womb + '/6' : null)}${cell(e.p.mouth != null ? e.p.mouth + '/5' : null)}${cell(e.p.anus != null ? e.p.anus + '/6' : null)}${cell(e.p.semen)}<\/tr>`).reverse().join('');\n    return `<div class=\"hbar\"><span class=\"dim\">${esc(active)} · ${hs.length} 楼有记录<\/span><span style=\"flex:1\"><\/span><span class=\"btn\" id=\"bBack\">回到本楼<\/span><\/div>${spark(hs, histSel)}\n      <div class=\"hwrap\"><table class=\"hist\"><tr><th>楼<\/th><th>心<\/th><th>愉悦<\/th><th>子宫<\/th><th>口部<\/th><th>后穴<\/th><th>灌注<\/th><\/tr>${rows}<\/table><\/div>\n      ${card(hs[k].p, k > 0 ? hs[k - 1].p : {}, histSel)}`;\n  }\n\n  let floor = -1, ps = [];\n  let forceFull = false;\n  function reload() { floor = host && host.floor != null ? host.floor : latestFloor(); ps = floor < 0 ? [] : recordsAt(floor); }\n  let active = null, view = 'now', histSel = null;\n  function render() {\n    const bd = q('bd');\n    q('bEdit').style.display = 'none';\n    q('bView').style.display = 'none';\n    if (!ps.length) { bd.innerHTML = '<div class=\"empty\">还没有状态栏<\/div>'; return; }\n    if (!ps.some(p => p.name === active)) active = ps.some(p => p.name === get('who', '')) ? get('who', '') : ps[0].name;\n    const cur = ps.find(p => p.name === active);\n    const showDaily = cur.daily && !forceFull;\n    lg.style.setProperty('--acc', showDaily ? 'var(--seal)' : shade(.5));\n    q('bView').style.display = '';\n    q('bView').textContent = forceFull ? '回日常' : '看完整';\n    q('bView').classList.toggle('on', forceFull);\n    q('bView').style.display = cur.daily || forceFull ? '' : 'none';\n    // 顶栏写当前看的是谁、心之刻度到哪\n    const hRaw = note(cur.m['心'])[0], hWord = hRaw.match(/\\d+\\s*([^\\s（(—-]+)/)?.[1] || hRaw;\n    const level = showDaily ? '日常' : hWord;\n    q('hds').innerHTML = `<b>${esc(cur.name)}<\/b><span>${esc(level)}<\/span>`;\n    q('bHist').classList.toggle('on', view === 'hist');\n    const tabs = ps.length < 2 ? '' : `<div class=\"tabs\">${ps.map(p =>\n      `<div class=\"tab${p.name === active ? ' on' : ''}\" data-n=\"${esc(p.name)}\"><b>${esc(p.name)}<\/b><small>${p.daily ? '日常' : '亲密'}<\/small><\/div>`).join('')}<\/div>`;\n    let body;\n    if (view === 'hist') body = histView();\n    else body = card(cur, prevOf(active, floor), floor);\n    bd.innerHTML = tabs + body;\n    // 修改的是眼前这张卡那一楼：现在看的是最新一楼，翻过往时是选中的那一楼\n    const ef = view === 'hist' ? histSel : floor;\n    if (ef != null && ef >= 0) { q('bEdit').dataset.f = ef; q('bEdit').style.display = ''; }\n    bind(bd);\n  }\n\n  function bind(bd) {\n    bd.querySelectorAll('.tab').forEach(t => { t.onclick = () => { active = t.dataset.n; put('who', active); histSel = null; render(); }; });\n    bd.querySelectorAll('.sec-h[role=button]').forEach(h => {\n      const toggle = () => {\n        const sec = h.parentNode, fold = sec.classList.toggle('fold');\n        h.setAttribute('aria-expanded', !fold);\n        const list = folded().filter(x => x !== sec.dataset.part);\n        put('fold', JSON.stringify(fold ? [...list, sec.dataset.part] : list));\n      };\n      h.onclick = toggle;\n      h.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };\n    });\n    bd.querySelectorAll('[data-tip]').forEach(t => {\n      t.onclick = e => {\n        e.stopPropagation();\n        // 节标题上的标签（适应）没有所在的格子，说明放在这一节内容的最上面；【她】那几项放在名字那一块下面\n        const cell = t.closest('td, .next, .who'), secEl = t.closest('.sec'), inHead = !cell, key = t.dataset.k ?? t.textContent;\n        const tipHost = cell ?? secEl?.querySelector('.sec-b > div') ?? secEl;\n        if (!tipHost) return;\n        let box = tipHost.querySelector(':scope > .tipbox');\n        if (box && box.dataset.k === key) { box.remove(); return; }\n        if (!box) { box = document.createElement('div'); box.className = 'tipbox'; (inHead && tipHost !== secEl) ? tipHost.prepend(box) : tipHost.appendChild(box); }\n        box.dataset.k = key;\n        box.textContent = `${key}：${t.dataset.tip}`;\n      };\n    });\n    bd.querySelectorAll('.secret').forEach(s => { s.onclick = () => s.classList.toggle('show'); });\n    bd.querySelectorAll('[data-f]').forEach(r => { r.onclick = () => { histSel = +r.dataset.f; render(); }; });\n    if (q('bBack')) q('bBack').onclick = () => { view = 'now'; render(); };\n  }\n\n  // —— 修改某一楼的 MVU 变量（或旧版状态栏），存回原楼层\n  let edit = null;\n  const blockOf = t => (String(t).match(/<body_record>[\\s\\S]*<\\/body_record>/) || [''])[0];\n  const ED_SECS = [\n    ['基础状态', null, ['模式', '她', '姿势', '衣着', '愉悦', '余韵', '身体', '心', '未说出口']],\n    ['子宫', '子宫', ['展示', '小穴', '名器', '宫口', '下一级', '深浅', '子宫', '灌注', '开宫']],\n    ['口部', '口部', ['展示', '口', '喉', '含深', '气', '下巴', '嘴里', '余味', '口技']],\n    ['足部', '足部', ['展示', '脚', '穿着', '保养', '脚累', '脚上', '足技']],\n    ['胸部', '胸部', ['展示', '胸', '乳头', '胸上', '乳交']],\n    ['臀部', '臀部', ['展示', '臀', '臀上', '清理', '后穴', '后深', '后穴里', '后穴经历', '臀交']],\n    ['生理', '生理', ['周期', '受孕率', '近况']],\n  ];\n  const mvuSet = (obj, k, val) => {\n    if (!obj || typeof obj !== 'object') return;\n    if (Array.isArray(obj[k])) obj[k][0] = val;\n    else obj[k] = val;\n  };\n  function renderEditForm() {\n    if (!edit || edit.mode !== 'mvu') return;\n    const sd = edit.data, rolesObj = sd.角色 && typeof sd.角色 === 'object' ? (Array.isArray(sd.角色) ? sd.角色[0] : sd.角色) : null;\n    const keys = rolesObj ? Object.keys(rolesObj).filter(k => !k.startsWith('$') && rolesObj[k] && typeof rolesObj[k] === 'object') : [];\n    const sel = q('edRole');\n    if (keys.length > 1) {\n      sel.style.display = '';\n      sel.innerHTML = keys.map(k => `<option value=\"${esc(k)}\"${k === edit.roleKey ? ' selected' : ''}>${esc((mvuVal(rolesObj[k]?.她).split(/[｜|]/)[0] || k))}<\/option>`).join('');\n    } else {\n      sel.style.display = 'none';\n    }\n    if (!edit.roleKey || !keys.includes(edit.roleKey)) edit.roleKey = keys[0] || '';\n    const r = rolesObj?.[edit.roleKey];\n    const ro = Array.isArray(r) ? r[0] : r;\n    let html = `<div class=\"ed-sec\"><div class=\"ed-field\"><label>肉棒（全局）<\/label><input data-global=\"肉棒\" value=\"${esc(mvuVal(sd.肉棒))}\"><\/div><\/div>`;\n    if (ro && typeof ro === 'object') {\n      html += ED_SECS.map(([title, secKey, fields], idx) => {\n        const tgt = secKey ? (Array.isArray(ro[secKey]) ? ro[secKey][0] : ro[secKey]) : ro;\n        if (!tgt || typeof tgt !== 'object') return '';\n        const inputs = fields.filter(f => f in tgt || idx === 0).map(f => {\n          const val = mvuVal(tgt[f]);\n          if ((!secKey && f === '模式') || (secKey && f === '展示')) {\n            const opts = ['日常', '性爱'];\n            if (val && !opts.includes(val)) opts.unshift(val);\n            return `<div class=\"ed-field\"><label>${esc(f)}<\/label><select data-sec=\"${secKey || ''}\" data-field=\"${esc(f)}\">${opts.map(o => `<option value=\"${esc(o)}\"${o === val ? ' selected' : ''}>${esc(o)}<\/option>`).join('')}<\/select><\/div>`;\n          }\n          return `<div class=\"ed-field\"><label>${esc(f)}<\/label><input data-sec=\"${secKey || ''}\" data-field=\"${esc(f)}\" value=\"${esc(val)}\"><\/div>`;\n        }).join('');\n        return `<details class=\"ed-sec\"${idx === 0 ? ' open' : ''}><summary>${esc(title)}<\/summary><div class=\"ed-grid\">${inputs}<\/div><\/details>`;\n      }).join('');\n    }\n    q('edForm').innerHTML = html;\n  }\n  function syncFormToData() {\n    if (!edit || edit.mode !== 'mvu' || !edit.data) return;\n    const sd = edit.data, rolesObj = sd.角色 && typeof sd.角色 === 'object' ? (Array.isArray(sd.角色) ? sd.角色[0] : sd.角色) : null;\n    const r = rolesObj?.[edit.roleKey], ro = Array.isArray(r) ? r[0] : r;\n    q('edForm').querySelectorAll('input, select').forEach(inp => {\n      if (inp.dataset.global) mvuSet(sd, inp.dataset.global, inp.value);\n      else if (ro) {\n        const sec = inp.dataset.sec;\n        const tgt = sec ? (Array.isArray(ro[sec]) ? ro[sec][0] : ro[sec]) : ro;\n        if (tgt && typeof tgt === 'object') mvuSet(tgt, inp.dataset.field, inp.value);\n      }\n    });\n    q('ed').value = JSON.stringify(sd, null, 2);\n  }\n  function setEditView(rawJson) {\n    edit.rawJson = rawJson;\n    q('ed').style.display = rawJson ? '' : 'none';\n    q('edForm').style.display = rawJson ? 'none' : '';\n    q('edRole').style.display = (!rawJson && q('edRole').options.length > 1) ? '' : 'none';\n    q('bEdMode').textContent = rawJson ? '表单编辑' : 'JSON 原文';\n    q('bEdMode').classList.toggle('on', rawJson);\n  }\n  function openEdit(i) {\n    const sd = statAt(i);\n    if (sd && host && host.saveStat) {\n      const cloned = JSON.parse(JSON.stringify(sd));\n      const raw = JSON.stringify(cloned, null, 2);\n      const rolesObj = cloned.角色 && typeof cloned.角色 === 'object' ? (Array.isArray(cloned.角色) ? cloned.角色[0] : cloned.角色) : null;\n      const keys = rolesObj ? Object.keys(rolesObj).filter(k => !k.startsWith('$')) : [];\n      const curKey = keys.find(k => (mvuVal(rolesObj[k]?.她).split(/[｜|]/)[0] || k) === active) || keys[0] || '';\n      edit = { floor: i, mode: 'mvu', block: raw, data: cloned, roleKey: curKey, rawJson: false };\n      q('ed').value = raw; q('mfl').textContent = `第 ${i} 楼 · MVU`; q('hint').textContent = '';\n      q('bEdMode').style.display = '';\n      renderEditForm();\n      setEditView(false);\n    } else {\n      const msg = chat()[i], full = textOf(msg);\n      edit = { floor: i, mode: 'text', full, block: blockOf(full), rawJson: true };\n      q('ed').value = edit.block; q('mfl').textContent = `第 ${i} 楼`; q('hint').textContent = '';\n      q('bEdMode').style.display = 'none';\n      q('edRole').style.display = 'none';\n      q('edForm').style.display = 'none';\n      q('ed').style.display = '';\n    }\n    q('modal').classList.add('on'); q('modal').setAttribute('aria-hidden', 'false');\n  }\n  function closeEdit() { q('modal').classList.remove('on'); q('modal').setAttribute('aria-hidden', 'true'); }\n  async function save() {\n    if (!edit) { q('hint').textContent = '找不到原楼层'; return; }\n    if (edit.mode === 'mvu') {\n      if (!edit.rawJson) syncFormToData();\n      const nv = q('ed').value.trim();\n      let parsed;\n      try { parsed = JSON.parse(nv); } catch (e) { q('hint').textContent = `JSON 格式错误：${e.message}`; return; }\n      try { await host.saveStat(edit.floor, parsed); } catch (e) { q('hint').textContent = `保存失败：${e.message}`; return; }\n      edit.block = JSON.stringify(parsed, null, 2);\n      edit.data = JSON.parse(edit.block);\n      renderEditForm();\n      q('hint').textContent = `已存回第 ${edit.floor} 楼变量`;\n      reload(); render();\n      return;\n    }\n    const nv = q('ed').value.trim();\n    if (!edit.block) { q('hint').textContent = '找不到原楼层'; return; }\n    const full = edit.full.replace(edit.block, () => nv);\n    try { await host.save(edit.floor, full); } catch (e) { q('hint').textContent = `保存失败：${e.message}`; return; }\n    edit.full = full; edit.block = nv;\n    q('hint').textContent = `已存回第 ${edit.floor} 楼`;\n    reload(); render();\n  }\n\n  q('bEdit').onclick = () => openEdit(+q('bEdit').dataset.f);\n  q('bEdMode').onclick = () => {\n    if (!edit || edit.mode !== 'mvu') return;\n    if (!edit.rawJson) {\n      syncFormToData();\n      setEditView(true);\n    } else {\n      try { edit.data = JSON.parse(q('ed').value); } catch (e) { q('hint').textContent = `JSON 格式错误：${e.message}`; return; }\n      renderEditForm();\n      setEditView(false);\n    }\n  };\n  q('edRole').onchange = () => {\n    if (!edit || edit.mode !== 'mvu') return;\n    syncFormToData();\n    edit.roleKey = q('edRole').value;\n    renderEditForm();\n  };\n  q('bView').onclick = () => { forceFull = !forceFull; reload(); render(); };\n  q('bHist').onclick = () => { view = view === 'hist' ? 'now' : 'hist'; render(); };\n  q('bRevert').onclick = () => {\n    if (!edit) return;\n    q('ed').value = edit.block;\n    if (edit.mode === 'mvu') { edit.data = JSON.parse(edit.block); renderEditForm(); }\n  };\n  q('bClose').onclick = closeEdit;\n  q('bSave').onclick = save;\n  document.addEventListener('keydown', e => { if (e.key === 'Escape' && q('modal').classList.contains('on')) closeEdit(); });\n\n  // 小手机换纸/夜、聊天有变时调\n  window.setTheme = t => { lg.dataset.theme = t; render(); };\n  window.enter = () => { lg.classList.remove('enter'); void lg.offsetWidth; lg.classList.add('enter'); };\n  window.refresh = () => { reload(); render(); };\n  lg.dataset.theme = get('theme', 'paper');\n  if (host && host.inline) lg.classList.add('inline');\n  if (host && host.resize) new ResizeObserver(() => host.resize(lg.offsetHeight)).observe(lg);\n  reload(); render(); window.enter();\n})();\n<\/script>\n<\/body>\n<\/html>\n";
const PREG_HTML = "<!DOCTYPE html>\n<html lang=\"zh-CN\">\n<head>\n<meta charset=\"UTF-8\">\n<style>\n:root{\n  --bg-panel:#ffffff;\n  --bg-card:#f7f7f9;\n  --bg-elev:#ffffff;\n  --border:#e6e8ee;\n  --accent:#7c4dff;\n  --accent-2:#ff5fa2;\n  --text-m:#2c3440;\n  --text-s:#7b8494;\n  --bg-tag:rgba(124,77,255,.10);\n  --warn-bg:rgba(255,95,162,.08);\n  --warn-border:rgba(255,95,162,.22);\n  --shadow:0 10px 28px rgba(33,37,41,.08);\n  --blur:none;\n  --base-fs:13px;\n  --r1:16px;\n  --r2:12px;\n  --r-btn:8px;\n}\n*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;scrollbar-width:thin;scrollbar-color:rgba(128,128,128,.28) transparent}\n::-webkit-scrollbar{width:4px;height:4px}::-webkit-scrollbar-thumb{background:rgba(128,128,128,.28);border-radius:10px}::-webkit-scrollbar-track{background:transparent}\nbody{font-family:-apple-system,BlinkMacSystemFont,\"PingFang SC\",\"Segoe UI\",sans-serif;font-size:var(--base-fs);color:var(--text-m)}\n#time-capsule{display:none}\n.main-container{background:var(--bg-panel);border:1px solid var(--border);border-radius:var(--r1);overflow:hidden;margin-top:8px;color:var(--text-m);position:relative;transition:.28s ease;width:100%;max-width:760px;margin-left:auto;margin-right:auto;box-shadow:var(--shadow);backdrop-filter:var(--blur);-webkit-backdrop-filter:var(--blur)}\n.header{padding:10px 14px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border);background:linear-gradient(180deg,rgba(124,77,255,.05),rgba(124,77,255,0));cursor:pointer;user-select:none}\n.header-left{display:flex;align-items:center;gap:10px;min-width:0;flex:1}\n.fold-indicator{width:22px;height:22px;border-radius:999px;display:flex;align-items:center;justify-content:center;background:var(--bg-card);border:1px solid var(--border);transition:.22s}\n.fold-indicator svg{width:12px;height:12px;fill:var(--accent);transition:.22s}\n.main-container.open .fold-indicator svg{transform:rotate(180deg)}\n.header-title{font-weight:900;color:var(--accent);font-size:.96em;letter-spacing:.4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.header-sub{font-size:.72em;color:var(--text-s);margin-top:2px}\n.controls-wrapper{display:flex;align-items:center;gap:4px;flex-shrink:0}\n.menu-items{display:flex;gap:4px;max-width:0;opacity:0;overflow:hidden;transition:.35s cubic-bezier(.165,.84,.44,1);pointer-events:none}\n.controls-wrapper.open .menu-items{max-width:360px;opacity:1;pointer-events:auto}\n.icon-btn{width:30px;height:30px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0}\n.icon-inner{width:22px;height:22px;border-radius:var(--r-btn);background:var(--bg-card);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;transition:.2s;font-weight:900;font-size:11px;color:var(--accent)}\n.icon-btn svg{width:12px;height:12px;fill:var(--accent)}\n.controls-wrapper.open .trigger-btn svg{transform:rotate(45deg);transition:.25s}\n.body{display:none;padding:12px;background:var(--bg-panel)}\n.main-container.open .body{display:block}\n.empty-state{text-align:center;padding:28px 16px;color:var(--text-s);font-weight:800}\n.cards-wrap{display:flex;flex-direction:column;gap:12px}\n.status-card{position:relative;background:var(--bg-card);border:1px solid var(--border);border-radius:var(--r2);overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,.03);animation:fadeIn .2s ease}\n.status-card::before{content:\"\";position:absolute;right:-30px;top:-30px;width:110px;height:110px;border-radius:50%;background:var(--card-accent,var(--accent));opacity:.10;filter:blur(18px)}\n.status-card::after{content:\"\";position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(180deg,var(--card-accent,var(--accent)),var(--card-accent-2,var(--accent-2)))}\n@keyframes fadeIn{from{opacity:.4;transform:translateY(2px)}to{opacity:1;transform:translateY(0)}}\n.card-head{padding:12px 14px 10px;border-bottom:1px solid var(--border);position:relative}\n.head-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:6px}\n.name-badge{display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;background:var(--bg-tag);color:var(--card-accent,var(--accent));font-size:.78em;font-weight:900;border:1px solid rgba(0,0,0,.04)}\n.phase-badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;background:var(--card-accent,var(--accent));color:#fff;font-size:.78em;font-weight:900;box-shadow:0 4px 12px rgba(0,0,0,.08)}\n.card-title{font-size:1.2em;font-weight:900;color:var(--text-m);line-height:1.25}\n.card-sub{font-size:.84em;color:var(--text-s);margin-top:4px;line-height:1.45}\n.minor-box{margin-top:10px;padding:9px 10px;border-radius:10px;background:var(--warn-bg);border:1px solid var(--warn-border);font-size:.84em;line-height:1.5;color:var(--text-m)}\n.minor-box b{color:var(--card-accent,var(--accent-2))}\n.metric-area{padding:12px 14px 10px}\n.metric-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.metric-item{background:var(--bg-elev);border:1px solid var(--border);border-radius:10px;padding:10px 11px;min-width:0}\n.metric-k{font-size:.78em;color:var(--text-s);margin-bottom:4px}\n.metric-v{font-size:1.08em;font-weight:900;color:var(--text-m);line-height:1.15;word-break:break-word}\n.metric-v.highlight{color:var(--card-accent,var(--accent))}\n.progress-track{height:8px;background:rgba(125,125,125,.12);border-radius:999px;overflow:hidden;margin-top:10px}\n.progress-fill{height:100%;width:0;background:linear-gradient(90deg,var(--card-accent,var(--accent)),var(--card-accent-2,var(--accent-2)));border-radius:999px;transition:width .35s}\n.calc-box{padding:0 14px 10px}\n.calc-box details{background:var(--bg-elev);border:1px dashed var(--border);border-radius:10px;padding:8px 10px}\n.calc-box summary{cursor:pointer;list-style:none;font-size:.8em;font-weight:900;color:var(--text-s);display:flex;align-items:center;gap:6px;user-select:none}\n.calc-box summary::-webkit-details-marker{display:none}\n.calc-content{font-size:.83em;line-height:1.55;color:var(--text-m);margin-top:8px;white-space:pre-wrap;word-break:break-word}\n.rows{padding:0 14px 14px;display:flex;flex-direction:column;gap:8px}\n.row-item{display:flex;gap:10px;align-items:flex-start;background:var(--bg-elev);border:1px solid var(--border);border-radius:10px;padding:10px 11px;position:relative;overflow:hidden}\n.row-item::before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--card-accent,var(--accent));opacity:.92}\n.row-icon{width:28px;flex-shrink:0;text-align:center;font-size:1.22em;line-height:1.2;padding-top:1px}\n.row-main{flex:1;min-width:0}\n.row-k{font-size:.77em;color:var(--text-s);margin-bottom:3px;font-weight:900}\n.row-v{font-size:.91em;color:var(--text-m);font-weight:800;line-height:1.45;word-break:break-word}\n.profile-switcher{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;padding-bottom:2px}\n.profile-pill{display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border-radius:999px;background:var(--bg-card);border:1px solid var(--border);cursor:pointer;font-weight:900;font-size:.82em;color:var(--text-m);transition:.18s}\n.profile-pill:hover{transform:translateY(-1px)}\n.profile-pill.active{color:#fff;border-color:transparent;box-shadow:0 6px 16px rgba(0,0,0,.10)}\n.profile-dot{width:8px;height:8px;border-radius:50%;background:currentColor;opacity:.95}\n.profile-info{font-size:.76em;color:var(--text-s);font-weight:900;margin-bottom:8px}\n.modal-overlay{position:absolute;inset:0;display:none;align-items:flex-start;justify-content:center;z-index:99;padding:12px;border-radius:inherit;background:rgba(255,255,255,.03);backdrop-filter:blur(8px)}\n.modal-card{background:var(--bg-panel);border:1px solid var(--border);border-radius:var(--r1);width:95%;max-width:580px;max-height:100%;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 14px 42px rgba(0,0,0,.18)}\n.modal-header{padding:9px 12px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;background:var(--bg-card)}\n.modal-title{font-size:.92em;font-weight:900;color:var(--accent)}\n.modal-close{cursor:pointer;color:var(--text-s);font-size:1.5em;line-height:1}\n.modal-scroll{overflow-y:auto;flex:1;padding:12px}\n.history-title{font-size:.78em;font-weight:900;color:var(--text-s);margin-bottom:6px}\n.history-list{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}\n.history-btn,.mini-btn{padding:6px 10px;border:1px solid var(--border);background:var(--bg-card);cursor:pointer;border-radius:var(--r-btn);color:var(--text-m);font-weight:900;font-size:.82em}\n.history-btn.active{background:var(--accent);color:#fff;border-color:var(--accent)}\n.edit-block{margin:10px 0 8px;padding-top:10px;border-top:1px dashed var(--border)}\n.row-flex{display:flex;gap:6px;align-items:center;margin-bottom:6px;flex-wrap:wrap}\n.floor-input,.edit-textarea{background:var(--bg-elev);color:var(--text-m);border:1px solid var(--border);border-radius:var(--r-btn);outline:none}\n.floor-input{padding:6px 8px;font-size:.85em;flex:0 0 84px}\n.query-hint{font-size:.76em;color:var(--text-s);min-height:16px}\n.edit-textarea{width:100%;height:230px;padding:8px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.84em;line-height:1.45;resize:vertical}\n.action-row{padding:10px;display:flex;gap:8px;border-top:1px solid var(--border);background:var(--bg-panel)}\n.primary-btn,.ghost-btn{flex:1;padding:9px 0;border:none;border-radius:var(--r-btn);font-weight:900;cursor:pointer}\n.primary-btn{background:var(--accent);color:#fff}\n.ghost-btn{background:var(--bg-card);color:#d32f2f;border:1px solid #d32f2f}\n.footer-fold{display:flex;justify-content:center;padding:3px 0 7px}\n.footer-fold-btn{padding:2px 12px;cursor:pointer;opacity:.3;transition:.2s}\n.footer-fold-btn:hover{opacity:.9;transform:translateY(-1px)}\n.footer-fold-btn svg{width:14px;height:14px;fill:var(--text-s);transition:.2s}\n.main-container:not(.open) .footer-fold{display:none}\n.theme-toast{position:absolute;right:12px;bottom:10px;background:var(--bg-elev);color:var(--text-m);border:1px solid var(--border);border-radius:999px;padding:5px 10px;font-size:.76em;font-weight:900;box-shadow:0 6px 14px rgba(0,0,0,.08);opacity:0;pointer-events:none;transform:translateY(8px);transition:.24s;z-index:5}\n.theme-toast.show{opacity:1;transform:translateY(0)}\n.theme-tag{font-size:.72em;color:var(--text-s);font-weight:900;padding:2px 8px;border:1px solid var(--border);border-radius:999px;background:var(--bg-card)}\n@media (max-width:560px){.metric-grid{grid-template-columns:1fr}.card-title{font-size:1.12em}.header-sub{display:none}}\n<\/style>\n<\/head>\n<body>\n<textarea id=\"time-capsule\">$1<\/textarea>\n<div id=\"main-app\" class=\"main-container\">\n  <div id=\"historyModalOverlay\" class=\"modal-overlay\" onclick=\"closeHistoryPanel()\">\n    <div class=\"modal-card\" onclick=\"event.stopPropagation()\">\n      <div class=\"modal-header\">\n        <div class=\"modal-title\">数据历史与实时编辑<\/div>\n        <div class=\"modal-close\" onclick=\"closeHistoryPanel()\">×<\/div>\n      <\/div>\n      <div class=\"modal-scroll\">\n        <div class=\"history-title\">最近 5 个含数据的楼层：<\/div>\n        <div class=\"history-list\" id=\"historyList\"><\/div>\n        <div class=\"edit-block\">\n          <div class=\"row-flex\">\n            <span style=\"font-size:.8em;color:var(--text-s);font-weight:900;white-space:nowrap;\">指定楼层<\/span>\n            <input id=\"historyFloorInput\" type=\"number\" class=\"floor-input\" min=\"0\" placeholder=\"楼层号\">\n            <button class=\"mini-btn\" onclick=\"queryHistoryFloor()\">查询<\/button>\n          <\/div>\n          <div id=\"historyQueryHint\" class=\"query-hint\">可输入楼层号直接跳转编辑<\/div>\n        <\/div>\n        <textarea id=\"liveEditArea\" class=\"edit-textarea\" placeholder=\"此处编辑 &lt;status_profile&gt; 内容...&#10;修改后会实时预览\" oninput=\"triggerLivePreview()\"><\/textarea>\n      <\/div>\n      <div class=\"action-row\">\n        <button class=\"ghost-btn\" onclick=\"revertEdit()\">撤回更改<\/button>\n        <button class=\"primary-btn\" onclick=\"saveEditedData()\">保存到原楼层<\/button>\n      <\/div>\n    <\/div>\n  <\/div>\n\n  <div class=\"header\" id=\"appHeader\">\n    <div class=\"header-left\">\n      <div class=\"fold-indicator\"><svg viewBox=\"0 0 24 24\"><path d=\"M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z\"/><\/svg><\/div>\n      <div style=\"min-width:0;flex:1;\">\n        <div class=\"header-title\">状态监测终端<\/div>\n        <div class=\"header-sub\">多主题 · 阶段判色 · 多角色切换<\/div>\n      <\/div>\n      <div id=\"themeTag\" class=\"theme-tag\">主题<\/div>\n    <\/div>\n    <div class=\"controls-wrapper\" id=\"controlsWrapper\">\n      <div class=\"menu-items\">\n        <div class=\"icon-btn\" id=\"themeBtn\" title=\"切换主题\"><div class=\"icon-inner\"><svg viewBox=\"0 0 24 24\"><path d=\"M12 3a9 9 0 109 9 1 1 0 00-1.34-.94A7 7 0 0112 5a7 7 0 01-6.06 3.5A1 1 0 004.94 10 9 9 0 0012 21z\"/><\/svg><\/div><\/div>\n        <div class=\"icon-btn\" id=\"historyBtn\" title=\"历史与编辑\"><div class=\"icon-inner\"><svg viewBox=\"0 0 24 24\"><path d=\"M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm17.71-10.04a1.003 1.003 0 000-1.42l-2.5-2.5a1.003 1.003 0 00-1.42 0l-1.96 1.96 3.75 3.75 2.13-1.79z\"/><\/svg><\/div><\/div>\n        <div class=\"icon-btn\" id=\"foldBtn\" title=\"折叠/展开\"><div class=\"icon-inner\"><svg viewBox=\"0 0 24 24\"><path d=\"M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z\"/><\/svg><\/div><\/div>\n      <\/div>\n      <div class=\"icon-btn trigger-btn\" id=\"menuBtn\"><div class=\"icon-inner\"><svg viewBox=\"0 0 24 24\"><path d=\"M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z\"/><\/svg><\/div><\/div>\n    <\/div>\n  <\/div>\n\n  <div class=\"body\" id=\"render-target\"><\/div>\n  <div class=\"footer-fold\"><div class=\"footer-fold-btn\" id=\"footerFoldBtn\" title=\"折叠面板\"><svg viewBox=\"0 0 24 24\"><path d=\"M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z\"/><\/svg><\/div><\/div>\n  <div id=\"themeToast\" class=\"theme-toast\"><\/div>\n<\/div>\n\n<script>\n(function(){\n  const $ = id => document.getElementById(id);\n  const app = $('main-app');\n  const LS_THEME = 'status_monitor_theme_v42';\n  const LS_OPEN = 'status_monitor_open_v42';\n  const LS_PROFILE = 'status_monitor_profile_v42';\n  let activeEditFloor = -1;\n  let activeEditSwipe = null;\n  let originalText = '';\n  let originalFullText = '';\n  let originalStatusBlock = '';\n  let activeProfileKey = null;\n\n  const THEMES = [\n    {name:'柔白医疗', vars:{'--bg-panel':'#ffffff','--bg-card':'#f7f7f9','--bg-elev':'#ffffff','--border':'#e6e8ee','--accent':'#7c4dff','--accent-2':'#ff5fa2','--text-m':'#2c3440','--text-s':'#7b8494','--bg-tag':'rgba(124,77,255,.10)','--warn-bg':'rgba(255,95,162,.08)','--warn-border':'rgba(255,95,162,.22)','--shadow':'0 10px 28px rgba(33,37,41,.08)','--blur':'none'}},\n    {name:'深夜终端', vars:{'--bg-panel':'#12151d','--bg-card':'#171b24','--bg-elev':'#1d2330','--border':'#2a3242','--accent':'#7aa2ff','--accent-2':'#57e6ff','--text-m':'#e6edf7','--text-s':'#95a2b8','--bg-tag':'rgba(122,162,255,.14)','--warn-bg':'rgba(255,130,130,.10)','--warn-border':'rgba(255,130,130,.22)','--shadow':'0 12px 32px rgba(0,0,0,.28)','--blur':'none'}},\n    {name:'樱粉监测', vars:{'--bg-panel':'#fff8fb','--bg-card':'#fff0f6','--bg-elev':'#ffffff','--border':'#f4d7e4','--accent':'#ff5fa2','--accent-2':'#ff84c1','--text-m':'#4f3340','--text-s':'#9f7484','--bg-tag':'rgba(255,95,162,.12)','--warn-bg':'rgba(255,95,162,.10)','--warn-border':'rgba(255,95,162,.24)','--shadow':'0 10px 28px rgba(255,95,162,.12)','--blur':'none'}},\n    {name:'薄荷护理', vars:{'--bg-panel':'#f6fffc','--bg-card':'#ecfffa','--bg-elev':'#ffffff','--border':'#cdeee4','--accent':'#1fa37a','--accent-2':'#56d7b2','--text-m':'#24433a','--text-s':'#6b9388','--bg-tag':'rgba(31,163,122,.11)','--warn-bg':'rgba(255,184,77,.10)','--warn-border':'rgba(255,184,77,.22)','--shadow':'0 10px 28px rgba(31,163,122,.10)','--blur':'none'}},\n    {name:'琥珀预警', vars:{'--bg-panel':'#fffaf2','--bg-card':'#fff3de','--bg-elev':'#ffffff','--border':'#f1ddb3','--accent':'#d68910','--accent-2':'#ffb347','--text-m':'#4d3a16','--text-s':'#8f7748','--bg-tag':'rgba(214,137,16,.12)','--warn-bg':'rgba(214,137,16,.10)','--warn-border':'rgba(214,137,16,.22)','--shadow':'0 10px 28px rgba(214,137,16,.12)','--blur':'none'}},\n    {name:'玻璃紫雾', vars:{'--bg-panel':'rgba(255,255,255,.42)','--bg-card':'rgba(255,255,255,.28)','--bg-elev':'rgba(255,255,255,.36)','--border':'rgba(255,255,255,.42)','--accent':'#9b7cff','--accent-2':'#ff7ed1','--text-m':'#2f2a44','--text-s':'#6d6887','--bg-tag':'rgba(155,124,255,.14)','--warn-bg':'rgba(255,126,209,.10)','--warn-border':'rgba(155,124,255,.22)','--shadow':'0 14px 36px rgba(77,48,146,.16)','--blur':'blur(12px)'}}\n  ];\n\n  function safe(s){return String(s||'').replace(/[&<>\\\"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[m]));}\n  function nl2br(s){return safe(s).replace(/\\n/g,'<br>');}\n  function getLineMap(block){\n    const map = {};\n    String(block||'').split(/\\r?\\n/).forEach(line=>{\n      const m = line.match(/^\\s*([^：:]+)\\s*[：:]\\s*(.*)$/);\n      if(m) map[m[1].trim()] = m[2].trim();\n    });\n    return map;\n  }\n  function parseDataTriple(v){\n    const arr = String(v||'').split(/[|｜]/).map(s=>s.trim());\n    return [arr[0]||'', arr[1]||'', arr[2]||''];\n  }\n  function extractPercent(text){\n    const m = String(text||'').match(/(\\d+(?:\\.\\d+)?)\\s*%/);\n    if(!m) return null;\n    const n = parseFloat(m[1]);\n    return isNaN(n) ? null : Math.max(0, Math.min(100, n));\n  }\n  function splitProgress(desc){\n    const arr = String(desc||'').split(/[|｜]/).map(s=>s.trim()).filter(Boolean);\n    return { phase: arr[0] || '监测中', sub: arr.slice(1).join(' | ') };\n  }\n  function extractStatusBlocks(text){\n    const matches = String(text||'').match(/(?:<status_profile\\s+name=\"[^\"]+\">[\\s\\S]*?<\\/status_profile>\\s*)+/g);\n    return matches ? matches.join('\\n').trim() : '';\n  }\n\n  function smartAccentByPhase(phase){\n    const t = String(phase || '').trim();\n\n    // 🌟孕期：琥珀金与玫瑰色 (受孕特殊状态)\n    if(/孕早期|孕中期|孕晚期|妊娠|孕/.test(t)){\n      return {a:'#d68910', b:'#ff4fa3', wbg:'rgba(214,137,16,.08)', wbd:'rgba(214,137,16,.24)'};\n    }\n    // 💘排卵期：明艳洋红与蜜桃粉 (高危预警，活力充沛)\n    if(/排卵期/.test(t)){\n      return {a:'#ff4d85', b:'#ff8fb3', wbg:'rgba(255,77,133,.08)', wbd:'rgba(255,77,133,.24)'};\n    }\n    // 🌙黄体期：翡翠绿与薄荷绿 (平稳过渡，安全期)\n    if(/黄体期/.test(t)){\n      return {a:'#1fa37a', b:'#6ad9a7', wbg:'rgba(31,163,122,.08)', wbd:'rgba(31,163,122,.22)'};\n    }\n    // 🌿卵泡期：紫罗兰与鸢尾蓝 (清冷静谧，身体恢复期)\n    if(/卵泡期/.test(t)){\n      return {a:'#6c5ce7', b:'#9fa8da', wbg:'rgba(108,92,231,.08)', wbd:'rgba(108,92,231,.22)'};\n    }\n    // 🩸月经期：深血红与珊瑚红 (厚重有质感，不再是亮的粉色)\n    if(/月经期|经期/.test(t)){\n      return {a:'#c62828', b:'#e57373', wbg:'rgba(198,40,40,.08)', wbd:'rgba(198,40,40,.22)'};\n    }\n\n    return {a:'var(--accent)', b:'var(--accent-2)', wbg:'var(--warn-bg)', wbd:'var(--warn-border)'};\n  }\n\n  function parseProfiles(raw){\n    const list = [];\n    const regex = /<status_profile\\s+name=\"([^\"]+)\">([\\s\\S]*?)<\\/status_profile>/g;\n    let m, idx = 0;\n    while((m = regex.exec(String(raw||''))) !== null){\n      const name = m[1].trim();\n      const body = m[2];\n      const map = getLineMap(body);\n      const title = map['状态标题'] || '状态监测';\n      const progressDesc = map['进度描述'] || '';\n      const minor = map['次要描述'] || '';\n      const calc = map['计算说明'] || '';\n      const d1 = parseDataTriple(map['数据项一']);\n      const d2 = parseDataTriple(map['数据项二']);\n      const s1 = parseDataTriple(map['状态条一']);\n      const s2 = parseDataTriple(map['状态条二']);\n      const s3 = parseDataTriple(map['状态条三']);\n      const pr = splitProgress(progressDesc);\n      const percent = extractPercent(d2[1]) ?? extractPercent(d1[1]) ?? extractPercent(calc) ?? 0;\n      const colors = smartAccentByPhase(pr.phase);\n      list.push({key:name+'__'+idx,name,title,minor,calc,d1,d2,rows:[s1,s2,s3],phase:pr.phase,sub:pr.sub,percent,colors});\n      idx++;\n    }\n    return list;\n  }\n\n  function renderProfileCard(p){\n    return '<div class=\"status-card\" style=\"--card-accent:'+p.colors.a+';--card-accent-2:'+p.colors.b+';--warn-bg:'+p.colors.wbg+';--warn-border:'+p.colors.wbd+'\">'\n      + '<div class=\"card-head\">'\n      +   '<div class=\"head-top\">'\n      +     '<span class=\"name-badge\">'+safe(p.name)+'<\/span>'\n      +     '<span class=\"phase-badge\">'+safe(p.phase)+'<\/span>'\n      +   '<\/div>'\n      +   '<div class=\"card-title\">'+safe(p.title)+'<\/div>'\n      +   (p.sub ? '<div class=\"card-sub\">'+safe(p.sub)+'<\/div>' : '')\n      +   (p.minor ? '<div class=\"minor-box\"><b>附加说明：<\/b>'+nl2br(p.minor)+'<\/div>' : '')\n      + '<\/div>'\n      + '<div class=\"metric-area\">'\n      +   '<div class=\"metric-grid\">'\n      +     '<div class=\"metric-item\"><div class=\"metric-k\">'+safe(p.d1[0]||'数据项一')+'<\/div><div class=\"metric-v\">'+safe(p.d1[1]||'-')+'<\/div><\/div>'\n      +     '<div class=\"metric-item\"><div class=\"metric-k\">'+safe(p.d2[0]||'数据项二')+'<\/div><div class=\"metric-v highlight\">'+safe(p.d2[1]||'-')+'<\/div><\/div>'\n      +   '<\/div>'\n      +   '<div class=\"progress-track\"><div class=\"progress-fill\" style=\"width:'+p.percent+'%\"><\/div><\/div>'\n      + '<\/div>'\n      + (p.calc ? '<div class=\"calc-box\"><details><summary>🔬 逻辑与计算推演<\/summary><div class=\"calc-content\">'+nl2br(p.calc)+'<\/div><\/details><\/div>' : '')\n      + '<div class=\"rows\">'\n      + p.rows.filter(r=>r[0]||r[1]||r[2]).map(r => '<div class=\"row-item\"><div class=\"row-icon\">'+safe(r[0]||'•')+'<\/div><div class=\"row-main\"><div class=\"row-k\">'+safe(r[1]||'状态条')+'<\/div><div class=\"row-v\">'+nl2br(r[2]||'-')+'<\/div><\/div><\/div>').join('')\n      + '<\/div>'\n      + '<\/div>';\n  }\n\n  function ensureActiveProfile(profiles){\n    if(!profiles.length){ activeProfileKey = null; return; }\n    const exists = profiles.some(p => p.key === activeProfileKey);\n    if(exists) return;\n    const saved = localStorage.getItem(LS_PROFILE);\n    if(saved && profiles.some(p => p.name === saved)){\n      activeProfileKey = profiles.find(p => p.name === saved).key;\n      return;\n    }\n    activeProfileKey = profiles[0].key;\n  }\n\n  function bindProfileSwitcher(target){\n    target.querySelectorAll('.profile-pill').forEach(el => {\n      el.addEventListener('click', function(e){\n        e.preventDefault();\n        e.stopPropagation();\n        activeProfileKey = decodeURIComponent(this.dataset.profileKey || '');\n        render();\n      });\n    });\n  }\n\n  function render(overrideRaw=null){\n    const raw = overrideRaw !== null ? overrideRaw : $('time-capsule').value;\n    const profiles = parseProfiles(raw);\n    const target = $('render-target');\n    if(!profiles.length){\n      target.innerHTML = '<div class=\"empty-state\">未检测到状态档案数据<\/div>';\n      return;\n    }\n\n    ensureActiveProfile(profiles);\n    const active = profiles.find(p => p.key === activeProfileKey) || profiles[0];\n    if(active) localStorage.setItem(LS_PROFILE, active.name);\n\n    if(profiles.length === 1){\n      target.innerHTML = '<div class=\"cards-wrap\">' + renderProfileCard(profiles[0]) + '<\/div>';\n      return;\n    }\n\n    const switcher = '<div class=\"profile-info\">检测到 '+profiles.length+' 个角色，点击名字切换显示<\/div>'\n      + '<div class=\"profile-switcher\">'\n      + profiles.map(p => {\n          const isActive = p.key === activeProfileKey;\n          const style = isActive\n            ? 'style=\"background:'+p.colors.a+';color:#fff\"'\n            : 'style=\"border-color:'+p.colors.a+'55\"';\n          return '<div class=\"profile-pill '+(isActive?'active':'')+'\" '+style+' data-profile-key=\"'+encodeURIComponent(p.key)+'\">'\n            + '<span class=\"profile-dot\"><\/span>'\n            + '<span>'+safe(p.name)+'<\/span>'\n            + '<\/div>';\n        }).join('')\n      + '<\/div>';\n\n    target.innerHTML = '<div class=\"cards-wrap\">' + switcher + renderProfileCard(active) + '<\/div>';\n    bindProfileSwitcher(target);\n  }\n\n  function getChat(){\n    return window.SillyTavern?.chat || (typeof getContext==='function' ? getContext()?.chat : []);\n  }\n  function getMessageText(msg){\n    if(!msg) return {text:'', swipe:null};\n    let text = msg.mes || '';\n    let swipe = null;\n    if(msg.swipes && msg.swipe_id !== undefined && msg.swipes[msg.swipe_id]){\n      swipe = msg.swipe_id;\n      text = msg.swipes[swipe]?.mes || text;\n    }\n    return {text, swipe};\n  }\n\n  function loadFloorData(idx, sId, text, btnNode){\n    document.querySelectorAll('.history-btn').forEach(b=>b.classList.remove('active'));\n    if(btnNode) btnNode.classList.add('active');\n\n    activeEditFloor = idx;\n    activeEditSwipe = sId;\n\n    originalFullText = String(text || '');\n    originalStatusBlock = extractStatusBlocks(originalFullText);\n    originalText = originalStatusBlock || '';\n\n    $('liveEditArea').value = originalText;\n    activeProfileKey = null;\n    render(originalText);\n\n    if($('historyQueryHint')){\n      $('historyQueryHint').innerText = '当前编辑：楼层 '+idx+(sId!==null?' (分支'+(sId+1)+')':'');\n      $('historyQueryHint').style.color = 'var(--text-s)';\n    }\n  }\n\n  function buildHistoryList(){\n    const chat = getChat();\n    const container = $('historyList');\n    container.innerHTML = '';\n    if($('historyQueryHint')){\n      $('historyQueryHint').innerText = '可输入楼层号直接跳转编辑';\n      $('historyQueryHint').style.color = 'var(--text-s)';\n    }\n    const floors = [];\n    for(let i=chat.length-1;i>=0;i--){\n      const msg = chat[i];\n      if(!msg) continue;\n      const info = getMessageText(msg);\n      if(info.text && info.text.includes('<status_profile')) floors.push({idx:i,sId:info.swipe,text:info.text});\n      if(floors.length >= 5) break;\n    }\n    if(!floors.length){\n      container.innerHTML = '<div style=\"color:var(--text-s)\">最近楼层中未检测到状态数据<\/div>';\n      $('liveEditArea').value = '';\n      return;\n    }\n    floors.forEach((f,index)=>{\n      const btn = document.createElement('div');\n      btn.className = 'history-btn' + (index===0 ? ' active' : '');\n      btn.innerText = '楼层 '+f.idx + (f.sId!==null ? ' (分支'+(f.sId+1)+')' : '');\n      btn.onclick = ()=>loadFloorData(f.idx, f.sId, f.text, btn);\n      container.appendChild(btn);\n    });\n    loadFloorData(floors[0].idx, floors[0].sId, floors[0].text, container.firstChild);\n  }\n\n  window.queryHistoryFloor = () => {\n    const chat = getChat();\n    const floorNum = parseInt($('historyFloorInput').value);\n    const hint = $('historyQueryHint');\n    if(isNaN(floorNum) || floorNum < 0 || floorNum >= chat.length){\n      hint.innerText = '请输入有效楼层号：0 - ' + (chat.length - 1);\n      hint.style.color = '#d32f2f';\n      return;\n    }\n    const msg = chat[floorNum];\n    if(!msg){\n      hint.innerText = '该楼层不存在';\n      hint.style.color = '#d32f2f';\n      return;\n    }\n    const info = getMessageText(msg);\n    const blocks = extractStatusBlocks(info.text);\n    if(!blocks){\n      hint.innerText = '楼层 ' + floorNum + ' 未找到 <status_profile> 数据';\n      hint.style.color = '#d32f2f';\n      return;\n    }\n    document.querySelectorAll('.history-btn').forEach(b=>b.classList.remove('active'));\n    activeEditFloor = floorNum;\n    activeEditSwipe = info.swipe;\n    originalFullText = String(info.text || '');\n    originalStatusBlock = blocks;\n    originalText = blocks;\n    $('liveEditArea').value = blocks;\n    activeProfileKey = null;\n    render(blocks);\n    hint.innerText = '已定位楼层 ' + floorNum + (info.swipe!==null ? ' 的分支 ' + (info.swipe+1) : '');\n    hint.style.color = 'var(--accent)';\n  };\n\n  window.triggerLivePreview = () => { activeProfileKey = null; render($('liveEditArea').value); };\n  window.revertEdit = () => { $('liveEditArea').value = originalText; activeProfileKey = null; render(originalText); };\n  window.saveEditedData = async () => {\n    if(activeEditFloor < 0){\n      alert('请先选择或查询一个楼层');\n      return;\n    }\n\n    const chat = getChat();\n    const msg = chat[activeEditFloor];\n    if(!msg){\n      alert('目标楼层不存在');\n      return;\n    }\n\n    const newContent = $('liveEditArea').value.trim();\n    if(!newContent){\n      if(!confirm('编辑区为空，保存后会移除该楼层的状态栏，是否继续？')) return;\n    }\n\n    let fullText = String(originalFullText || '');\n    const oldBlock = String(originalStatusBlock || '');\n\n    if(!fullText){\n      alert('原始消息为空，无法保存');\n      return;\n    }\n\n    let updatedText = fullText;\n\n    if(oldBlock && fullText.includes(oldBlock)){\n      updatedText = fullText.replace(oldBlock, newContent);\n    } else {\n      const blockRegex = /(?:<status_profile\\s+name=\"[^\"]+\">[\\s\\S]*?<\\/status_profile>\\s*)+/m;\n      if(blockRegex.test(fullText)){\n        updatedText = fullText.replace(blockRegex, newContent);\n      } else {\n        updatedText = fullText + (fullText.trim() ? '\\n\\n' : '') + newContent;\n      }\n    }\n\n    if(msg.swipes && activeEditSwipe !== null && msg.swipes[activeEditSwipe]){\n      msg.swipes[activeEditSwipe].mes = updatedText;\n      if(msg.swipe_id === activeEditSwipe) msg.mes = updatedText;\n    } else {\n      msg.mes = updatedText;\n    }\n\n    if(typeof SillyTavern?.saveChat === 'function') await SillyTavern.saveChat();\n    else if(typeof saveChat === 'function') await saveChat();\n\n    originalFullText = updatedText;\n    originalStatusBlock = newContent;\n    originalText = newContent;\n    $('time-capsule').value = newContent;\n    activeProfileKey = null;\n    render(newContent);\n\n    alert('楼层 ' + activeEditFloor + ' 的状态数据已保存，其他正文内容已保留');\n  };\n\n  function showThemeToast(text){\n    const t = $('themeToast');\n    t.textContent = text;\n    t.classList.add('show');\n    clearTimeout(showThemeToast._timer);\n    showThemeToast._timer = setTimeout(()=>t.classList.remove('show'), 1400);\n  }\n  function applyTheme(index, silent){\n    const i = ((index % THEMES.length) + THEMES.length) % THEMES.length;\n    const th = THEMES[i];\n    Object.entries(th.vars).forEach(([k,v])=>document.documentElement.style.setProperty(k,v));\n    localStorage.setItem(LS_THEME, String(i));\n    $('themeTag').textContent = th.name;\n    if(!silent) showThemeToast('主题：' + th.name);\n  }\n  function cycleTheme(){\n    const cur = parseInt(localStorage.getItem(LS_THEME) || '0', 10) || 0;\n    applyTheme(cur + 1, false);\n  }\n  function openHistoryPanel(){ $('historyModalOverlay').style.display = 'flex'; buildHistoryList(); }\n  function closeHistoryPanel(){ $('historyModalOverlay').style.display = 'none'; activeProfileKey = null; render(); }\n  function toggleMenu(){ $('controlsWrapper').classList.toggle('open'); }\n  function toggleApp(){ app.classList.toggle('open'); localStorage.setItem(LS_OPEN, app.classList.contains('open') ? '1' : '0'); }\n\n  window.closeHistoryPanel = closeHistoryPanel;\n\n  function bindStaticEvents(){\n    $('appHeader').addEventListener('click', toggleApp);\n    $('menuBtn').addEventListener('click', function(e){ e.stopPropagation(); toggleMenu(); });\n    $('themeBtn').addEventListener('click', function(e){ e.stopPropagation(); cycleTheme(); });\n    $('historyBtn').addEventListener('click', function(e){ e.stopPropagation(); openHistoryPanel(); });\n    $('foldBtn').addEventListener('click', function(e){ e.stopPropagation(); toggleApp(); });\n    $('footerFoldBtn').addEventListener('click', function(e){ e.stopPropagation(); toggleApp(); });\n    $('controlsWrapper').addEventListener('click', function(e){ e.stopPropagation(); });\n  }\n\n  function initAppState(){\n    const open = localStorage.getItem(LS_OPEN);\n    if(open === null) app.classList.remove('open');\n    else app.classList.toggle('open', open === '1');\n    const themeIndex = parseInt(localStorage.getItem(LS_THEME) || '0', 10) || 0;\n    applyTheme(themeIndex, true);\n  }\n\n  bindStaticEvents();\n  initAppState();\n  render();\n})();\n<\/script>\n<\/body>\n<\/html>\n";
const HIDE_FIND = "/<UpdateVariable>[\\s\\S]*?<\\/UpdateVariable>|(?:^[^\\S\\r\\n]*[（(【#*]*[^\\S\\r\\n]*(?:性爱模式|日常模式|完整版|日常版)[^\\n<]{0,8}\\r?\\n\\s*)?(<body_record>[\\s\\S]*?<\\/body_record>(?:\\s*(?:[（(【#*]*[^\\S\\r\\n]*(?:性爱模式|日常模式|完整版|日常版)[^\\n<]{0,8}\\s*)?<body_record>[\\s\\S]*?<\\/body_record>)*)|<status_profile\\s[^>]*>[\\s\\S]*?<\\/status_profile>(?:\\s*<status_profile\\s[^>]*>[\\s\\S]*?<\\/status_profile>)*/gm";
// y 一串的神秘小手机（源码沿用管理工具.js 这个文件名）：悬浮球或魔法棒打开——状态、孕期、推演、世界书（按部位开关）、设置（含正文修复）；发给模型前状态栏和孕期档案各只留最近两楼
// TRACKER_HTML、PREG_HTML、HIDE_FIND 由 工具/pack_frontend.py 打包时注入（状态栏 html、孕期原版美化 html、聊天里藏状态栏的正则），源码里没有定义
const ID = 'bwsw';
const CORE_GROUPS = new Set(['公共', '通用', '模板·性爱模式', '模板·日常模式']); // 全书骨架与模板，不给玩家关
const LS_KEY = 'bwsw_book';
const ENTRY_KEY = 'bwsw_entry';
const MOBILE_KEY = 'bwsw_mobile';
const INLINE_KEY = 'bwsw_inline';
const POS_KEY = 'bwsw_pos';
const FAB_KEY = 'bwsw_fab';
const THEME_KEY = 'body_record_theme'; // 和状态栏共用：纸/夜
const NARROW = 640; // 这个宽度以下按设置变底部抽屉或占满屏宽的悬浮手机
const GAP = 8; // 拖动时离屏幕边的最小距离
const FAB = 48;
const DRAG_SLOP = 5; // 移动超过这么多像素才算拖动，否则算点击
const host = window.parent; // 脚本跑在隐藏 iframe 里，界面挂在酒馆主页面
const lsGet = k => { try { return host.localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { host.localStorage.setItem(k, v); } catch { /* 无痕模式等 */ } };
const esc = s => _.escape(String(s ?? ''));

/* ───────── 正文修复：整理规则（原“标签整理 v1.0”） ───────── */

const COMMENT = /<!--[\s\S]*?-->/g;
// 标签名以字母或汉字开头、不跨行，免得把正文里的 <3、a < b 当成标签
const TAG_NAME = '[A-Za-z\\u4e00-\\u9fff][\\w\\u4e00-\\u9fff-]*';
const TAG_ATTRS = '(?:\\s[^<>\\n]*)?';
// 同一行里只装一段文字的标签（<x>值</x>）整块算一个，不拆：酒馆正则常按单行匹配这类值标签
const TAG = new RegExp(
  `<(${TAG_NAME})${TAG_ATTRS}>[^<>\\n]+</\\1>|</?${TAG_NAME}${TAG_ATTRS}/?>`,
  'g',
);
// 代码块和注释原样保留，里面的标签不拆
const PROTECTED = /(```[\s\S]*?```|<!--[\s\S]*?-->)/;
// 常见 HTML 标签不拆：正文里夹着它们是为了排版，拆开会乱
const HTML_TAGS = new Set(
  `a abbr audio b bdi bdo big blockquote body br button caption center cite code col colgroup dd del details dfn div dl dt
  em fieldset figcaption figure font footer form h1 h2 h3 h4 h5 h6 head header hr html i iframe img input ins kbd label
  legend li link main mark meta nav ol optgroup option p pre progress q rp rt ruby s samp script section select small
  source span strike strong style sub summary sup svg table tbody td template textarea tfoot th thead time title tr tt u
  ul var video`.split(/\s+/),
);

// 字面 \n 换成换行；后面已经跟着真换行的只算一个，免得多出空行
function fixLiteralNewlines(text) {
  return text.replace(/\\n(\r?\n)?/g, '\n');
}

// 让每段匹配单独成行：同一行前后还有别的内容就补换行
function putOnOwnLine(text, pattern, shouldMove = () => true) {
  const sticky = new RegExp(pattern.source, 'y');
  const startsWithTarget = (position) => {
    sticky.lastIndex = position;
    const next = sticky.exec(text);
    return next !== null && shouldMove(next[0]);
  };
  return text.replace(pattern, (match, ...args) => {
    const offset = args.at(-2);
    if (!shouldMove(match)) return match;
    const end = offset + match.length;
    const lineBefore = text.slice(text.lastIndexOf('\n', offset - 1) + 1, offset);
    const lineEnd = text.indexOf('\n', end);
    const lineAfter = text.slice(end, lineEnd === -1 ? undefined : lineEnd);
    const before = lineBefore.trim() ? '\n' : '';
    // 后面紧跟另一个要单独成行的目标时由它补换行，免得多出空行
    const nextContent = end + lineAfter.length - lineAfter.trimStart().length;
    const after = lineAfter.trim() && !startsWithTarget(nextContent) ? '\n' : '';
    return before + match + after;
  });
}

// HTML 注释单独成行，不和前后的标签粘在一起
function isolateComments(text) {
  return putOnOwnLine(text, COMMENT);
}

function isCustomTag(tag) {
  const name = tag.match(/^<\/?([^\s/>]+)/)[1].toLowerCase();
  return !HTML_TAGS.has(name);
}

// 自定义标签一个占一行；代码块、注释、常见 HTML 标签不动
function tagsOnOwnLine(text) {
  return text
    .split(PROTECTED)
    .map((part, index) => (index % 2 ? part : putOnOwnLine(part, TAG, isCustomTag)))
    .join('');
}

// 找出没配对的自定义标签和没闭合的注释，返回缺的那一半；只报不改
function findMissingTags(text) {
  const missing = [];
  const unclosed = [];
  for (const [index, segment] of text.split(PROTECTED).entries()) {
    if (index % 2) continue;
    let part = segment;
    // 没闭合的注释后面都算注释内容，不再往下找标签
    const commentStart = part.indexOf('<!--');
    if (commentStart !== -1) {
      missing.push('-->');
      part = part.slice(0, commentStart);
    }
    for (const [tag] of part.matchAll(TAG)) {
      // 单行值标签和自闭合标签本身就是完整的
      if (!isCustomTag(tag) || tag.indexOf('<', 1) !== -1 || tag.endsWith('/>')) continue;
      const [, slash, rawName] = tag.match(/^<(\/?)([^\s/>]+)/);
      const name = rawName.toLowerCase();
      if (!slash) {
        unclosed.push(name);
        continue;
      }
      const openAt = unclosed.lastIndexOf(name);
      if (openAt === -1) {
        missing.push(`<${name}>`);
        continue;
      }
      // 闭合外层时，夹在中间还没闭合的都缺闭标签
      missing.push(...unclosed.splice(openAt).slice(1).reverse().map((inner) => `</${inner}>`));
    }
  }
  missing.push(...unclosed.reverse().map((name) => `</${name}>`));
  return missing;
}

// 模型漏写 <body_record> 时补上：从【她】那行起、连着的【栏目】行算一块，下一个【她】另起一块；
// 已带标签的块、代码块、注释里的不动
const TAGGED_OR_PROTECTED = /(<body_record>[\s\S]*?<\/body_record>|```[\s\S]*?```|<!--[\s\S]*?-->)/;
const BARE_RECORD = /(^|\n)(【她】[^\n]*(?:\n(?!【她】)【[^\n]*)*)/g;
function wrapBareRecords(text) {
  return text
    .split(TAGGED_OR_PROTECTED)
    .map((part, index) => (index % 2 ? part : part.replace(BARE_RECORD, (match, lead, block) => `${lead}<body_record>\n${block}\n</body_record>`)))
    .join('');
}

// 功能清单：加新功能就在这里加一项，面板和处理流程自动跟上；
// run 改正文，按顺序执行；check 在改完后扫一遍，返回要提示的问题
const FEATURES = [
  { key: 'fixLiteralNewlines', label: '\\n 转换行', run: fixLiteralNewlines },
  { key: 'isolateComments', label: 'HTML 注释单独成行', run: isolateComments },
  { key: 'tagsOnOwnLine', label: '标签各占一行', run: tagsOnOwnLine },
  { key: 'wrapBareRecords', label: '补状态栏标签', run: wrapBareRecords },
  { key: 'warnMissingTags', label: '缺标签提示', check: findMissingTags },
];

// 读开关设置，存在脚本变量里；没设过的功能默认开
function loadSettings() {
  const saved = getVariables({ type: 'script' });
  return Object.fromEntries(FEATURES.map(({ key }) => [key, saved[key] !== false]));
}

function saveSetting(key, enabled) {
  insertOrAssignVariables({ [key]: enabled }, { type: 'script' });
}

// 按开关依次整理正文，有改动才写回；最后扫一遍，有问题弹提示
async function tidyMessage(message_id) {
  const [chatMessage] = getChatMessages(message_id);
  if (!chatMessage) return;
  const settings = loadSettings();
  const enabled = FEATURES.filter(({ key }) => settings[key]);
  const fixed = enabled.filter(({ run }) => run).reduce((text, { run }) => run(text), chatMessage.message);
  if (fixed !== chatMessage.message) await setChatMessages([{ message_id, message: fixed }]);
  const problems = enabled.filter(({ check }) => check).flatMap(({ check }) => check(fixed));
  if (problems.length) toastr.warning(`缺 ${problems.join('、')}`, `第 ${message_id} 楼标签不完整`);
}

/* ───────── 状态栏和推演：读聊天记录 ───────── */

// 酒馆的聊天数组（活的引用，修改此楼要写回它），读不到就当空
function chatLog() {
  try { return host.SillyTavern.getContext().chat ?? []; } catch { return []; }
}

// 推演的旧名是“站位”，旧楼层里还会出现；cot 是孕期世界书的推演
const DRAFT = /<!--\s*(推演|站位|核算|cot)[：:]?\s*([\s\S]*?)-->/gi;
const DRAFT_NAME = { 站位: '推演', cot: '孕期推演' };

// 最近一条带推演或核算的 AI 回复：楼层和其中每一段草稿
function latestDrafts() {
  const log = chatLog();
  for (let i = log.length - 1; i >= 0; i--) {
    if (log[i]?.is_user) continue;
    const drafts = [...String(log[i]?.mes ?? '').matchAll(DRAFT)]
      .map(([, kind, text]) => ({ kind: DRAFT_NAME[kind.toLowerCase()] ?? kind, text: text.trim() }));
    if (drafts.length) return { floor: i, drafts };
  }
  return null;
}

// 孕期档案：别的世界书写的 <status_profile name="名字">，一行一个“键：值”
const PROFILE = /<status_profile\s+name="([^"]+)">([\s\S]*?)<\/status_profile>/g;

// 一楼里从第一份档案到最后一份，修改此楼时整段换掉
const PROFILE_BLOCK = /<status_profile\s[^>]*>[\s\S]*<\/status_profile>/;

function parseProfiles(text) {
  return [...String(text ?? '').matchAll(PROFILE)].map(([, name, body]) => {
    const map = {};
    for (const line of body.split(/\r?\n/)) {
      const m = /^\s*([^：:]+?)\s*[：:]\s*(.*)$/.exec(line);
      if (m) map[m[1]] = m[2].trim();
    }
    return { name: name.trim(), map };
  });
}

// 从 MVU stat_data 提取角色.生理 -> 孕期卡数据结构（兼容新版 9 项与旧版 3 项）
const _pv = v => (Array.isArray(v) ? String(v[0] ?? '') : String(v ?? '')).trim();
function mvuProfilesFromSd(sd) {
  if (!sd || typeof sd !== 'object') return [];
  const roles = sd.角色 && typeof sd.角色 === 'object' ? (Array.isArray(sd.角色) ? sd.角色[0] : sd.角色) : null;
  if (!roles || typeof roles !== 'object') return [];
  const out = [];
  for (const [key, raw] of Object.entries(roles)) {
    if (key.startsWith('$') || !raw || typeof raw !== 'object') continue;
    const r = Array.isArray(raw) ? raw[0] : raw;
    if (!r || typeof r !== 'object' || !r.生理 || typeof r.生理 !== 'object') continue;
    const so = Array.isArray(r.生理) ? r.生理[0] : r.生理;
    if (!so || typeof so !== 'object') continue;
    const who = (_pv(r.她).split(/[｜|]/)[0] || '').trim() || key;
    const map = {};
    for (const k of ['状态标题', '进度描述', '次要描述', '计算说明', '数据项一', '数据项二', '状态条一', '状态条二', '状态条三']) {
      if (_pv(so[k])) map[k] = _pv(so[k]);
    }
    if (!map['进度描述'] && _pv(so.周期)) map['进度描述'] = _pv(so.周期);
    const pregHit = /孕期|已受孕/.test((_pv(so.周期)) + (_pv(so.受孕率)));
    if (!map['数据项一'] && _pv(so.周期)) {
      const cycParts = _pv(so.周期).split(/[｜|]/).map(s => s.trim());
      map['数据项一'] = pregHit ? `当前孕期｜${cycParts[1] || cycParts[0]}` : `当前阶段｜${cycParts[0] || '-'}`;
    }
    if (!map['数据项二'] && _pv(so.受孕率)) map['数据项二'] = pregHit ? `状态｜${_pv(so.受孕率)}` : `累计受孕率｜${_pv(so.受孕率)}`;
    if (!map['状态条一'] && _pv(so.近况)) {
      const nk = _pv(so.近况).split(/[｜|]/).map(s => s.trim());
      if (nk.length >= 3 && nk.slice(2).some(Boolean)) {
        if (nk[0] || nk[1]) map['次要描述'] = [nk[0] ? `时间: ${nk[0]}` : '', nk[1] ? `防护/状态: ${nk[1]}` : ''].filter(Boolean).join(' / ');
        map['状态条一'] = `${pregHit ? '🌟' : '🌙'}｜生理近况｜${nk.slice(2).filter(Boolean).join('｜')}`;
      } else {
        const joined = nk.filter(Boolean).join('｜');
        if (joined) map['状态条一'] = `${pregHit ? '🌟' : '🌙'}｜生理近况｜${joined}`;
      }
    }
    if (!map['状态标题']) map['状态标题'] = pregHit ? '🌟 孕期健康监测' : '🌙 生理周期监测';
    if (Object.keys(map).length > 1) out.push({ name: who, map });
  }
  return out;
}

// 所有带孕期档案的 AI 回复（优先读取 MVU stat_data.角色.*.生理，兜底旧版 <status_profile>），楼层从旧到新
function profileFloors() {
  return chatLog().flatMap((m, floor) => {
    if (!m || m.is_user) return [];
    const mvu = mvuProfilesFromSd(getStatAt(floor));
    if (mvu.length) return [{ floor, profiles: mvu, isMvu: true }];
    const profiles = parseProfiles(m.mes);
    return profiles.length ? [{ floor, profiles, isMvu: false }] : [];
  });
}

/* ───────── 小手机 ───────── */

const EASE = 'cubic-bezier(.2,.8,.2,1)';
const CSS = `
/* 纸本账册配色，和状态栏同一套：纸/夜 */
.${ID}-modal,.${ID}-fab{--bg:#f7f4ec;--solid:#fbf9f3;--fg:#2b2a27;--muted:#8a8373;--bd:#ddd5c4;--ac:#a8322d;--bezel:#2b2a27;color-scheme:light}
.${ID}-modal[data-theme="night"],.${ID}-fab[data-theme="night"]{--bg:#1b1a17;--solid:#23211d;--fg:#e9e3d4;--muted:#9a917e;--bd:#3a362e;--ac:#d0574f;--bezel:#0d0c0a;color-scheme:dark}
/* 不用 inset/bottom 撑高：酒馆手机模式的 html 带 transform 且高 0，fixed 会以它为基准被压成 0 高 */
.${ID}-modal{position:fixed;left:0;top:0;width:100vw;height:100dvh;z-index:10050;pointer-events:none}
.${ID}-modal *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
.${ID}-phone *{scrollbar-width:none}
.${ID}-phone ::-webkit-scrollbar{display:none}
.${ID}-phone{position:fixed;pointer-events:auto;display:flex;flex-direction:column;overflow:hidden;
  height:min(85dvh,920px);aspect-ratio:9/18.5;max-width:calc(100vw - ${GAP * 2}px);
  background:var(--bg);color:var(--fg);border:6px solid var(--bezel);border-radius:30px;outline:none;
  font-family:"Songti SC","Noto Serif SC","PingFang SC",serif;font-size:14px;
  box-shadow:0 18px 50px rgba(0,0,0,.35);animation:${ID}-pop .24s ${EASE}}
.${ID}-modal.out .${ID}-phone{opacity:0;transform:scale(.97);transition:opacity .16s ease-in,transform .16s ease-in}
@keyframes ${ID}-fade{from{opacity:0}}
@keyframes ${ID}-pop{from{opacity:0;transform:translateY(8px) scale(.97)}}
@keyframes ${ID}-in{from{opacity:0;transform:translateY(4px)}}
@keyframes ${ID}-up{from{transform:translateY(100%)}}
/* 手机屏：设置里选“悬浮”是几乎占满屏宽、上下居中的手机，不拖（地址栏伸缩、弹键盘时拖过的位置会被挤得乱跳）；
   选“抽屉”是从底部拉出的抽屉，顶上留出一截，点外面收起 */
@media (max-width:${NARROW}px){
  .${ID}-phone{left:${GAP}px!important;top:calc((100dvh - min(84dvh,780px)) / 2)!important;width:calc(100vw - ${GAP * 2}px);
    height:min(84dvh,780px);max-width:none;aspect-ratio:auto;border-width:5px;border-radius:26px}
  .${ID}-head{cursor:default;touch-action:auto}
  .${ID}-modal[data-mobile="drawer"]{pointer-events:auto;background:rgba(0,0,0,.4);animation:${ID}-fade .18s ease-out}
  .${ID}-modal[data-mobile="drawer"].out{opacity:0;transition:opacity .2s ease-in}
  .${ID}-modal[data-mobile="drawer"] .${ID}-phone{left:0!important;top:max(14dvh,80px)!important;width:100vw;height:calc(100dvh - max(14dvh,80px));
    border:0;border-radius:18px 18px 0 0;animation:${ID}-up .32s ${EASE}}
  .${ID}-modal[data-mobile="drawer"].out .${ID}-phone{opacity:1;transform:translateY(100%);transition:transform .2s ease-in}
}

.${ID}-head{display:flex;align-items:center;gap:6px;min-height:48px;padding:6px 8px 6px 18px;border-bottom:1px solid var(--bd);
  cursor:grab;touch-action:none;user-select:none}
.${ID}-head:active{cursor:grabbing}
.${ID}-title{flex:1;min-width:0;font-weight:700;font-size:15px;letter-spacing:.2em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${ID}-x{all:unset;cursor:pointer;width:36px;height:36px;display:grid;place-items:center;border-radius:8px;opacity:.55;transition:opacity .15s}
@media (hover:hover){.${ID}-x:hover{opacity:1}}
.${ID}-x:focus-visible{opacity:1}
.${ID}-x:focus-visible{outline:2px solid var(--ac)}

.${ID}-page{flex:1;display:flex;flex-direction:column;min-height:0;animation:${ID}-in .2s ease-out}
.${ID}-page[hidden]{display:none}
/* 状态页是 iframe，整个一起淡入下移会闪，进场动画改在 iframe 里面做（enter()） */
.${ID}-page[data-page="status"]{animation:none}
.${ID}-frame{flex:1;width:100%;border:0;display:block;background:var(--bg)}
.${ID}-inline{display:block;width:100%;height:0;border:0;margin-top:10px;border-radius:12px}
.${ID}-pinline{display:block;width:100%;height:0;border:0}
.${ID}-dock{display:grid;grid-template-columns:repeat(var(--n),1fr);padding:4px 6px calc(6px + env(safe-area-inset-bottom));
  border-top:1px solid var(--bd);background:var(--solid)}
.${ID}-dock button{all:unset;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 0 5px;border-radius:10px;
  font-size:11px;color:var(--muted);cursor:pointer;transition:color .15s}
.${ID}-dock i{font-size:17px}
.${ID}-dock button[aria-current="page"]{color:var(--ac);font-weight:600}
.${ID}-dock button:focus-visible{outline:2px solid var(--ac)}

/* 选书：自己画的下拉，菜单在框下方展开，不盖住框 */
.${ID}-book{position:relative;padding:10px 12px 6px}
.${ID}-pick{all:unset;box-sizing:border-box;position:relative;display:flex;align-items:center;width:100%;min-height:40px;
  padding:0 44px 0 14px;border-radius:9px;border:1px solid var(--bd);background:var(--solid);
  cursor:pointer;transition:border-color .15s}
.${ID}-pick span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.${ID}-pick::after{content:"";position:absolute;right:18px;top:50%;width:7px;height:7px;opacity:.6;
  border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;
  transform:translateY(-70%) rotate(45deg);transition:transform .2s ${EASE}}
.${ID}-book.open .${ID}-pick::after{transform:translateY(-30%) rotate(225deg)}
.${ID}-pick:focus-visible,.${ID}-book.open .${ID}-pick{border-color:var(--ac);outline:none}
.${ID}-pick:disabled{cursor:default;opacity:.6}
.${ID}-opts{position:absolute;left:12px;right:12px;top:calc(100% - 2px);z-index:2;max-height:50vh;overflow-y:auto;padding:4px;
  border-radius:10px;border:1px solid var(--bd);background:var(--solid);
  box-shadow:0 8px 24px rgba(0,0,0,.25);animation:${ID}-in .16s ease-out}
.${ID}-opts[hidden]{display:none}
.${ID}-opts button{all:unset;box-sizing:border-box;display:flex;align-items:center;width:100%;min-height:38px;padding:0 12px;
  border-radius:7px;cursor:pointer;overflow-wrap:anywhere}
.${ID}-opts button:hover,.${ID}-opts button:focus-visible{background:color-mix(in srgb,var(--fg) 9%,transparent)}
.${ID}-opts button[aria-selected="true"]{color:var(--ac);font-weight:600}
.${ID}-list{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:4px 6px 12px}
.${ID}-group{padding-bottom:10px}
.${ID}-group+.${ID}-group{border-top:1px solid var(--bd);padding-top:4px}
.${ID}-group>.${ID}-row .${ID}-name{font-weight:600}
.${ID}-ents{list-style:none;margin:0;padding:0 12px;display:grid;grid-template-columns:1fr;gap:2px;font-size:.92em}
.${ID}-ents li{display:flex;align-items:center;gap:8px;min-height:34px;padding:2px 6px;border-radius:8px;transition:opacity .2s,background .15s}
@media (hover:hover){.${ID}-ents li:hover{background:color-mix(in srgb,currentColor 5%,transparent)}}
.${ID}-ents li::before{content:"";flex:none;width:6px;height:6px;border-radius:50%;
  background:var(--ac);transition:background .2s,box-shadow .2s}
.${ID}-ents li.off{opacity:.5}
.${ID}-ents li.off::before{background:transparent;box-shadow:inset 0 0 0 1.5px currentColor}
.${ID}-ents li .${ID}-ename{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${ID}-sw.sm{width:34px;height:20px}
.${ID}-sw.sm span::after{width:14px;height:14px}
.${ID}-sw.sm input:checked+span::after{transform:translateX(14px)}
.${ID}-sw.sm input:active+span::after{width:17px}
.${ID}-sw.sm input:checked:active+span::after{transform:translateX(11px)}
.${ID}-legacy{margin:12px 12px 0;border:1px solid var(--bd);border-radius:10px;padding:6px 10px}
.${ID}-legacy summary{cursor:pointer;font-size:12.5px;color:var(--muted);user-select:none;padding:4px 2px}
.${ID}-legacy .${ID}-fixes{margin-left:0;border-left:0;margin-top:4px}
.${ID}-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.${ID}-row{display:flex;align-items:center;gap:10px;min-height:52px;padding:0 12px;border-radius:10px;cursor:pointer;transition:background .15s}
@media (hover:hover){.${ID}-row:hover{background:color-mix(in srgb,currentColor 6%,transparent)}}
.${ID}-row,.${ID}-fold{user-select:none}
.${ID}-name{flex:1;transition:opacity .2s}
.${ID}-row.off .${ID}-name{opacity:.45}
.${ID}-part{font-size:.8em;opacity:.5;animation:${ID}-fade .2s}
.${ID}-fold{all:unset;flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:7px;cursor:pointer}
.${ID}-fold::before{content:"";width:7px;height:7px;opacity:.6;border:solid currentColor;border-width:0 1.5px 1.5px 0;
  transform:translateY(-25%) rotate(45deg);transition:transform .2s}
.${ID}-fold[aria-expanded="true"]::before{transform:translateY(25%) rotate(225deg)}
.${ID}-fold:focus-visible{outline:2px solid var(--ac)}
.${ID}-ents[hidden]{display:none}
.${ID}-group:has(>.${ID}-ents[hidden]){padding-bottom:0}
.${ID}-sw{position:relative;flex:none;width:40px;height:24px}
.${ID}-sw input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer;z-index:1}
.${ID}-sw span{position:absolute;inset:0;border-radius:999px;background:color-mix(in srgb,currentColor 22%,transparent);transition:background .2s}
.${ID}-sw span::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;
  box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .25s ${EASE}}
.${ID}-sw input:checked+span{background:var(--ac)}
.${ID}-sw input:checked+span::after{transform:translateX(16px)}
.${ID}-sw input:active+span::after{width:22px}
.${ID}-sw input:checked:active+span::after{transform:translateX(12px)}
.${ID}-sw input:focus-visible+span{outline:2px solid var(--ac);outline-offset:2px}
.${ID}-sw input:disabled{cursor:wait}
.${ID}-sw input:disabled+span{opacity:.6}
.${ID}-empty{padding:24px 12px;text-align:center;color:var(--muted)}

/* 推演 */
.${ID}-floor{padding:8px 12px 0;font-size:12px;color:var(--muted)}
.${ID}-kind{margin:14px 12px 6px;font-size:12px;letter-spacing:.3em;color:var(--muted)}
.${ID}-fixhead{margin:18px 12px 4px;font-size:15px;font-weight:700;letter-spacing:.2em;color:var(--fg)}
.${ID}-fixes{margin-left:14px;border-left:2px solid var(--bd)}
.${ID}-draft{margin:0 12px;padding:10px 12px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.7;
  background:var(--solid);border:1px solid var(--bd);border-radius:10px}

/* 孕期：--pc 是阶段色，没认出阶段就用主题色 */
.${ID}-pg-bar{display:flex;align-items:center;gap:6px;padding:8px 12px 2px;font-size:12px;color:var(--muted)}
.${ID}-pg-bar span{flex:1}
.${ID}-pg-btn{all:unset;padding:2px 11px;border:1px solid var(--bd);border-radius:999px;font-size:12px;color:var(--muted);cursor:pointer;white-space:nowrap}
.${ID}-pg-btn:hover,.${ID}-pg-btn[aria-pressed="true"]{color:var(--fg);border-color:var(--fg)}
.${ID}-pg-btn:focus-visible{outline:2px solid var(--ac)}
.${ID}-pg-hist{display:flex;flex-direction:column;gap:6px;padding:8px 12px}
.${ID}-pg-hist button{all:unset;display:flex;flex-direction:column;gap:2px;padding:9px 12px;border:1px solid var(--bd);border-radius:10px;cursor:pointer}
.${ID}-pg-hist button span{font-size:12px;color:var(--muted)}
.${ID}-pg-hist button[aria-current="true"]{border-color:var(--ac)}
.${ID}-pg-hist button:focus-visible{outline:2px solid var(--ac)}
.${ID}-pg-ed{display:block;width:calc(100% - 24px);min-height:200px;margin:8px 12px 0;padding:10px;resize:vertical;
  background:var(--solid);color:var(--fg);border:1px solid var(--bd);border-radius:10px;font:12.5px/1.55 ui-monospace,Menlo,Consolas,monospace}
.${ID}-pg-acts{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 12px 0}
.${ID}-pg-hint{font-size:12px;color:var(--muted)}
.${ID}-pf{--pc:var(--ac);margin:10px 12px 0;padding:12px 14px;background:var(--solid);border:1px solid var(--bd);border-left:3px solid var(--pc);border-radius:12px;line-height:1.6}
.${ID}-pf-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.${ID}-pf-name{padding:0 10px;border-radius:999px;font-size:12.5px;font-weight:700;line-height:22px;color:var(--pc);background:color-mix(in srgb,var(--pc) 12%,transparent)}
.${ID}-pf-phase{flex:none;padding:0 10px;border-radius:999px;background:var(--pc);color:#fff;font-size:12px;font-weight:700;line-height:22px}
.${ID}-pf-title{margin-top:8px;font-size:17px;font-weight:700}
.${ID}-pf-sub,.${ID}-pf-grid span,.${ID}-pf-row small,.${ID}-pf-calc summary{color:var(--muted);font-size:12px}
.${ID}-pf-note{margin-top:10px;padding:8px 10px;border:1px solid color-mix(in srgb,var(--pc) 28%,transparent);border-radius:8px;
  background:color-mix(in srgb,var(--pc) 7%,transparent);font-size:13px}
.${ID}-pf-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
.${ID}-pf-grid div,.${ID}-pf-row div{display:flex;flex-direction:column;min-width:0;overflow-wrap:anywhere}
.${ID}-pf-grid b{font-size:18px}
.${ID}-pf-grid div+div b{color:var(--pc)}
.${ID}-pf-bar{height:6px;margin-top:10px;border-radius:999px;background:color-mix(in srgb,currentColor 10%,transparent);overflow:hidden}
.${ID}-pf-bar i{display:block;height:100%;border-radius:inherit;background:var(--pc)}
.${ID}-pf-calc{margin-top:10px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px}
.${ID}-pf-calc summary{cursor:pointer;white-space:normal}
.${ID}-pf-row{display:flex;gap:10px;margin-top:8px;padding:8px 10px;border-left:3px solid var(--pc);border-radius:8px;
  background:color-mix(in srgb,currentColor 4%,transparent)}
.${ID}-pf-row>span{flex:none;width:1.6em;text-align:center}
.${ID}-pf-row div{font-weight:600}
.${ID}-pf-row small{font-weight:400}

/* 设置：双段选择器 */
.${ID}-set{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:52px;padding:0 12px}
.${ID}-seg{position:relative;display:inline-grid;grid-auto-flow:column;grid-auto-columns:1fr;padding:3px;border-radius:9px;
  background:color-mix(in srgb,currentColor 8%,transparent)}
/* 滑块：--n 段数，--i 选中第几段 */
.${ID}-seg-pill{position:absolute;top:3px;bottom:3px;left:3px;width:calc((100% - 6px) / var(--n));border-radius:7px;
  background:var(--solid);box-shadow:0 1px 3px rgba(0,0,0,.15);transform:translateX(calc(var(--i) * 100%));
  transition:transform .28s ${EASE}}
.${ID}-seg button{all:unset;position:relative;min-width:4.5em;min-height:30px;line-height:30px;text-align:center;border-radius:7px;cursor:pointer;
  opacity:.6;transition:opacity .15s}
.${ID}-seg button[aria-checked="true"]{opacity:1;font-weight:600}
.${ID}-seg button:focus-visible{outline:2px solid var(--ac)}

/* 悬浮球 */
.${ID}-fab{all:unset;box-sizing:border-box;position:fixed;z-index:10040;width:${FAB}px;height:${FAB}px;display:grid;place-items:center;
  border-radius:15px;background:var(--fg);color:var(--bg);font-size:20px;cursor:grab;touch-action:none;
  box-shadow:0 6px 18px rgba(0,0,0,.28);transition:transform .16s}
.${ID}-fab:active{cursor:grabbing;transform:scale(.94)}
.${ID}-fab:focus-visible{outline:3px solid var(--ac);outline-offset:3px}
@media (prefers-reduced-motion:reduce){.${ID}-modal,.${ID}-modal *,.${ID}-fab{animation:none!important;transition:none!important}}
`;

const PAGES = [
  { key: 'status', label: '状态', title: '身体状态追踪器', icon: 'fa-heart-pulse' },
  { key: 'preg', label: '孕期', title: '孕期', icon: 'fa-baby' },
  { key: 'draft', label: '推演', title: '推演和核算', icon: 'fa-feather-pointed' },
  { key: 'wb', label: '世界书', title: '世界书', icon: 'fa-book' },
  { key: 'set', label: '设置', title: '设置', icon: 'fa-gear' },
];

// 设置页的双段选择器：存在 localStorage，选了马上生效
const CHOICES = [
  { key: ENTRY_KEY, label: '入口', options: [['fab', '悬浮球'], ['menu', '魔法棒']], apply: () => mountEntry() },
  { key: MOBILE_KEY, label: '手机屏', options: [['drawer', '抽屉'], ['float', '悬浮']], fallback: 'float',
    apply: () => $(`#${ID}-modal`).attr('data-mobile', mobile()) },
];
const theme = () => (lsGet(THEME_KEY) === 'night' ? 'night' : 'paper');
const choice = ({ key, options, fallback }) => (options.some(([v]) => v === lsGet(key)) ? lsGet(key) : fallback ?? options[0][0]);
const mobile = () => choice(CHOICES[1]);

let book = null;
let entries = [];
let busy = false;
let page = PAGES[0].key;
const openGroups = new Set(); // 世界书页展开的部位，默认都收起

// 一行：名字 + 开关；dim 让名字变淡，extra 夹在名字和开关之间
const row = (name, attrs, checked, dim = !checked, extra = '') =>
  `<label class="${ID}-row ${dim ? 'off' : ''}"><span class="${ID}-name">${esc(name)}</span>${extra}
    <span class="${ID}-sw"><input type="checkbox" role="switch" aria-label="${esc(name)}" ${attrs} ${checked ? 'checked' : ''}><span></span></span></label>`;

// 按“部位/”前缀把条目分组，去掉公共组，顺序跟条目顺序走
function parts() {
  const map = new Map();
  for (const e of entries) {
    const g = /^([^/]+)\//.exec(e.name || '')?.[1];
    if (!g || CORE_GROUPS.has(g)) continue;
    if (!map.has(g)) map.set(g, []);
    map.get(g).push(e);
  }
  return [...map];
}

function renderParts() {
  const $list = $(`#${ID}-modal .${ID}-parts`);
  if (!book) return $list.html(`<div class="${ID}-empty">还没有世界书</div>`);
  const ps = parts();
  if (!ps.length) return $list.html(`<div class="${ID}-empty">这本书没有部位条目</div>`);
  $list.html(ps.map(([g, es]) => {
    const on = es.filter(e => e.enabled).length;
    const all = on === es.length;
    const part = on && !all ? `<span class="${ID}-part">部分</span>` : '';
    // 条目名去掉“部位/”前缀和末尾（说明），只留标题
    const ents = es.map(e => {
      const title = e.name.slice(g.length + 1).replace(/（[^（]*）$/, '');
      return `<li class="${e.enabled ? '' : 'off'}"><span class="${ID}-ename">${esc(title)}</span>
        <label class="${ID}-sw sm"><input type="checkbox" role="switch" aria-label="${esc(title)}" data-uid="${e.uid}" ${busy ? 'disabled' : ''} ${e.enabled ? 'checked' : ''}><span></span></label></li>`;
    }).join('');
    const open = openGroups.has(g);
    const fold = `<button type="button" class="${ID}-fold" data-fold="${esc(g)}" aria-expanded="${open}" aria-label="${esc(g)}条目"></button>`;
    return `<section class="${ID}-group">${row(g, `data-g="${esc(g)}" ${busy ? 'disabled' : ''}`, all, !on, part + fold)}
      <ul class="${ID}-ents"${open ? '' : ' hidden'}>${ents}</ul></section>`;
  }).join(''));
}

function renderFixes() {
  const settings = loadSettings();
  $(`#${ID}-modal .${ID}-fixes`).html(FEATURES.map(({ key, label }) => row(label, `data-f="${key}"`, settings[key])).join(''));
}

function renderDrafts() {
  const $list = $(`#${ID}-modal .${ID}-drafts`);
  const found = latestDrafts();
  if (!found) return $list.html(`<div class="${ID}-empty">还没有推演和核算</div>`);
  $list.html(`<div class="${ID}-floor">第 ${found.floor} 楼</div>${found.drafts.map(({ kind, text }) =>
    `<div class="${ID}-kind">${kind}</div><div class="${ID}-draft">${esc(text)}</div>`).join('')}`);
}

// 数据项是“名｜值”，状态条是“图标｜名｜值”
const cells = v => String(v ?? '').split(/[|｜]/).map(x => x.trim());
const percentOf = (...texts) => {
  for (const t of texts) {
    const m = /(\d+(?:\.\d+)?)\s*%/.exec(t ?? '');
    if (m) return Math.min(100, +m[1]);
  }
  return null;
};

// 阶段配色照孕期世界书原版的分法：孕期、排卵期、黄体期、卵泡期、经期
const PHASE_COLORS = [[/孕/, '#c98a1b'], [/排卵/, '#d9467a'], [/黄体/, '#2f9a73'], [/卵泡/, '#6c5ce7'], [/经期/, '#b8322d']];
const phaseOf = p => cells(p.map['进度描述'])[0] || '';

function profileCard({ name, map }) {
  const [phase, ...sub] = cells(map['进度描述']).filter(Boolean);
  const color = PHASE_COLORS.find(([re]) => re.test(phase ?? ''))?.[1];
  const metrics = ['数据项一', '数据项二'].map(k => cells(map[k])).filter(([k, v]) => k || v);
  const rows = ['状态条一', '状态条二', '状态条三'].map(k => cells(map[k])).filter(c => c.some(Boolean));
  const pct = percentOf(metrics[1]?.[1], metrics[0]?.[1], map['计算说明']);
  return `<section class="${ID}-pf"${color ? ` style="--pc:${color}"` : ''}>
    <div class="${ID}-pf-top"><span class="${ID}-pf-name">${esc(name)}</span>${phase ? `<span class="${ID}-pf-phase">${esc(phase)}</span>` : ''}</div>
    ${map['状态标题'] ? `<div class="${ID}-pf-title">${esc(map['状态标题'])}</div>` : ''}
    ${sub.length ? `<div class="${ID}-pf-sub">${esc(sub.join(' · '))}</div>` : ''}
    ${map['次要描述'] ? `<div class="${ID}-pf-note">${map['次要描述'].split(/\s+\/\s+/).map(esc).join('<br>')}</div>` : ''}
    ${metrics.length ? `<div class="${ID}-pf-grid">${metrics.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v || '-')}</b></div>`).join('')}</div>` : ''}
    ${pct != null ? `<div class="${ID}-pf-bar" role="img" aria-label="${pct}%"><i style="width:${pct}%"></i></div>` : ''}
    ${map['计算说明'] ? `<details class="${ID}-pf-calc"><summary>计算推演</summary>${esc(map['计算说明'])}</details>` : ''}
    ${rows.map(([icon, k, v]) => `<div class="${ID}-pf-row"><span>${esc(icon)}</span><div><small>${esc(k)}</small>${esc(v || '-')}</div></div>`).join('')}
  </section>`;
}

// 孕期页：floor 为空就看最新一楼；view 是 now（看卡）、hist（过往楼层）、edit（修改此楼）
const preg = { floor: null, view: 'now', shown: null, edit: null };
const $preg = () => $(`#${ID}-modal .${ID}-preg`);

function renderPreg() {
  if (preg.view === 'edit') return; // 编辑中聊天有变也不重画，免得冲掉没存的字
  const floors = profileFloors();
  if (!floors.length) return $preg().html(`<div class="${ID}-empty">还没有孕期记录</div>`);
  const cur = floors.find(f => f.floor === preg.floor) ?? floors.at(-1);
  preg.shown = cur.floor;
  const hist = preg.view === 'hist';
  const bar = `<div class="${ID}-pg-bar"><span>第 ${cur.floor} 楼</span>
    <button class="${ID}-pg-btn" data-pg="edit">修改此楼</button>
    <button class="${ID}-pg-btn" data-pg="hist" aria-pressed="${hist}">过往</button></div>`;
  $preg().html(bar + (hist
    ? `<div class="${ID}-pg-hist">${floors.slice().reverse().map(f =>
      `<button data-pg-floor="${f.floor}"${f.floor === cur.floor ? ' aria-current="true"' : ''}><b>第 ${f.floor} 楼</b>
        <span>${esc(f.profiles.map(p => [p.name, phaseOf(p)].filter(Boolean).join(' ')).join('、'))}</span></button>`).join('')}</div>`
    : cur.profiles.map(profileCard).join('')));
}

function openPregEdit() {
  const floor = preg.shown;
  const sd = getStatAt(floor);
  const hasMvu = sd && mvuProfilesFromSd(sd).length > 0;
  const block = hasMvu ? JSON.stringify(sd, null, 2) : PROFILE_BLOCK.exec(String(chatLog()[floor]?.mes ?? ''))?.[0];
  if (!block) return;
  preg.view = 'edit';
  preg.edit = { floor, block, isMvu: hasMvu };
  $preg().html(`<div class="${ID}-pg-bar"><span>修改第 ${floor} 楼${hasMvu ? ' · MVU 变量' : ''}</span></div>
    <textarea class="${ID}-pg-ed" spellcheck="false" aria-label="这一楼的孕期档案原文">${esc(block)}</textarea>
    <div class="${ID}-pg-acts"><button class="${ID}-pg-btn" data-pg="save">存回原楼层</button>
      <button class="${ID}-pg-btn" data-pg="revert">撤回</button><button class="${ID}-pg-btn" data-pg="close">关闭</button>
      <span class="${ID}-pg-hint" role="status"></span></div>
    <div class="${ID}-pg-preview"></div>`);
  previewPreg();
}

// 边改边看：按框里的字重画下面的卡
function previewPreg() {
  const raw = $preg().find(`.${ID}-pg-ed`).val();
  let list = [];
  if (preg.edit?.isMvu) {
    try { list = mvuProfilesFromSd(JSON.parse(raw)); } catch { list = []; }
  } else {
    list = parseProfiles(raw);
  }
  $preg().find(`.${ID}-pg-preview`).html(list.map(profileCard).join(''));
}

async function savePreg() {
  const { floor, block, isMvu } = preg.edit;
  const hint = t => $preg().find(`.${ID}-pg-hint`).text(t);
  const next = $preg().find(`.${ID}-pg-ed`).val().trim();
  if (isMvu) {
    let parsed;
    try { parsed = JSON.parse(next); } catch (e) { return hint(`JSON 格式错误：${e.message}`); }
    try { await saveStatAt(floor, parsed); } catch (e) { return hint(`保存失败：${e.message}`); }
    preg.edit.block = JSON.stringify(parsed, null, 2);
    hint(`已存回第 ${floor} 楼变量`);
    return;
  }
  const full = String(chatLog()[floor]?.mes ?? '');
  if (!full.includes(block)) return hint('这一楼已经变了，关掉重开再改');
  try {
    // 用函数替换：新内容里的 $ 不能被当成替换模式
    await setChatMessages([{ message_id: floor, message: full.replace(block, () => next) }]);
  } catch (e) {
    return hint(`保存失败：${e.message}`);
  }
  preg.edit.block = next;
  hint(`已存回第 ${floor} 楼`);
}

function closePregEdit() {
  preg.view = 'now';
  preg.edit = null;
  renderPreg();
}

function renderChoices() {
  $(`#${ID}-modal .${ID}-sets`).html(CHOICES.map(c => `<div class="${ID}-set"><span>${c.label}</span>
    <div class="${ID}-seg" role="radiogroup" aria-label="${c.label}"
      style="--n:${c.options.length};--i:${c.options.findIndex(([v]) => v === choice(c))}"><span class="${ID}-seg-pill"></span>${c.options.map(([v, label]) =>
      `<button role="radio" data-k="${c.key}" data-v="${v}" aria-checked="${choice(c) === v}">${label}</button>`).join('')}</div></div>`).join(''));
}

async function load(name) {
  book = name;
  entries = [];
  const $book = $(`#${ID}-modal .${ID}-book`);
  $book.find(`.${ID}-pick span`).text(name ?? '还没有世界书');
  $book.find('[role="option"]').each((_i, el) => el.setAttribute('aria-selected', el.dataset.book === name));
  if (name) {
    lsSet(LS_KEY, name);
    try { entries = await getWorldbook(name); } catch (err) { toastr.error(`读不到世界书「${name}」`); }
  }
  renderParts();
}

async function setEnabled(uids, value) {
  busy = true;
  renderParts();
  try {
    entries = await updateWorldbookWith(book, wb => wb.map(e => (uids.has(e.uid) ? { ...e, enabled: value } : e)));
  } catch (err) {
    console.error(err);
    toastr.error('保存失败，世界书没有改动');
    try { entries = await getWorldbook(book); } catch { /* 留着旧的显示 */ }
  }
  busy = false;
  renderParts();
}

function pickDefault(names) {
  const saved = lsGet(LS_KEY);
  if (saved && names.includes(saved)) return saved;
  let primary = null;
  try { primary = getCharWorldbookNames('current').primary; } catch { /* 没开角色 */ }
  return names.find(n => n.includes('NSFW-v1-MVU') || n.includes('全部位')) ?? (primary && names.includes(primary) ? primary : names[0] ?? null);
}

function switchPage(key) {
  page = key;
  const $m = $(`#${ID}-modal`);
  $m.find(`.${ID}-title`).text(PAGES.find(p => p.key === key).title);
  $m.find(`.${ID}-dock button`).each((_i, el) => {
    if (el.dataset.page === key) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
  $m.find(`.${ID}-page`).each((_i, el) => { el.hidden = el.dataset.page !== key; });
  if (key === 'draft') renderDrafts();
  if (key === 'preg') renderPreg();
  if (key === 'status') statusFrame()?.contentWindow?.enter?.();
}

const statusFrame = () => $(`#${ID}-modal .${ID}-frame`)[0];

// 纸/夜：手机、悬浮球、状态栏一起换；标题栏的按钮显示点了会切到哪一套
function applyTheme() {
  const night = theme() === 'night';
  const label = night ? '切到纸' : '切到夜';
  $(`#${ID}-modal, #${ID}-fab`).attr('data-theme', theme());
  $(`#${ID}-modal .${ID}-theme`).attr({ 'aria-label': label, title: label })
    .html(`<i class="fa-solid ${night ? 'fa-sun' : 'fa-moon'}" aria-hidden="true"></i>`);
  statusFrame()?.contentWindow?.setTheme?.(theme());
  for (const frame of host.document.querySelectorAll(`.${ID}-inline`)) frame.contentWindow?.setTheme?.(theme());
}

// 聊天变了（新回复、换页、编辑、删楼、换聊天）就重画状态和推演
function refreshPhone() {
  if (!$(`#${ID}-modal`).length) return;
  statusFrame()?.contentWindow?.refresh?.();
  if (page === 'draft') renderDrafts();
  if (page === 'preg') renderPreg();
}

// 把元素放到 (x, y)，夹在屏幕里；返回实际位置
function place(el, x, y) {
  const maxX = host.innerWidth - el.offsetWidth - GAP;
  const maxY = host.innerHeight - el.offsetHeight - GAP;
  const pos = { x: Math.round(Math.max(GAP, Math.min(x, maxX))), y: Math.round(Math.max(GAP, Math.min(y, maxY))) };
  el.style.left = `${pos.x}px`;
  el.style.top = `${pos.y}px`;
  return pos;
}

const readPos = key => { try { return JSON.parse(lsGet(key)); } catch { return null; } };
const narrow = () => host.matchMedia(`(max-width:${NARROW}px)`).matches;

// 按住 handle 拖动 target，松手存位置；没拖动就算点了一下
// 拖动中只改 transform（只合成、不重排），松手再落到 left/top。不用 translate 属性：
// 老一些的手机内核（Chromium 104 以前、不少国产浏览器）不认它，拖的时候球不动、松手才跳过去
function draggable(handle, target, key, onTap) {
  let start = null;
  const reset = () => {
    target.style.transform = target.style.willChange = '';
    start = null;
    // 过渡等落定后两帧再还原：同一帧还原的话，transform 会从拖动的位移慢慢缩回 0，松手时球先冲出去再滑回来
    requestAnimationFrame(() => requestAnimationFrame(() => { if (!start?.moved) target.style.transition = ''; }));
  };
  handle.addEventListener('pointerdown', e => {
    // 窄屏的手机不拖，悬浮球（自己拖自己）照样拖；按在别的按钮（关闭、主题）上不拖，悬浮球里的图标算悬浮球自己
    const button = e.target.closest('button');
    if (e.button !== 0 || (handle !== target && narrow()) || (button && button !== handle)) return;
    // 起点取自己写的 left/top、尺寸取 offset：按下时悬浮球正在缩小动画里，getBoundingClientRect 量到的是缩过的
    const x = parseFloat(target.style.left) || 0, y = parseFloat(target.style.top) || 0;
    start = {
      px: e.clientX, py: e.clientY, x, y, moved: false,
      maxX: host.innerWidth - target.offsetWidth - GAP, maxY: host.innerHeight - target.offsetHeight - GAP,
    };
    handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove', e => {
    if (!start) return;
    const dx = e.clientX - start.px;
    const dy = e.clientY - start.py;
    if (!start.moved && Math.hypot(dx, dy) < DRAG_SLOP) return;
    // 关掉过渡：悬浮球按下时有缩小的 transform 过渡，不关的话球会慢 0.16 秒才跟上手指
    if (!start.moved) Object.assign(target.style, { willChange: 'transform', transition: 'none' });
    start.moved = true;
    start.nx = Math.max(GAP, Math.min(start.x + dx, start.maxX));
    start.ny = Math.max(GAP, Math.min(start.y + dy, start.maxY));
    target.style.transform = `translate3d(${start.nx - start.x}px, ${start.ny - start.y}px, 0)`;
  });
  handle.addEventListener('pointerup', () => {
    if (!start) return;
    const { moved, nx, ny } = start;
    reset();
    if (moved) lsSet(key, JSON.stringify(place(target, nx, ny)));
    else onTap?.();
  });
  handle.addEventListener('pointercancel', reset);
}

// 展开/收起选书菜单；展开时焦点落到当前这本，refocus 时收起后焦点回到框上
function toggleBooks(open, refocus = false) {
  const $book = $(`#${ID}-modal .${ID}-book`);
  if (!$book.length || open === $book.hasClass('open')) return;
  $book.toggleClass('open', open);
  $book.find(`.${ID}-pick`).attr('aria-expanded', open);
  $book.find(`.${ID}-opts`).prop('hidden', !open);
  if (open) $book.find('[aria-selected="true"]').trigger('focus');
  else if (refocus) $book.find(`.${ID}-pick`).trigger('focus');
}

// 先摘掉 id 再播退场动画，期间重新打开不会撞上旧的
function close() {
  $(host.document).off(`keydown.${ID}`);
  const $m = $(`#${ID}-modal`).removeAttr('id').addClass('out');
  setTimeout(() => $m.remove(), 200); // 等退场动画播完（抽屉滑出 .2s）
}

// 状态栏放在自己的 iframe 里：样式和酒馆隔开；__host 给它读聊天、存回楼层
function getStatAt(message_id) {
  try {
    const vars = getVariables({ type: 'message', message_id });
    return vars && vars.stat_data && typeof vars.stat_data === 'object' ? vars.stat_data : null;
  } catch { return null; }
}

async function saveStatAt(message_id, stat_data) {
  await insertOrAssignVariables({ stat_data }, { type: 'message', message_id });
}

function mountStatus($page) {
  const frame = host.document.createElement('iframe');
  frame.className = `${ID}-frame`;
  frame.title = '身体状态追踪器';
  frame.__host = {
    chat: chatLog,
    getStat: getStatAt,
    saveStat: saveStatAt,
    save: (message_id, message) => setChatMessages([{ message_id, message }]),
  };
  // 载入前 iframe 是一块白底，打开时会闪一下（夜间最明显），画好了再露出来
  frame.style.visibility = 'hidden';
  frame.addEventListener('load', () => { frame.style.visibility = ''; }, { once: true });
  frame.srcdoc = TRACKER_HTML;
  $page.append(frame);
}

// 悬浮球和魔法棒菜单都点开它；已经开着就收起
function show() {
  if ($(`#${ID}-modal`).length) return close();
  Object.assign(preg, { view: 'now', edit: null });
  const names = getWorldbookNames();
  $('body').append(`<div id="${ID}-modal" class="${ID}-modal" data-mobile="${mobile()}">
    <div class="${ID}-phone" role="dialog" aria-label="y 一串的神秘小手机" tabindex="-1">
      <div class="${ID}-head"><span class="${ID}-title"></span>
        <button class="${ID}-x ${ID}-theme"></button>
        <button class="${ID}-x ${ID}-close" aria-label="关闭"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="${ID}-page" data-page="status"></div>
      <div class="${ID}-page" data-page="preg"><div class="${ID}-list ${ID}-preg"></div></div>
      <div class="${ID}-page" data-page="draft"><div class="${ID}-list ${ID}-drafts"></div></div>
      <div class="${ID}-page" data-page="wb">
        <div class="${ID}-book">
          <button class="${ID}-pick" aria-haspopup="listbox" aria-expanded="false" aria-label="世界书" ${names.length ? '' : 'disabled'}><span></span></button>
          <div class="${ID}-opts" role="listbox" aria-label="世界书" hidden>${names.map(n =>
            `<button role="option" data-book="${esc(n)}">${esc(n)}</button>`).join('')}</div>
        </div>
        <div class="${ID}-list ${ID}-parts"></div>
      </div>
      <div class="${ID}-page" data-page="set"><div class="${ID}-list"><div class="${ID}-sets"></div>
        <details class="${ID}-legacy"><summary>旧版状态栏正文修复（MVU 模式可忽略）</summary><div class="${ID}-fixes"></div></details></div></div>
      <nav class="${ID}-dock" style="--n:${PAGES.length}">${PAGES.map(p =>
        `<button data-page="${p.key}" aria-label="${p.title}"><i class="fa-solid ${p.icon}" aria-hidden="true"></i>${p.label}</button>`).join('')}</nav>
    </div></div>`);
  const $m = $(`#${ID}-modal`);
  const phone = $m.find(`.${ID}-phone`)[0];
  // 只有抽屉的遮罩点得到。按下也要在遮罩上才收：点悬浮球打开时，松手后补发的 click 会落在刚弹出的遮罩上（抽屉还在往上滑），
  // 只看 click 会一打开就收起
  let downOnMask = false;
  $m.on('pointerdown', e => { downOnMask = e.target === e.currentTarget; });
  $m.on('click', e => { if (downOnMask && e.target === e.currentTarget) close(); });
  $m.on('click', `.${ID}-close`, close);
  $m.on('click', `.${ID}-theme`, () => {
    lsSet(THEME_KEY, theme() === 'night' ? 'paper' : 'night');
    // 用视图过渡整体渐变：iframe 里的状态栏会整块重画，逐个元素加 transition 跟不上；不支持或要求少动效就直接换
    const doc = host.document;
    if (doc.startViewTransition && !host.matchMedia('(prefers-reduced-motion: reduce)').matches) doc.startViewTransition(applyTheme);
    else applyTheme();
  });
  // 点的就是当前页时不动，免得状态页重播进场动画
  $m.on('click', `.${ID}-dock button`, e => {
    if (e.currentTarget.dataset.page !== page) switchPage(e.currentTarget.dataset.page);
  });
  $m.on('click', e => { if (!$(e.target).closest(`.${ID}-book`).length) toggleBooks(false); });
  $m.on('click', `.${ID}-pick`, () => toggleBooks(!$m.find(`.${ID}-book`).hasClass('open')));
  $m.on('click', '[data-book]', e => {
    toggleBooks(false);
    if (e.currentTarget.dataset.book !== book) load(e.currentTarget.dataset.book);
  });
  // 菜单里上下键换焦点
  $m.on('keydown', `.${ID}-opts`, e => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const $os = $m.find('[data-book]');
    const i = $os.index(host.document.activeElement);
    $os.eq((i + (e.key === 'ArrowDown' ? 1 : -1) + $os.length) % $os.length).trigger('focus');
  });
  // 全开时关掉整组，否则（全关或部分）整组打开
  $m.on('change', 'input[data-g]', e => {
    const es = parts().find(([g]) => g === e.target.dataset.g)?.[1] ?? [];
    setEnabled(new Set(es.map(x => x.uid)), e.target.checked);
  });
  $m.on('change', 'input[data-uid]', e => {
    const uid = Number(e.target.dataset.uid);
    if (Number.isFinite(uid)) setEnabled(new Set([uid]), e.target.checked);
  });
  // 按钮在 label 里，挡住默认行为，免得顺手拨了开关
  $m.on('click', '[data-fold]', e => {
    e.preventDefault();
    const g = e.currentTarget.dataset.fold, open = !openGroups.delete(g);
    if (open) openGroups.add(g);
    e.currentTarget.setAttribute('aria-expanded', open);
    $(e.currentTarget).closest(`.${ID}-group`).children(`.${ID}-ents`).prop('hidden', !open);
  });
  $m.on('click', '[data-pg]', e => {
    const action = e.currentTarget.dataset.pg;
    if (action === 'edit') openPregEdit();
    else if (action === 'hist') { preg.view = preg.view === 'hist' ? 'now' : 'hist'; renderPreg(); }
    else if (action === 'save') savePreg();
    else if (action === 'revert') { $preg().find(`.${ID}-pg-ed`).val(preg.edit.block); previewPreg(); }
    else if (action === 'close') closePregEdit();
  });
  // 点最新那楼就回到“跟着最新走”
  $m.on('click', '[data-pg-floor]', e => {
    const floor = +e.currentTarget.dataset.pgFloor;
    preg.floor = floor === profileFloors().at(-1)?.floor ? null : floor;
    preg.view = 'now';
    renderPreg();
  });
  $m.on('input', `.${ID}-pg-ed`, previewPreg);
  $m.on('change', 'input[data-f]', e => {
    saveSetting(e.target.dataset.f, e.target.checked);
    $(e.target).closest(`.${ID}-row`).toggleClass('off', !e.target.checked);
  });
  $m.on('click', '[data-k]', e => {
    const { k, v } = e.currentTarget.dataset;
    lsSet(k, v);
    // 不重画，只挪滑块，动画才放得出来
    const $buttons = $(e.currentTarget).closest(`.${ID}-seg`).css('--i', $(e.currentTarget).index() - 1).children('button'); // 第 0 个子元素是滑块
    $buttons.each((_i, el) => el.setAttribute('aria-checked', el === e.currentTarget));
    CHOICES.find(c => c.key === k).apply();
  });
  // Esc：焦点在手机里时，先收起选书菜单，再关手机
  $(host.document).on(`keydown.${ID}`, e => {
    if (e.key !== 'Escape' || !phone.contains(host.document.activeElement)) return;
    if ($m.find(`.${ID}-book`).hasClass('open')) toggleBooks(false, true);
    else close();
  });
  mountStatus($m.find(`.${ID}-page[data-page="status"]`));
  applyTheme();
  renderFixes();
  renderChoices();
  switchPage(page);
  load(pickDefault(names));
  const saved = readPos(POS_KEY);
  // 第一次打开放在悬浮球左边，不把它盖住
  place(phone, saved?.x ?? host.innerWidth - phone.offsetWidth - FAB - GAP * 4, saved?.y ?? (host.innerHeight - phone.offsetHeight) / 2);
  draggable($m.find(`.${ID}-head`)[0], phone, POS_KEY);
  phone.focus();
}

function mountMenu() {
  $('#extensionsMenu').append(`<div id="${ID}-menu" class="extension_container">
    <div class="list-group-item flex-container flexGap5 interactable" tabindex="0" role="listitem">
      <div class="fa-fw extensionsMenuExtensionButton"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg></div><span>y 一串的神秘小手机</span></div></div>`);
  $(`#${ID}-menu .list-group-item`).on('click keydown', e => {
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    $('#extensionsMenu').hide();
    show();
  });
}

function mountFab() {
  const $fab = $(`<button id="${ID}-fab" class="${ID}-fab" aria-label="y 一串的神秘小手机"><i class="fa-solid fa-mobile-screen-button" aria-hidden="true"></i></button>`)
    .attr('data-theme', theme())
    .appendTo('body');
  const fab = $fab[0];
  const saved = readPos(FAB_KEY);
  place(fab, saved?.x ?? host.innerWidth - FAB - 16, saved?.y ?? host.innerHeight * 0.6);
  draggable(fab, fab, FAB_KEY, show);
  // 键盘回车、空格触发的 click 没有坐标，鼠标和触屏的点击已由拖动逻辑处理
  fab.addEventListener('click', e => { if (e.detail === 0) show(); });
}

// 入口二选一：悬浮球或魔法棒菜单
function mountEntry() {
  $(`#${ID}-menu, #${ID}-fab`).remove();
  if (choice(CHOICES[0]) === 'menu') mountMenu();
  else mountFab();
}

// 窗口变小后把悬浮球和手机拉回屏幕里
function keepOnScreen() {
  for (const el of $(`#${ID}-fab, #${ID}-modal .${ID}-phone`).toArray()) {
    if (el.style.left) place(el, parseFloat(el.style.left), parseFloat(el.style.top));
  }
}

function mount() {
  $(`#${ID}-menu, #${ID}-fab, #${ID}-style, #${ID}-modal`).remove();
  $('head').append(`<style id="${ID}-style">${CSS}</style>`);
  mountEntry();
  $(host).on(`resize.${ID}`, keepOnScreen);
}

/* ───────── 发给模型前：只留最近两楼的状态栏（顶替原来的“只发最近两层”正则） ───────── */

// 状态栏连同模型照抄的“完整版”“日常版”标题行，和推演（旧名站位）、核算
const RECORD = /(?:(?:性爱模式|日常模式|完整版|日常版)[ \t]*\r?\n[ \t]*)?<body_record>[\s\S]*?<\/body_record>/g;
const DRAFT_STRIP = /<!--\s*(?:推演|站位|核算)[\s\S]*?-->/g;
const DRAFT_TEST = s => /<!--\s*(?:推演|站位|核算)/.test(s);
const KEEP_RECORDS = 2;
// 孕期世界书的档案和它的 cot，跟状态栏分开数：各留各的最近两楼
const PROFILE_RECORD = /<status_profile\s[^>]*>[\s\S]*?<\/status_profile>|<!--\s*cot[\s\S]*?-->/gi;
const TRIMS = [
  { mark: '<UpdateVariable>', strip: /<UpdateVariable>[\s\S]*?<\/UpdateVariable>/g, keep: 0 },
  { mark: '<body_record>', strip: RECORD, keep: KEEP_RECORDS },
  { test: DRAFT_TEST, strip: DRAFT_STRIP, keep: KEEP_RECORDS },
  { mark: '<status_profile', strip: PROFILE_RECORD, keep: KEEP_RECORDS },
];

// 最近两条带状态栏/推演的 AI 回复原样发，更早的 AI 回复剥掉状态栏和草稿；聊天记录本身不动
// shortcut: 只管聊天补全（Gemini、Claude 这类）；文本补全拿到的是拼好的整串，分不出楼层，要支持再接 GENERATE_AFTER_COMBINE_PROMPTS
function trimPrompt({ chat }) {
  const replies = chat.filter(m => m.role === 'assistant' && typeof m.content === 'string');
  for (const { mark, test, strip, keep: keepCount } of TRIMS) {
    const matched = replies.filter(m => (test ? test(m.content) : m.content.includes(mark)));
    const keep = new Set(keepCount > 0 ? matched.slice(-keepCount) : []);
    for (const m of replies) if (!keep.has(m)) m.content = m.content.replace(strip, '');
  }
}

/* ───────── 聊天里藏状态栏：正则由小手机自己装，玩家不用导入 ───────── */

const HIDE_NAME = '全部位-身体状态追踪器-MVU-v1';
// 只改显示（不动存盘的原文，也不动发给模型的）；只认 AI 回复
const HIDE = {
  script_name: HIDE_NAME, enabled: true, find_regex: HIDE_FIND, replace_string: '', trim_strings: [],
  source: { user_input: false, ai_output: true, slash_command: false, world_info: false, reasoning: false },
  destination: { display: true, prompt: false }, run_on_edit: true, min_depth: null, max_depth: null,
};
const HIDE_ID = '534aee32-d4b3-46df-8095-07b5d8825ce7';
const isHide = r => r.enabled && r.find_regex === HIDE.find_regex && r.replace_string === '' && r.source.ai_output
  && r.destination.display && !r.destination.prompt;

// 按名字找（各人酒馆里的 id 不一样）；已经是这个样子就不写，写一次酒馆要重载整个聊天
async function ensureHideRegex() {
  try {
    const old = getTavernRegexes({ type: 'global' }).find(r => r.script_name === HIDE_NAME);
    if (old && isHide(old)) return;
    await updateTavernRegexesWith(regexes => {
      const i = regexes.findIndex(r => r.script_name === HIDE_NAME);
      if (i < 0) return [...regexes, { id: HIDE_ID, ...HIDE }];
      regexes[i] = { ...regexes[i], ...HIDE, source: { ...regexes[i].source, ...HIDE.source }, destination: { ...HIDE.destination } };
      return regexes;
    }, { type: 'global' });
  } catch (e) {
    toastr.error(`装不上聊天里藏状态栏的正则：${e.message}`, 'y 一串的神秘小手机');
  }
}

/* ───────── 正文可视化：每楼带状态栏的 AI 回复下面画状态卡，带孕期档案的再画孕期卡 ───────── */

const inlineOn = () => false;

// 一楼一张：固定看这一楼，高度跟内容走；用原生 DOM 建，jQuery 插多处会克隆、丢掉 __host
function inlineFrame(floor) {
  const frame = host.document.createElement('iframe');
  frame.className = `${ID}-inline`;
  frame.title = '身体状态';
  frame.__host = {
    chat: chatLog, floor, inline: true,
    save: (message_id, message) => setChatMessages([{ message_id, message }]),
    resize: height => { frame.style.height = `${height}px`; },
  };
  frame.srcdoc = TRACKER_HTML;
  return frame;
}

// 对齐聊天里的卡：该有的补上，内容或楼层变了的重画，不该有的拿掉
// shortcut: 每楼一个 iframe，楼多了重；卡顿再改成滚到才画（IntersectionObserver）
function paintInline() {
  const log = chatLog();
  for (const mes of host.document.querySelectorAll('#chat .mes[mesid]')) {
    const floor = Number(mes.getAttribute('mesid')), text = String(log[floor]?.mes ?? '');
    const textBox = mes.querySelector('.mes_text');
    const ai = inlineOn() && textBox && !log[floor]?.is_user;
    paintBody(mes, textBox, floor, text, ai && text.includes('<body_record>'));
    paintPreg(mes, textBox, text, ai && text.includes('<status_profile'));
  }
}

function paintBody(mes, textBox, floor, text, want) {
  let frame = mes.querySelector(`.${ID}-inline`);
  if (!want) return frame?.remove();
  if (!frame) {
    frame = inlineFrame(floor);
    textBox.after(frame);
  } else if (frame.__text !== text || frame.__host.floor !== floor) {
    frame.__host.floor = floor;
    frame.contentWindow?.refresh?.();
  }
  frame.__text = text;
}

// 原版页面里的脚本读 SillyTavern.chat、存 SillyTavern.saveChat（酒馆助手的前端卡里有），这里补上；高度跟内容走
function pregFrame(block) {
  const frame = host.document.createElement('iframe');
  frame.className = `${ID}-pinline`;
  frame.title = '孕期监测';
  const capsule = block.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const html = PREG_HTML.split('$1').join(capsule);
  const prelude = '<script>window.SillyTavern = parent.SillyTavern.getContext();<\/script>';
  frame.srcdoc = /<head>/i.test(html) ? html.replace(/<head>/i, m => m + prelude) : prelude + html;
  frame.addEventListener('load', () => {
    const doc = frame.contentDocument;
    const fit = () => { frame.style.height = `${Math.ceil(doc.body.getBoundingClientRect().bottom) + 2}px`; };
    new frame.contentWindow.ResizeObserver(fit).observe(doc.body);
    fit();
  });
  return frame;
}

// 孕期卡用孕期世界书原版的美化（作者同意二改，打包在脚本里），排在状态卡后面
function paintPreg(mes, textBox, text, want) {
  let box = mes.querySelector(`.${ID}-pinline`);
  if (!want) return box?.remove();
  if (box?.__text === text) return;
  box?.remove();
  box = pregFrame(PROFILE_BLOCK.exec(text)?.[0] ?? '');
  box.__text = text;
  (mes.querySelector(`.${ID}-inline`) ?? textBox).after(box);
}

let paintTimer = 0;
const schedulePaint = () => { clearTimeout(paintTimer); paintTimer = setTimeout(paintInline, 60); };
// 聊天里加楼、删楼、换聊天都会动 #chat 的子节点
const chatObserver = new MutationObserver(schedulePaint);

mount();
ensureHideRegex();
const chatBox = host.document.getElementById('chat');
if (chatBox) chatObserver.observe(chatBox, { childList: true });
schedulePaint();
eventOn(tavern_events.CHAT_COMPLETION_PROMPT_READY, trimPrompt);
eventOn(tavern_events.MESSAGE_RECEIVED, async message_id => {
  try { await tidyMessage(message_id); } finally { refreshPhone(); schedulePaint(); }
});
for (const event of ['MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_DELETED', 'MESSAGE_UPDATED', 'CHAT_CHANGED', 'CHARACTER_MESSAGE_RENDERED', 'GENERATION_ENDED']) {
  if (tavern_events[event]) eventOn(tavern_events[event], () => { refreshPhone(); schedulePaint(); });
}
// 监听 MVU 变量更新完成事件，确保变量写入后立即刷新小手机状态页
for (const mvuEvent of ['mag_variable_update_ended', 'mvu_variable_update_ended', 'VARIABLE_UPDATE_ENDED']) {
  try { eventOn(mvuEvent, () => { refreshPhone(); }); } catch {}
}
$(window).on('pagehide', () => {
  chatObserver.disconnect();
  $(`#${ID}-modal, #${ID}-menu, #${ID}-fab, #${ID}-style, .${ID}-inline, .${ID}-pinline`).remove();
  $(host.document).off(`keydown.${ID}`);
  $(host).off(`resize.${ID}`);
});