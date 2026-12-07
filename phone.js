const TRACKER_HTML = "<!DOCTYPE html>\n<html lang=\"zh-CN\">\n<head>\n<meta charset=\"UTF-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<style>\n/* 身体状态追踪器：小手机的“状态”页，把聊天里最新一楼的 <body_record> 画成账册卡片。由 管理工具.js 装进 iframe；栏目格式以 状态栏栏目契约.md 为准 */\n.lg{--paper:#f7f4ec;--sheet:#fbf9f3;--ink:#2b2a27;--muted:#8a8373;--rule:#ddd5c4;--faint:#ece6d8;--seal:#a8322d;--acc:#a8322d;--pink:#e27d9c}\n.lg[data-theme=\"night\"]{--paper:#1b1a17;--sheet:#23211d;--ink:#e9e3d4;--muted:#9a917e;--rule:#3a362e;--faint:#2c2924;--seal:#d0574f;--pink:#e48aa6}\n*{box-sizing:border-box;margin:0;padding:0;scrollbar-width:none;-webkit-tap-highlight-color:transparent}\n::-webkit-scrollbar{display:none}\nbody{background:transparent;font-family:\"Songti SC\",\"Noto Serif SC\",\"PingFang SC\",serif;font-size:13px}\n.mono{font-family:ui-monospace,Menlo,Consolas,monospace}\n.lg{background:var(--paper);color:var(--ink);min-height:100vh;position:relative;transition:background .3s,color .3s}\n.hd{display:flex;align-items:center;gap:10px;min-height:44px;padding:8px 14px;border-bottom:1px solid var(--rule)}\n.hd-s{flex:1;min-width:0;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.hd-s b{letter-spacing:.1em;margin-right:6px}.hd-s span{color:var(--acc)}\n.btn{font-size:12px;color:var(--muted);border:1px solid var(--rule);background:var(--sheet);padding:3px 12px;border-radius:6px;cursor:pointer;white-space:nowrap;transition:color .15s,border-color .15s,background .15s}\n.btn:hover{color:var(--seal);border-color:var(--seal)}\n.btn.on{color:var(--paper);background:var(--acc);border-color:var(--acc)}\n.bd{padding:12px 14px 14px}\n/* 进场：小手机打开或切回状态页时由外面调 enter()；动画放在 iframe 里面做，整个 iframe 一起动会闪 */\n@keyframes in{from{opacity:0;transform:translateY(4px)}}\n.lg.enter .bd{animation:in .2s ease-out}\n\n.tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px}\n.tab{min-width:0;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:4px 10px;cursor:pointer;color:var(--muted);border:1px solid var(--rule);border-radius:6px;font-size:13px;transition:background .2s,color .2s,border-color .2s}\n.tab b{color:var(--ink)}\n.tab small{margin-left:6px;font-size:11px}\n.tab.on{background:var(--acc);border-color:var(--acc);color:var(--paper)}\n.tab.on b{color:var(--paper)}\n\n.card{background:var(--sheet);border:1px solid var(--faint);border-radius:12px;padding:14px 16px}\n.who{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 12px;padding-bottom:10px;border-bottom:2px solid var(--ink)}\n.who .id{min-width:0}\n.who>.tipbox{grid-column:1/-1}\n.who .fl{color:var(--muted);font-size:12px;letter-spacing:.1em;margin-bottom:2px}\n.who h2{font-size:22px;letter-spacing:.15em}\n/* 【她】名字后面那几项：名字下面两个一排 */\n.who .traits{display:grid;grid-template-columns:repeat(2,max-content);gap:2px 18px;margin-top:6px;font-size:13px}\n.who .traits em{font-style:normal;font-size:11px;color:var(--muted);letter-spacing:.1em;margin-right:5px}\n.who .traits [data-tip]{cursor:pointer;text-decoration:underline dotted var(--muted);text-underline-offset:3px}\n.nw{font-style:normal;font-size:10px;color:var(--acc);border:1px solid var(--acc);border-radius:4px;padding:0 4px;margin-left:4px;vertical-align:1px}\n.stamp{width:58px;height:58px;border:2px solid var(--seal);color:var(--seal);border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(-12deg);font-weight:700;line-height:1.05;opacity:.9;flex-shrink:0}\n.stamp .n{font-size:17px}.stamp .w{font-size:12px;letter-spacing:.1em}\n\n.sec{margin-top:18px}\n.sec-h{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted);letter-spacing:.3em;cursor:pointer;user-select:none;border-radius:6px}\n.sec-h:focus-visible{outline:2px solid var(--pc);outline-offset:3px}\n.sec-h .line{flex:1;border-top:1px solid var(--rule)}\n.sec-h b{color:var(--pc);letter-spacing:.1em;font-size:13.5px}\n.chev{width:7px;height:7px;margin:0 4px 3px;border-right:1.5px solid var(--muted);border-bottom:1.5px solid var(--muted);transform:rotate(45deg);transition:transform .3s cubic-bezier(.2,.8,.2,1)}\n.sec.fold .chev{transform:translateY(3px) rotate(-135deg)}\n.sec-b{display:grid;grid-template-rows:1fr;transition:grid-template-rows .3s cubic-bezier(.2,.8,.2,1),opacity .2s}\n.sec.fold .sec-b{grid-template-rows:0fr;opacity:0}\n.sec-b>div{min-height:0;overflow:hidden}\n.sec.quiet .sec-h{cursor:default}\n.sec.quiet .sec-h b{color:var(--muted);font-weight:400}\n.ladder{display:grid;grid-template-columns:repeat(var(--n),1fr);margin:10px 0 6px;border:1px solid var(--rule);border-radius:10px;overflow:hidden}\n.rung{text-align:center;padding:6px 0 5px;font-size:12.5px;color:var(--muted);border-right:1px solid var(--rule);transition:background .3s,color .3s}\n.rung:last-child{border-right:none}\n.rung i{display:block;font-style:normal;font-size:10px;opacity:.7}\n.rung.done{color:var(--ink);background:var(--faint)}\n.rung.now{background:var(--pc);color:var(--paper);font-weight:700}\n.rung.gate{box-shadow:inset 3px 0 0 var(--seal);position:relative}\n.rung.gate::before{content:\"关\";position:absolute;top:2px;left:6px;font-size:9px;color:var(--seal);font-weight:700}\n.rung.now.gate::before{color:var(--paper)}\n.note{font-size:13.5px;padding:4px 0 2px;line-height:1.65}\n.next{display:flow-root;margin:8px 0 4px;padding:6px 12px;border-left:3px solid var(--pc);border-radius:8px;background:var(--faint);font-size:13px;line-height:1.7}\n.next em{font-style:normal;color:var(--pc);font-weight:700;margin-right:4px}\n.next .r{float:right;margin:-1px -5px -1px 8px}\n.next .tipbox{clear:both}\ntable{width:100%;border-collapse:collapse}\ntd{padding:7px 0;border-bottom:1px solid var(--faint);vertical-align:top;line-height:1.6;font-size:15px}\ntr:last-child td{border-bottom:none}\n/* “——”后面的补充说明：值下面另起一行，从栏名那里起头 */\ntr.has-note td{border-bottom:none;padding-bottom:0}\ntr.nr td{padding-top:2px;color:var(--muted);font-size:13px}\ntd.k{width:3.8em;white-space:nowrap;color:var(--muted);font-size:12px;letter-spacing:.2em;padding-top:9px}\n.tag{display:inline-block;border:1px solid var(--rule);background:var(--paper);padding:0 9px;margin:2px 5px 2px 0;font-size:12.5px;line-height:1.8;border-radius:6px}\n.lb{display:inline-block;margin-right:6px}\n/* 姿势、衣着的格子是长句：小字单独一行，内容另起一行，每格都这样排 */\n.blk .lb{display:block;margin:0}.blk .lb>em{display:block;margin:2px 0 0}\n.lb>em{font-style:normal;font-size:11px;color:var(--muted);letter-spacing:.1em;margin-right:4px}\n.tag.lock{color:var(--muted);border-style:dashed}\n.tag.new{border-color:var(--acc);color:var(--acc)}\n.tag.new::after{content:\"新\";font-size:10px;border:1px solid var(--acc);border-radius:4px;padding:0 4px;margin-left:4px}\n.tag.hi{border-color:var(--acc);color:var(--acc)}\n.tag.max{background:var(--seal);border-color:var(--seal);color:var(--paper)}\n.sec-h .tag{letter-spacing:0;margin:0}\n.tag[data-tip]{cursor:pointer;text-decoration:underline dotted var(--muted);text-underline-offset:3px}\n.tipbox{font-size:12.5px;background:var(--faint);border-left:3px solid var(--acc);border-radius:8px;padding:6px 10px;margin:6px 0 2px;line-height:1.6}\n.bar{height:8px;background:var(--faint);border:1px solid var(--rule);border-radius:999px;margin:5px 0 3px;position:relative;overflow:hidden}\n.bar>span{position:absolute;inset:0 auto 0 0;background:var(--acc);border-radius:999px;transition:width .5s cubic-bezier(.2,.8,.2,1)}\n.bar.mid{overflow:visible;margin-bottom:17px}\n.bar.mid>span{background:var(--pink)}\n.bar.mid::after{content:'';position:absolute;left:50%;top:-5px;bottom:-5px;width:2px;margin-left:-1px;border-radius:1px;background:var(--seal)}\n.bar.mid::before{content:'动情';position:absolute;left:50%;top:calc(100% + 5px);transform:translateX(-50%);font-size:10px;line-height:1;color:var(--muted);letter-spacing:.1em}\n.bar.over>span{background:repeating-linear-gradient(45deg,var(--acc) 0 4px,var(--seal) 4px 8px)}\n.num{font-size:13px}\n.dim{color:var(--muted);font-size:13px}\n/* 趾甲括号里的细节：标签下面另起一行，一词一块，换行只在词和词之间 */\n.spec{margin-top:2px}\n.spec i{font-style:normal;white-space:nowrap;color:var(--muted);font-size:12px;line-height:1.8;margin:2px 8px 2px 0;display:inline-block}\n.up,.dn{font-size:11px;margin-left:5px;font-family:ui-monospace,Menlo,monospace;letter-spacing:0;font-weight:400}\n.up,.dn{white-space:nowrap;margin-left:3px}.up{color:var(--seal)}.dn{color:var(--muted)}\n.tally{font-size:15px;color:var(--acc);margin-left:6px;display:inline-flex;gap:3px;vertical-align:-3px}\n.dots{display:inline-flex;gap:4px;margin-right:8px}\n.dots i{width:10px;height:10px;border:1px solid var(--pc);border-radius:50%}\n.dots i.on{background:var(--pc)}\n\n.split{display:grid;grid-template-columns:1fr 1fr;margin-top:18px;border:1px solid var(--rule);border-radius:10px;overflow:hidden}\n.split>div{padding:9px 12px;font-size:13.5px;line-height:1.65}\n.split>div:first-child{border-right:1px solid var(--rule)}\n.split .lr{display:block}\n.tp[data-tip]{cursor:pointer;text-decoration:underline dotted var(--muted);text-underline-offset:3px}\n.rung[data-tip],.stamp[data-tip]{cursor:pointer}\n.split .t,.secret .t{font-size:11px;color:var(--muted);letter-spacing:.2em;display:block;margin-bottom:3px;font-style:normal}\n.tier{font-weight:700;color:var(--seal)}\n.secret{margin-top:10px;padding:10px 12px;border-radius:10px;background:var(--faint);color:var(--seal);font-style:italic;font-size:14px;cursor:pointer;line-height:1.65}\n.secret .v{filter:blur(4.5px);transition:filter .3s;user-select:none}\n.secret.show .v{filter:none;user-select:auto}\n.empty{color:var(--muted);text-align:center;padding:18px}\n\n/* 过往 */\n.hbar{display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap}\n.spark{width:100%;height:64px;display:block;border:1px solid var(--rule);border-radius:10px;background:var(--sheet);margin-bottom:10px}\n.hwrap{max-height:240px;overflow:auto;margin-bottom:12px;border:1px solid var(--faint);border-radius:10px}\n.hist th{font-weight:400;font-size:11px;color:var(--muted);text-align:left;padding:6px 8px;letter-spacing:.1em;border-bottom:1px solid var(--rule);position:sticky;top:0;background:var(--paper)}\n.hist td{padding:5px 8px;font-size:12.5px;cursor:pointer;white-space:nowrap}\n.hist tr:hover td{background:var(--faint)}\n.hist tr.sel td{background:var(--faint);color:var(--acc)}\n\n/* 修改此楼 */\n.modal{position:fixed;inset:0;background:var(--paper);z-index:9;padding:14px 16px;display:flex;flex-direction:column;gap:10px;opacity:0;pointer-events:none;transform:translateY(6px);transition:opacity .2s,transform .25s cubic-bezier(.2,.8,.2,1)}\n.modal.on{opacity:1;pointer-events:auto;transform:none}\n/* 正文里的卡片：高度跟内容走，修改框接在卡片下面 */\n.lg.inline{min-height:0}\n.lg.inline .modal{position:static;display:none;opacity:1;pointer-events:auto;transform:none;border-top:1px solid var(--rule)}\n.lg.inline .modal.on{display:flex}\n.modal .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}\n.modal textarea{flex:1;min-height:220px;width:100%;background:var(--sheet);color:var(--ink);border:1px solid var(--rule);border-radius:10px;padding:10px;font-size:12.5px;line-height:1.55;resize:vertical;font-family:ui-monospace,Menlo,Consolas,monospace}\n.ed-form{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:2px}\n.ed-sec{background:var(--sheet);border:1px solid var(--faint);border-radius:10px;padding:8px 10px}\n.ed-sec summary{cursor:pointer;font-weight:700;font-size:12.5px;color:var(--seal);letter-spacing:.1em;user-select:none}\n.ed-grid{display:grid;grid-template-columns:1fr;gap:6px;margin-top:8px}\n.ed-field{display:flex;flex-direction:column;gap:2px}\n.ed-field label{font-size:11px;color:var(--muted)}\n.ed-field input,.ed-field select{width:100%;background:var(--paper);color:var(--ink);border:1px solid var(--rule);border-radius:6px;padding:5px 8px;font-size:12.5px;font-family:inherit}\n@media (max-width:480px){.hd{gap:6px;padding:8px 10px 8px 14px}.split{grid-template-columns:1fr}.split>div:first-child{border-right:none;border-bottom:1px solid var(--rule)}.rung i{display:none}}\n/* 手机屏上的小号小手机：名字下面一项一排，阶梯字缩小 */\n@media (max-width:320px){.card{padding:12px}.who .traits{grid-template-columns:max-content}.rung{font-size:11.5px}}\n@media (prefers-reduced-motion:reduce){.lg,.lg *{animation:none!important;transition:none!important}}\n</style>\n</head>\n<body>\n<div class=\"lg\" id=\"lg\">\n  <div class=\"hd\">\n    <span class=\"hd-s\" id=\"hds\"></span>\n    <span class=\"btn\" id=\"bEdit\">修改此楼</span>\n    <span class=\"btn\" id=\"bHist\">过往</span>\n  </div>\n  <div class=\"bd\" id=\"bd\"></div>\n  <div class=\"modal\" id=\"modal\" aria-hidden=\"true\">\n    <div class=\"row\"><b style=\"letter-spacing:.2em\">修改</b><span class=\"dim\" id=\"mfl\"></span><span style=\"flex:1\"></span><select id=\"edRole\" style=\"display:none;background:var(--sheet);color:var(--ink);border:1px solid var(--rule);border-radius:6px;padding:2px 6px;font-size:12px\"></select><span class=\"btn\" id=\"bEdMode\" style=\"display:none\">JSON 原文</span></div>\n    <div class=\"ed-form\" id=\"edForm\" style=\"display:none\"></div>\n    <textarea id=\"ed\" spellcheck=\"false\" aria-label=\"这一楼的状态栏原文\"></textarea>\n    <div class=\"row\"><span class=\"btn\" id=\"bSave\">存回原楼层</span><span class=\"btn\" id=\"bRevert\">撤回</span><span class=\"btn\" id=\"bClose\">关闭</span><span class=\"dim\" id=\"hint\" role=\"status\"></span></div>\n  </div>\n</div>\n<script>\n(() => {\n  const q = id => document.getElementById(id);\n  const lg = q('lg');\n  // 小手机注入：chat() 给酒馆的聊天数组，save(楼层, 全文) 存回那一楼；正文里的卡片另有 floor（固定看这一楼）、inline、resize(高度)\n  const host = window.frameElement && window.frameElement.__host;\n\n  // 子宫、口部有往里推的阶梯；足部、胸部没有，脚累、下巴、乳头是轻重三态\n  const LADDERS = {\n    子宫: { stages: ['紧闭', '软化', '微张', '回应', '卡入', '入宫'], key: '宫口', max: 6, extra: '锁宫', tips: '宫口阶段' },\n    口部: { stages: ['舔', '含住', '满口', '抵喉', '入喉', '齐根'], key: '喉', max: 5, tips: '喉阶段' },\n    臀部: { stages: ['闭着', '揉松', '容指', '过环', '入里', '抵弯', '过弯'], key: '后穴', max: 6, tips: '后穴阶段' },\n  };\n  const STATES = { 脚累: ['轻松', '发紧', '抽筋'], 下巴: ['轻松', '发紧', '撑不住'], 乳头: ['软', '挺', '肿'] };\n  // 每段的完整行看哪一栏、日常行看哪一栏（契约“部位各段可能整段缺失”）\n  const PARTS = [\n    { name: '子宫', full: '宫口', daily: '开宫' },\n    { name: '口部', full: '喉', daily: '口技' },\n    { name: '足部', full: '脚累', daily: '足技' },\n    { name: '胸部', full: '胸上', daily: '乳交' },\n    { name: '臀部', full: '后穴', daily: '后穴经历' },\n  ];\n  const PAPER = ['#6b6a66', '#8a6d5a', '#b5615a', '#b8434a', '#a12a3a', '#8e1b2e', '#6d1023'];\n  // 夜间底色深，纸面那套深红后几级看不见，换一套亮的\n  const NIGHT = ['#a39d92', '#c49a82', '#d98577', '#e0707a', '#e65f72', '#ea5a74', '#e0566f'];\n  const shade = frac => (lg.dataset.theme === 'night' ? NIGHT : PAPER)[Math.round(frac * 6)];\n\n  // 点开说明：文案以 前端文案清单.md 的定稿为准（小猫出稿、哥哥定），改文案改那份清单再换进来\n\n  const getTips = () => (host && typeof host.tips === 'function' ? host.tips() : null) || {};\n  const tip = (v, scope = '') => { const t = getTips(); return t.SCOPED_TIPS?.[scope]?.[v] ?? t.TIPS?.[v]; };\n\n  const LS = 'body_record_';\n  const get = (k, d) => { try { const v = localStorage.getItem(LS + k); return v === null ? d : v; } catch (e) { return d; } };\n  const put = (k, v) => { try { localStorage.setItem(LS + k, v); } catch (e) { /* 存不了就只在本次生效 */ } };\n  const folded = () => { try { return JSON.parse(get('fold', '[]')); } catch (e) { return []; } };\n\n  const esc = s => String(s ?? '').replace(/[&<>\"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;' })[c]);\n  const note = s => { s = String(s ?? ''); const m = s.match(/\\s*(?:——|—|--)\\s*/); return !m ? [s.trim(), ''] : [s.slice(0, m.index).trim(), s.slice(m.index + m[0].length).trim()]; };\n  const segs = s => String(s ?? '').split(/[｜|]/).map(x => x.trim()).filter(Boolean);\n  const numOf = (re, s) => { const m = String(s ?? '').match(re); return m ? parseFloat(m[1]) : null; };\n  const norm = s => String(s ?? '').replace(/\\s+/g, '');\n\n  // 死紧：卡在哪一级从【子宫】括号里取，四句整句照定稿；认不出卡在哪就不给说明\n  const TIGHT_TIPS = {\n      \"卡在软化\": \"宫口死紧，动情的水液泡不软它，湿透后还要抵着宫口反复久磨才肯软化。\",\n      \"卡在微张\": \"宫口死紧，非得顶压住宫口、连着比平时多高潮一次，才磨得开细缝。\",\n      \"卡在卡入\": \"宫口死紧，必须先对准宫口稳稳抵住一阵、不躲不偏，再高潮才卡得进去。\",\n      \"卡在入宫\": \"宫口死紧，卡入后得停着不动，等高潮过后整个人松下来的那一下才压得进子宫。\"\n  };\n  function tightTip(v) {\n    const g = v.match(/卡关[级：:\\s]*([^）)]+)/), at = g && g[1].trim();\n    return at ? TIGHT_TIPS[`卡在${at}`] : undefined;\n  }\n  function tag(v, cls = '', scope = '') {\n    const lock = /未知/.test(v), isNew = /（新）|\\(新\\)/.test(v);\n    v = v.replace(/（新）|\\(新\\)|🔒/g, '').trim();\n    const key = v.replace(/[（(].*?[）)]/g, '').trim(), hint = !lock && (key === '死紧' ? tightTip(v) : tip(key, scope));\n    return `<span class=\"tag${lock ? ' lock' : ''}${isNew ? ' new' : ''}${cls ? ' ' + cls : ''}\"${hint ? ` data-tip=\"${esc(hint)}\"` : ''}>${lock ? '🔒 未揭晓' : esc(v)}</span>`;\n  }\n  const tags = v => segs(v).flatMap(s => s.split(/[＋+]/)).filter(s => s.trim() !== '无').map(s => tag(s)).join('');\n  const plainTags = v => segs(v).map(s => tag(s)).join('');\n  // 几项都没揭晓（未知🔒＋未知🔒）只画一个锁\n  const tp = (v, scope = '') => {\n    const k = String(v ?? '').replace(/[（(].*?[）)]/g, '').trim(), t = tip(k, scope);\n    return t ? `<span class=\"tp\" data-tip=\"${esc(t)}\" data-k=\"${esc(k)}\">${esc(v)}</span>` : esc(v);\n  };\n  const multi = (s, scope = '') => s.split(/[＋+]/).filter(x => x.replace(/（新）|\\(新\\)/g, '').trim() !== '无')\n    .filter((x, i, a) => !/未知/.test(x) || a.findIndex(y => /未知/.test(y)) === i).map(x => tag(x, '', scope)).join('');\n  // 一栏按｜分几格时每格前面加小字；格数对不上（旧块、整栏未揭晓、齐根）返回 null，照原样不标\n  const labeled = (v, labels, each, parts = segs(v)) => (parts.length !== labels.length ? null\n    // 模型有时自己带上栏名（小腹：无），小字已经写了就去掉\n    : parts.map((s, i) => { const t = each(s.replace(new RegExp(`^${labels[i]}[：:]\\\\s*`), ''), i); return t ? `<span class=\"lb\"><em>${labels[i]}</em>${t}</span>` : ''; }).join(''));\n  const LABELS = {\n    姿势: ['体位', '她的手', '她的脚', '他的手'],\n    衣着: ['身上', '褪下'],\n    小穴: ['天生', '能容'],\n    子宫: ['宫位', '大小', '松紧', '特质'],\n    深浅: ['重力', '顶到', '小腹'],\n    口: ['嘴型', '喉咙', '气息', '特质'],\n    含深: ['含到', '露外'],\n    脚: ['鞋码', '足弓', '怕痒', '柔韧', '特质'],\n    保养: ['习惯', '手艺', '眼下', '趾甲'],\n    胸: ['罩杯', '胸型', '手感', '间距', '乳头', '特质'],\n    臀: ['臀形', '肉感', '留印', '入口', '特质'],\n    臀上: ['印子', '表面'],\n    后深: ['进到', '露外'],\n  };\n  // 同一个词在不同格意思不同（怕痒、柔韧都有“中”，乳头和体质都有“敏感”“寻常”），按格查说明\n  const CELL_SCOPE = { 脚: [, , '怕痒', '柔韧'], 胸: [, , , , '乳头'], 臀: ['臀形', '肉感', '留印', '入口'] };\n  const lbTags = (m, k) => labeled(m[k], LABELS[k], (s, i) => multi(s, CELL_SCOPE[k]?.[i])) ?? tags(m[k]);\n  const lbEach = (m, k, each) => labeled(m[k], LABELS[k], each) ?? segs(m[k]).map(each).join('');\n  const lbPlain = (m, k) => lbEach(m, k, s => tag(s));\n  const blk = h => h && `<div class=\"blk\">${h}</div>`; // 空栏照旧不出这一行\n  // 【保养】：括号里的｜不拆；趾甲后面括号里的细节在标签下面另起一行，用小字\n  const care = v => {\n    let specs = '';\n    const parts = String(v ?? '').split(/[｜|](?![^（(]*[）)])/).map(x => x.trim()).filter(Boolean);\n    const one = (s, i) => {\n      const nw = /（新）|\\(新\\)/.test(s) ? '（新）' : '';\n      s = s.replace(/（新）|\\(新\\)/g, '').trim();\n      const r = s.match(/^([^（(]+)[（(](.+)[）)]$/);\n      if (r) specs += `<div class=\"spec\">${r[2].trim().split(/\\s+/).map(w => `<i>${esc(w)}</i>`).join('')}</div>`;\n      return tag((r ? r[1] : s) + nw, '', i === 0 ? '保养习惯' : '');\n    };\n    const tagsHtml = labeled(v, LABELS.保养, one, parts) ?? parts.map(one).join('');\n    return tagsHtml + specs;\n  };\n  const row = (k, v, n = '') => (v ? `<tr${n ? ' class=\"has-note\"' : ''}><td class=\"k\">${k}</td><td>${v}</td></tr>${n ? `<tr class=\"nr\"><td colspan=\"2\">${esc(n)}</td></tr>` : ''}` : '');\n  const noteRow = (k, v) => { const [a, b] = note(v); return row(k, esc(a), b); };\n  const dots = (n, m) => `<span class=\"dots\">${Array.from({ length: m }, (_, i) => `<i class=\"${i < n ? 'on' : ''}\"></i>`).join('')}</span>`;\n  const bar = (val, max, cls = '') => `<div class=\"bar${cls}${max && val > max ? ' over' : ''}\"><span style=\"width:${max ? Math.min(100, val / max * 100) : 0}%\"></span></div>`;\n  function arrow(a, b, unit = '') {\n    if (a == null || b == null || a === b) return '';\n    const d = Math.round((a - b) * 10) / 10;\n    return `<span class=\"${d > 0 ? 'up' : 'dn'}\" title=\"比上一楼\">${d > 0 ? '↑+' + d : '↓' + -d}${unit}</span>`;\n  }\n  // 正字按笔顺画\n  const STROKES = [[2, 2, 14, 2], [8, 2, 8, 16], [8, 9, 13, 9], [4, 9, 4, 16], [1, 16, 15, 16]];\n  function tally(n) {\n    if (!n) return '—';\n    let h = '';\n    for (let g = 0; g < n; g += 5) h += `<svg viewBox=\"0 0 16 18\" width=\"15\" height=\"17\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" aria-hidden=\"true\">${STROKES.slice(0, Math.min(5, n - g)).map(l => `<line x1=\"${l[0]}\" y1=\"${l[1]}\" x2=\"${l[2]}\" y2=\"${l[3]}\"/>`).join('')}</svg>`;\n    return h;\n  }\n\n  const mvuVal = v => (Array.isArray(v) ? String(v[0] ?? '') : String(v ?? '')).trim();\n  function parseMvu(sd) {\n    if (!sd || typeof sd !== 'object') return [];\n    const roles = sd.角色 && typeof sd.角色 === 'object' ? (Array.isArray(sd.角色) ? sd.角色[0] : sd.角色) : null;\n    if (!roles || typeof roles !== 'object') return [];\n    const cock = mvuVal(sd.肉棒);\n    const out = [];\n    for (const [key, raw] of Object.entries(roles)) {\n      if (key.startsWith('$') || !raw || typeof raw !== 'object') continue;\n      const r = Array.isArray(raw) ? raw[0] : raw;\n      if (!r || typeof r !== 'object') continue;\n      const m = {};\n      const mode = mvuVal(r.模式);\n      const daily = mode ? mode !== '性爱' : !mvuVal(r.姿势);\n      m['她'] = mvuVal(r.她) || key;\n      if (cock) m['肉棒'] = cock;\n      if (mvuVal(r.余韵)) m['余韵'] = mvuVal(r.余韵);\n      if (mvuVal(r.姿势)) m['姿势'] = mvuVal(r.姿势);\n      if (mvuVal(r.衣着)) m['衣着'] = mvuVal(r.衣着);\n      if (mvuVal(r.愉悦)) m['愉悦'] = mvuVal(r.愉悦);\n      const mvuBody = raw => { const b = Array.isArray(raw) && raw[0] && typeof raw[0] === 'object' && !Array.isArray(raw[0]) ? raw[0] : raw; if (b && typeof b === 'object' && (!Array.isArray(b) || typeof b[0] !== 'string')) return Object.entries(b).filter(([k]) => !k.startsWith('$')).sort(([a], [c]) => (Number(a) || 999) - (Number(c) || 999)).map(([, v]) => mvuVal(v)).filter(v => v && v !== '无').join('｜'); return mvuVal(b); }; const _bRaw = r.身体, _bodyStr = Array.isArray(_bRaw) ? ((_bRaw.length && _bRaw[0] && typeof _bRaw[0] === 'object' && !Array.isArray(_bRaw[0])) ? Object.entries(_bRaw[0]).filter(([k]) => !k.startsWith(String.fromCharCode(36))).map(([, v]) => mvuVal(v)).filter(v => v && v !== '无').join('｜') : _bRaw.map(v => String(v ?? '').trim()).filter(v => v && v !== '无').join('｜')) : mvuBody(_bRaw); if (_bodyStr) m['身体'] = _bodyStr;\n      if (mvuVal(r.心)) m['心'] = mvuVal(r.心);\n      if (mvuVal(r.未说出口)) m['未说出口'] = mvuVal(r.未说出口);\n\n      const partFull = {}, partHas = {};\n      const unpack = (partName, partObj, fullKeys, dailyKeys) => {\n        if (!partObj || typeof partObj !== 'object') return;\n        const po = Array.isArray(partObj) ? partObj[0] : partObj;\n        if (!po || typeof po !== 'object') return;\n        const disp = mvuVal(po.模式) || mvuVal(po.展示);\n        const showFull = disp === '性爱' || (!daily && disp !== '日常');\n        partFull[partName] = showFull;\n        let hasAny = false;\n        for (const k of new Set([...fullKeys, ...dailyKeys])) {\n          const v = mvuVal(po[k]);\n          if (v) { m[k] = v; hasAny = true; }\n        }\n        partHas[partName] = hasAny;\n      };\n      unpack('子宫', r.子宫, ['宫口', '深浅', '小穴', '子宫', '灌注', '开宫'], ['小穴', '子宫', '灌注', '开宫']);\n      unpack('口部', r.口部, ['口', '喉', '含深', '嘴里', '口技'], ['口', '余味', '口技']); const _mo = r.口部 && typeof r.口部 === 'object' ? (Array.isArray(r.口部) ? r.口部[0] : r.口部) : null; if (_mo && mvuVal(_mo.状态)) { const _ms = segs(mvuVal(_mo.状态)); if (_ms[0] && !m['下巴']) m['下巴'] = _ms[0]; const _air = _ms.find(x => /气|\\d+\\s*\\/\\s*\\d+/.test(x)); if (_air && !m['气']) m['气'] = _air.replace(/^气\\s*/, ''); partHas['口部'] = true; }\n      unpack('足部', r.足部, ['脚', '穿着', '足技'], ['脚', '穿着', '足技']); const _fo = r.足部 && typeof r.足部 === 'object' ? (Array.isArray(r.足部) ? r.足部[0] : r.足部) : null; if (_fo && mvuVal(_fo.状态)) { const _fs = segs(mvuVal(_fo.状态)); if (_fs[0] && !m['脚累']) m['脚累'] = _fs[0]; if (_fs.length > 1 && !m['脚上']) m['脚上'] = _fs.slice(1).join('｜'); partHas['足部'] = true; }\n      unpack('胸部', r.胸部, ['胸', '乳头', '胸上', '乳交'], ['胸', '乳头', '乳交']);\n      unpack('臀部', r.臀部, ['臀', '印子', '臀上', '清理', '后穴', '后深', '后穴里', '后穴经历', '臀交'], ['臀', '印子', '臀上', '清理', '后穴里', '后穴经历', '臀交']);\n      const uo = r.子宫 && typeof r.子宫 === 'object' ? (Array.isArray(r.子宫) ? r.子宫[0] : r.子宫) : null;\n      if (uo && mvuVal(uo.名器)) m['子宫名器'] = mvuVal(uo.名器);\n\n      if (r.生理 && typeof r.生理 === 'object') {\n        const so = Array.isArray(r.生理) ? r.生理[0] : r.生理;\n        if (so && typeof so === 'object') {\n          if (mvuVal(so.周期)) m['生理周期'] = mvuVal(so.周期);\n          if (mvuVal(so.受孕率)) m['受孕率'] = mvuVal(so.受孕率);\n          if (mvuVal(so.近况)) m['生理近况'] = mvuVal(so.近况); if (mvuVal(so.追溯)) m['生理追溯'] = mvuVal(so.追溯);\n        }\n      }\n\n      const who = segs(m['她'] || key);\n      const stage = (k, max) => (m[k] ? Math.min(max, numOf(/(\\d)\\s*\\//, m[k]) ?? 0) : null);\n      out.push({\n        name: who[0] || key,\n        traits: who.slice(1),\n        m,\n        daily,\n        partFull,\n        partHas,\n        womb: stage('宫口', 6),\n        mouth: stage('喉', 5),\n        anus: stage('后穴', 6),\n        cm: numOf(/约\\s*([\\d.]+)\\s*cm/i, m['深浅']) ?? numOf(/约\\s*([\\d.]+)\\s*cm/i, m['小穴']),\n        semen: m['灌注'] ? (numOf(/([\\d.]+)\\s*\\//, m['灌注']) ?? 0) : null,\n        joy: numOf(/(\\d+)\\s*%/, m['愉悦']),\n        tier: numOf(/^\\s*(\\d)/, note(m['心'])[0]),\n      });\n    }\n    return out;\n  }\n\n  const STATE_SCOPE = { 乳头: '乳头状态' };\n  function stateTag(k, v) {\n    const i = STATES[k].indexOf(String(v ?? '').trim());\n    return v ? tag(v, i === 1 ? 'hi' : i === 2 ? 'max' : '', STATE_SCOPE[k] ?? k) : '';\n  }\n\n  function ladder(part, m, gate = -1) {\n    const P = LADDERS[part], v = note(m[P.key]);\n    const n = Math.min(P.max, numOf(/(\\d)\\s*\\//, v[0]) ?? 0);\n    const top = P.stages.length - 1, locked = Boolean(P.extra) && n > top, now = Math.min(n, top);\n    const color = shade(locked ? 1 : now / top * (P.extra ? 5 / 6 : 1));\n    const scope = P.tips ?? '';\n    const html = `<div class=\"ladder\" style=\"--n:${P.stages.length}\">${P.stages.map((s, i) =>\n      `<div class=\"rung${i < now ? ' done' : i === now ? ' now' : ''}${i === gate ? ' gate' : ''}\"${i === gate ? ' title=\"卡关级\"' : ''}${tip(s, scope) ? ` data-tip=\"${esc(tip(s, scope))}\" data-k=\"${esc(s)}\"` : ''}><i class=\"mono\">${i}</i>${s}${i === now && locked ? '🔒' : ''}</div>`).join('')}</div>`;\n    return { html, color, note: v[1], head: `${locked ? P.extra : P.stages[now]} <span class=\"mono\">${n}/${P.max}</span>` };\n  }\n\n  // 一节：标题行＋可折叠的内容；没有内容就只有标题行\n  function section(part, color, head, body, badge = '') {\n    if (!body) return `<div class=\"sec quiet\" style=\"--pc:${color}\"><div class=\"sec-h\">${part}<b>${head}</b>${badge}<span class=\"line\"></span></div></div>`;\n    const fold = folded().includes(part);\n    return `<div class=\"sec${fold ? ' fold' : ''}\" data-part=\"${part}\" style=\"--pc:${color}\">\n      <div class=\"sec-h\" role=\"button\" tabindex=\"0\" aria-expanded=\"${!fold}\">${part}<b>${head}</b>${badge}<span class=\"line\"></span><i class=\"chev\"></i></div>\n      <div class=\"sec-b\"><div>${body}</div></div></div>`;\n  }\n\n  // 灌注：当前可以超过最大，最多 1.5 倍；子宫没判时最大写 ?\n  function fill(v, prev) {\n    const cur = numOf(/([\\d.]+)\\s*\\//, v) ?? 0, max = numOf(/\\/\\s*([\\d.]+)/, v) ?? 0;\n    return `<span class=\"num mono\">${cur} / ${max || '?'} ml</span>${arrow(cur, prev, 'ml')}${bar(cur, max)}`;\n  }\n  const filled = v => v && !/^\\s*0\\s*\\//.test(v);\n  function nextLine(v) {\n    const s = segs(v); if (!s.length) return '';\n    const head = s[0].replace(/^→\\s*/, ''), i = head.search(/[：:]/);\n    const lab = i < 0 ? '下一级' : head.slice(0, i);\n    return `<div class=\"next\"><span class=\"r\">${s.slice(1).map(x => tag(x, /难/.test(x) ? 'hi' : '', '难度')).join('')}</span><em>${/解锁/.test(lab) ? '🔓 ' : ''}${esc(lab)}</em>${esc(i < 0 ? head : head.slice(i + 1))}</div>`;\n  }\n\n  const GATE_TIPS = {\n      \"未适应\": \"喉口还在抗拒，得抵着喉口稳住、不退开地慢慢磨几回；被硬压反而往回缩。\",\n      \"适应够了\": \"这一场喉口已经磨够了，进不进还要看肯不肯配合、肉棒够不够长。\",\n      \"已过喉口\": \"这一场已经过过喉口，退出来再往里送能直接进，不用重磨。\"\n  };\n  function ringGate(v, stage) {\n    const ad = v.match(/适应\\s*(\\d+)\\s*\\/\\s*(\\d+)/);\n    const [text, key, cls] = /已过/.test(v) ? ['已过环', '已过', 'max']\n      : ad && stage < 3 && +ad[1] < +ad[2] ? [`未适应 ${ad[1]}/${ad[2]}`, '未适应', ''] : [];\n    const hint = text && tip(key, '过环适应');\n    return text ? `<span class=\"tag${cls ? ' ' + cls : ''}\"${hint ? ` data-tip=\"${esc(hint)}\" data-k=\"${esc(text)}\"` : ''}>${text}</span>` : '';\n  }\n  const tagOf = (v, scope) => (v ? tag(v, '', scope) : '');\n  // 【臀上】印子｜干净或沾着 —— 半句：两格前面加小字，半句放在下面\n  const buttRow = v => { const [a, b] = note(v); return row('臀上', lbEach({ 臀上: a }, '臀上', (s, i) => tag(s, '', i === 0 ? '印子' : '')), b); };\n  const tipNoteRow = (k, v) => { const [a, b] = note(v); return row(k, tp(a, k), b); };\n  function throatGate(throat, stage) {\n    const ad = throat.match(/适应\\s*(\\d+)\\s*\\/\\s*(\\d+)/);\n    const [text, key, cls] = /已过/.test(throat) ? ['已过喉口', '已过喉口', 'max']\n      : stage !== 3 || !ad ? []\n      : +ad[1] < +ad[2] ? [`未适应 ${ad[1]}/${ad[2]}`, '未适应', ''] : ['适应够了', '适应够了', 'hi'];\n    return text ? `<span class=\"tag${cls ? ' ' + cls : ''}\" data-tip=\"${esc(GATE_TIPS[key])}\">${text}</span>` : '';\n  }\n\n  const mqValid = v => v && !/^\\s*(?:无|未知[🔒]?|—|-)\\s*$/.test(v);\n  const mqTags = v => String(v ?? '').split(/[｜|+＋、，,]+/).map(x => x.trim()).filter(x => x && !/^(?:无|未知[🔒]?|—|-)$/.test(x)).map(s => tag(s, 'hi')).join('');\n  function computeNextWomb(m, p) {\n    const st = p.womb ?? 0, u = String(m['子宫'] ?? '');\n    const rawDiff = /未知/.test(u) || !u ? '?' : u.includes('宫颈低垂') ? '易' : u.includes('宫口朝前') ? '中' : u.includes('宫口朝后') ? '难' : u.includes('宫颈高悬') ? '极难' : '?'; const _dMap = { 极难: '难', 难: '中', 中: '易', 易: '易' }; const diff = String(m['开宫'] ?? '').includes('开过很多次') && _dMap[rawDiff] ? _dMap[rawDiff] : rawDiff;\n    if (st >= 6) return '→ 解锁：需她身体放松缓过来';\n    if (st === 5) return `→ 锁宫：宫内再高潮一次或宫内射精｜${diff}`;\n    if (u.includes('天生松软')) return `→ 入宫：天生松软，顺着往里压即可直入｜${diff}`;\n    if (st === 0) {\n      if (u.includes('死紧') && /卡关[级：:\\s]*软化/.test(u)) return `→ 软化：动情泡不软，愉悦过 50% 后抵着宫口久磨两次｜${diff}`;\n      if (u.includes('金石')) return `→ 软化：抵着宫口愉悦过 50%，并多要一次高潮或久磨｜${diff}`;\n      return (m['灌注'] && !/^\\s*0/.test(m['灌注']) && u.includes('余醺')) ? `→ 软化：余醺生效，抵着宫口即可软化（不用等50%）｜${diff}` : `→ 软化：抵着宫口时愉悦过 50%｜${diff}`;\n    }\n    if (st === 4) {\n      if (u.includes('死紧') && /卡关[级：:\\s]*入宫/.test(u)) return `→ 入宫：卡入后停着满一轮，等高潮过后彻底放松｜${diff}`;\n      if (u.includes('重瓣')) return `→ 入宫：需分三层施压撑开｜${diff}`;\n      if (u.includes('瓮城')) return `→ 入宫：先过外口，再高潮或施压过内口｜${diff}`;\n      if (u.includes('纳川')) return `→ 入宫：慢慢压放松进去，或高潮时直接被吸进去｜${diff}`;\n      return `→ 入宫：不要高潮，慢慢压在她放松的那一下进去｜${diff}`;\n    }\n    const target = st === 1 ? '微张' : st === 2 ? '回应' : '卡入';\n    if (st === 2 && u.includes('雀啄')) return `→ 回应：雀啄特质无需高潮，抵着即动｜${diff}`;\n    if (st === 1 && u.includes('死紧') && /卡关[级：:\\s]*微张/.test(u)) return `→ 微张：只有顶压宫口高潮算数，且比难度多一次｜${diff}`;\n    if (st === 2 && u.includes('死紧') && /卡关[级：:\\s]*卡入/.test(u)) return `→ 卡入：先对准稳住满一轮，再高潮且没在躲｜${diff}`;\n    let req = diff === '易' ? '一次高潮或久磨' : diff === '中' ? '一次高潮' : diff === '难' ? '一次高潮＋一次久磨' : diff === '极难' ? '顶压宫口两次高潮' : '按宫位定高潮次数';\n    if (st === 1 && u.includes('金石')) req += '（金石多要一次）';\n    if (u.includes('润物')) req += '，久磨可代高潮';\n    if (u.includes('醴泉')) req += '，撞击可代久磨';\n    if (st === 3) req += u.includes('纳川') ? '（纳川可直接吸进）' : (u.includes('沉璧') ? '，需对准（动情后按低垂对准）且没在躲' : '，需对准且她没在躲');\n    if (u.includes('惊鸿')) req += '（惊鸿：猛撞退两级）';\n    if (u.includes('走珠')) req += '（走珠：快顶易滑开）';\n    return `→ ${target}：${req}｜${diff}`;\n  }\n  function computeNextMouth(m, p) {\n    const st = p.mouth ?? 0, k = String(m['口'] ?? ''), j = String(m['口技'] ?? ''), t = String(m['喉'] ?? '');\n    const ad = t.match(/适应\\s*(\\d+)\\s*\\/\\s*(\\d+)/);\n    const refl = k.includes('反射强') ? '约需 3 轮' : k.includes('反射中') ? '约需 2 轮' : k.includes('反射弱') ? '约需 1 轮' : '';\n    if (st >= 5) return '→ 齐根：已达最深，留意下巴与憋气轮数';\n    if (st === 4) return '→ 齐根：需她肯，喉内每 5cm 一步往下吞（超 21cm 停食道口）';\n    if (st === 3) {\n      const need = ad ? `（适应 ${ad[1]}/${ad[2]}）` : (refl ? `（${refl}）` : '');\n      return `→ 入喉：需她肯，抵喉稳住停满一轮攒适应${need}，硬压会减半`;\n    }\n    if (st === 2) return '→ 抵喉：够 8cm 且她肯配合即可抵喉';\n    if (st === 1) return '→ 满口：往深含顶到上颚与舌根';\n    return '→ 含住：张嘴含入龟头';\n  }\n  function computeNextAnus(m, p) {\n    const st = p.anus ?? 0, q = String(m['清理'] ?? ''), t = String(m['后穴'] ?? '');\n    const ad = t.match(/适应\\s*(\\d+)\\s*\\/\\s*(\\d+)/);\n    if (st >= 6) return '→ 过弯：已过弯道，再进约 5cm 到底，拔出需慢';\n    if (st === 5) return '→ 过弯：需她肯、稳着抵满一轮并整个人松下来（猛顶退回 4）';\n    if (st === 4) return '→ 抵弯：继续深入至约 15cm 弯处';\n    if (st === 3) return '→ 入里：过了环往里送即入里，快进胀感更强';\n    if (st === 2) {\n      const cl = /已清理/.test(q) ? '已清理' : '需先专门清理（未清理禁过环）';\n      const need = ad ? `适应 ${ad[1]}/${ad[2]}` : '稳抵入口攒适应';\n      return `→ 过环：需她肯＋${cl}＋润滑够，${need}`;\n    }\n    if (st === 1) return '→ 容指：润滑够且她肯配合（心 0/1 默认不肯）';\n    return '→ 揉松：外面揉着抵着、有润滑，等她放松';\n  }\n  const FULL = {\n    子宫(m, p, pv) {\n      const gk = String(m['子宫'] ?? '').match(/卡关[级：:\\s]*(紧闭|软化|微张|回应|吮吸|卡入|入宫)/);\n      const L = ladder('子宫', m, gk ? LADDERS.子宫.stages.indexOf(gk[1] === '吮吸' ? '回应' : gk[1]) : -1);\n      return section('子宫', L.color, L.head + arrow(p.womb, pv.womb, '级'), L.html + (L.note ? `<div class=\"note\">${esc(L.note)}</div>` : '') + nextLine(computeNextWomb(m, p))\n        + (() => {\n        const dsAll = segs(m['深浅']);\n        const depthIdx = dsAll.findIndex(s => /cm/i.test(s));\n        const depthSeg = depthIdx >= 0 ? dsAll[depthIdx] : '';\n        const ds = depthIdx >= 0 ? dsAll.filter((_, i) => i !== depthIdx) : dsAll;\n        const dl = ds.length === 3 ? ['重力', '顶到', '小腹'] : LABELS.深浅;\n        const cmArrow = arrow(p.cm, pv.cm, 'cm');\n        const mqHtml = mqValid(m['子宫名器']) ? `<div style=\"margin-top:2px\"><span class=\"lb\"><em>名器</em>${mqTags(m['子宫名器'])}</span></div>` : '';\n        const cmHtml = depthSeg && segs(m['小穴']).length < 2 ? tag(depthSeg) : '';\n        const xueHtml = `<span style=\"white-space:nowrap\">${lbPlain(m, '小穴')}${cmHtml}${cmArrow}</span>${mqHtml}`;\n        const zgRow = row('子宫', (() => { const us = segs(m['子宫']); const hasDiff = us.length >= 2 && /^(?:易|中|难|极难)$/.test(us[1].replace(/（新）|\\(新\\)/g, '').trim()); const ul = hasDiff ? ['宫位', '难度', '大小', '松紧', '特质'] : LABELS.子宫; return labeled(m['子宫'], ul, (s, i) => multi(s, hasDiff && i === 1 ? '难度' : undefined), us) ?? tags(m['子宫']); })());\n        const sqRow = ds.length ? row('深浅', labeled(ds.join('｜'), dl, (s, i) => tag(s, /被顶大|抵死|顶推/.test(s) ? 'hi' : '', i === dl.length - 1 ? '小腹' : ''), ds) ?? ds.map(s => tag(s, /被顶大|抵死|顶推/.test(s) ? 'hi' : '')).join('')) : '';\n        const gzRow = m['灌注'] ? row('灌注', fill(m['灌注'], pv.semen), note(m['灌注'])[1]) : '';\n        return `<table>${row('小穴', xueHtml)}${zgRow}${sqRow}${gzRow}`;\n      })() + `${row('开宫', tp(m['开宫'], '开宫经历'))}</table>`);\n    },\n    口部(m, p, pv) {\n      const L = ladder('口部', m);\n      const air = String(m['气'] ?? '').match(/(\\d+)\\s*\\/\\s*(\\d+)/);\n      return section('口部', L.color, L.head + arrow(p.mouth, pv.mouth, '级'), L.html + (L.note ? `<div class=\"note\">${esc(L.note)}</div>` : '') + nextLine(computeNextMouth(m, p))\n        + `<table>${row('口', lbTags(m, '口'))}\n        ${row('气', air ? dots(+air[1], +air[2]) + `<span class=\"dim\">还剩 ${air[1]} 轮</span>` : esc(m['气']))}${row('下巴', stateTag('下巴', m['下巴']))}\n        ${row('含深', lbEach(m, '含深', s => tag(s, '', '含深')))}${(([a, b]) => row('嘴里', tp(a), b))(note(m['嘴里']))}${row('口技', tp(m['口技'], '口技'))}</table>`, throatGate(note(m['喉'])[0], p.mouth));\n    },\n    足部(m) {\n      const i = Math.max(0, STATES.脚累.indexOf(m['脚累']));\n      return section('足部', shade(i / 2 * 5 / 6), stateTag('脚累', m['脚累']), `<table>${row('脚', lbTags(m, '脚'))}${noteRow('穿着', m['穿着'])}\n        ${noteRow('脚上', m['脚上'])}${row('足技', tp(m['足技'], '足技'))}</table>`);\n    },\n    胸部(m) {\n      const nip = note(m['乳头']), i = Math.max(0, STATES.乳头.indexOf(nip[0]));\n      const cSegs = segs(m['胸']);\n      let chestHtml, nipSens = '';\n      if (cSegs.length === 6) {\n        const clean = (s, lbl) => s.replace(new RegExp(`^${lbl}[：:]\\\\s*`), '');\n        const idx = [0, 1, 2, 3, 5];\n        chestHtml = idx.map(k => { const t = multi(clean(cSegs[k], LABELS.胸[k])); return t ? `<span class=\"lb\"><em>${LABELS.胸[k]}</em>${t}</span>` : ''; }).join('');\n        const ns = clean(cSegs[4], '乳头');\n        if (ns) nipSens = `<span class=\"lb\"><em>敏感度</em>${multi(ns, '乳头')}</span>`;\n      } else {\n        chestHtml = lbTags(m, '胸');\n      }\n      const nipHtml = nipSens + (nip[0] ? stateTag('乳头', nip[0]) : '');\n      return section('胸部', m['乳交'] && !m['乳交'].includes('没做过') ? shade(i / 2 * 5 / 6) : shade(0), esc(m['乳交'] || '—'),\n        `<table>${row('胸', chestHtml)}${row('乳头', nipHtml, nip[1])}${noteRow('胸上', m['胸上'])}${row('乳交', tp(m['乳交'], '乳交'))}</table>`);\n    },\n    臀部(m, p, pv) {\n      const L = ladder('臀部', m);\n      return section('臀部', L.color, L.head + arrow(p.anus, pv.anus, '级'), L.html + (L.note ? `<div class=\"note\">${esc(L.note)}</div>` : '') + nextLine(computeNextAnus(m, p))\n        + `<table>${row('臀', lbTags(m, '臀'))}${m['印子'] ? row('印子', tagOf(m['印子'], '印子')) + (m['臀上'] ? noteRow('臀上', m['臀上']) : '') : buttRow(m['臀上'])}${row('清理', tagOf(m['清理'], '清理'))}\n        ${row('后深', lbPlain(m, '后深'))}${tipNoteRow('后穴里', m['后穴里'])}${row('后穴经历', tp(m['后穴经历'], '后穴经历'))}${row('臀交', tp(m['臀交'], '臀交'))}</table>`,\n        ringGate(note(m['后穴'])[0], p.anus));\n    },\n  };\n  // 日常行：标题写经历，下面只留会变的；天生的几栏只给模型看\n  const DAILY = {\n    子宫: (m, p, pv) => section('子宫', shade(0), esc(m['开宫'] || '—'), filled(m['灌注']) ? `<table>${row('灌注', fill(m['灌注'], pv.semen))}</table>` : '', mqValid(m['子宫名器']) ? mqTags(m['子宫名器']) : ''),\n    口部: m => section('口部', shade(0), esc(m['口技'] || '—'), m['余味'] && !/^\\s*已平复\\s*$/.test(m['余味']) ? `<table>${row('余味', esc(m['余味']))}</table>` : ''),\n    足部: m => section('足部', shade(0), esc(m['足技'] || '—'), m['穿着'] ? `<table>${noteRow('穿着', m['穿着'])}</table>` : ''),\n    // 乳头软着不占地方，挺了、肿了才列出来\n    胸部: m => { const n = note(m['乳头'])[0]; return section('胸部', shade(0), esc(m['乳交'] || '—'), n && n !== '软' ? `<table>${row('乳头', stateTag('乳头', n))}</table>` : ''); },\n    // 印子没了、表面干净、未清理、后穴里空的都不列（清理中、已清理照列）\n    臀部: m => {\n      const rows = (m['印子'] ? (m['印子'] !== '无' ? row('印子', tagOf(m['印子'], '印子')) : '') + (m['臀上'] && !/^\\s*干净/.test(m['臀上']) ? noteRow('臀上', m['臀上']) : '') : (note(m['臀上'])[0] && !(/无/.test(note(m['臀上'])[0]) && /干净/.test(note(m['臀上'])[0])) ? buttRow(m['臀上']) : ''))\n        + (/清理过|已清理|清理中/.test(m['清理'] ?? '') ? row('清理', tagOf(m['清理'], '清理')) : '')\n        + (m['后穴里'] && !/^\\s*空/.test(m['后穴里']) ? tipNoteRow('后穴里', m['后穴里']) : '');\n      return section('臀部', shade(0), esc(m['后穴经历'] || '—'), rows ? `<table>${rows}</table>` : '');\n    },\n  };\n  const physioSec = m => {\n    if (!m['生理周期'] && !m['受孕率'] && !m['生理近况'] && !m['生理追溯']) return '';\n    const cyc = m['生理周期'] || '监测中', dm = cyc.match(/Day\\s*(\\d+)/i), dn = dm ? +dm[1] : null, phase = dn == null ? '' : dn <= 5 ? '月经期' : dn <= 13 ? '卵泡期' : dn <= 15 ? '排卵期' : '黄体期', cycDisp = (!cyc.includes('｜') && !cyc.includes('|') && phase) ? `${phase}｜${cyc}` : cyc;\n    const hot = /孕期|已受孕|孕\\d|排卵/.test(cycDisp + (m['受孕率'] || ''));\n    const rows = (m['受孕率'] ? row('受孕率', esc(m['受孕率'])) : '')\n      + (m['生理近况'] ? row('近况', esc(m['生理近况'])) : '') + (m['生理追溯'] && m['生理追溯'] !== '无' ? row('追溯', esc(m['生理追溯'])) : '');\n    return section('生理', hot ? shade(.75) : shade(.25), esc(cycDisp), rows ? `<table>${rows}</table>` : '', m['受孕率'] ? `<span class=\"dim\">${esc(m['受孕率'])}</span>` : '');\n  };\n  const parts = (p, pv) => PARTS.map(P => {\n    if (!p.partHas?.[P.name]) return '';\n    const useFull = p.partFull?.[P.name] || pv?.partFull?.[P.name];\n    return useFull ? FULL[P.name](p.m, p, pv) : DAILY[P.name](p.m, p, pv);\n  }).join('') + physioSec(p.m);\n\n  function common(m) {\n    const joy = numOf(/(\\d+)\\s*%/, m['愉悦']) ?? 0, climax = numOf(/高潮\\s*(\\d+)/, m['愉悦']) ?? 0, edge = numOf(/寸止\\s*(\\d+)/, m['愉悦']);\n    return `<table>${row('姿势', blk(lbPlain(m, '姿势')))}${row('衣着', blk(lbPlain(m, '衣着')))}\n      ${row('愉悦', `<span class=\"num mono\">${joy}%</span><span class=\"dim\" style=\"margin-left:10px\">本场高潮</span><span class=\"tally\" title=\"${climax} 次\">${tally(climax)}</span>`\n        + `${edge ? `<span class=\"dim\" style=\"margin-left:10px\">寸止 ${edge} 次</span>` : ''}${bar(joy, 100, ' mid')}`)}</table>`;\n  }\n\n  // 【她】的一项：（新）画成小标记，未揭晓写“未知”\n  // 【她】第 2～5 项：前面加小字说是什么；有说明的点开看\n  const TRAIT_LABELS = ['体型', '性格', '体质', '见识'];\n  const trait = (s, i) => {\n    const v = /未知/.test(s) ? '未知' : s.replace(/（新）|\\(新\\)/g, '').trim(), hint = tip(v, i === 2 ? '高潮难易' : '');\n    return `<span><em>${TRAIT_LABELS[i]}</em><span${hint ? ` data-tip=\"${esc(hint)}\"` : ''}>${esc(v)}</span>${/（新）|\\(新\\)/.test(s) ? '<i class=\"nw\">新</i>' : ''}</span>`;\n  };\n\n  // pv：她上一楼的记录，用来画箭头；floor：这张卡来自第几楼\n  function card(p, pv = {}, floor = -1) {\n    const m = p.m, heart = note(m['心']), t = heart[0].match(/(\\d+)\\s*([^\\s（(—-]*)/);\n    const justEnded = p.daily && pv && pv.daily === false;\n    const showDaily = p.daily && !justEnded;\n    const wWord = t ? t[2] : (heart[0] ? heart[0].slice(0, 4) : '');\n    const stamp = p.daily ? '<div class=\"stamp\"><span class=\"w\">日常</span></div>'\n      : `<div class=\"stamp\" title=\"心之刻度\"${wWord && tip(wWord) ? ` data-tip=\"${esc(tip(wWord))}\" data-k=\"${esc(wWord)}\"` : ''}>${t ? `<span class=\"n mono\">${t[1]}</span>` : ''}<span class=\"w\">${esc(wWord || '?')}</span></div>`;\n    const body = note(m['身体']), learned = String(body[0] ?? '').split(/[｜|+＋、，,]+/).map(x => x.trim()).filter(s => s && s !== '无');\n    const showAfterglow = (() => {\n      if (!showDaily) return false;\n      const hs = history(p.name).filter(e => e.floor <= floor);\n      let lastIdx = -1;\n      for (let i = 0; i < hs.length; i++) {\n        const curY = hs[i].p.m['余韵'] || '';\n        const prevY = i > 0 ? (hs[i - 1].p.m['余韵'] || '') : '';\n        if (!hs[i].p.daily || (curY && !/^\\s*已平复\\s*$/.test(curY) && curY !== prevY)) lastIdx = i;\n      }\n      if (lastIdx < 0) return false;\n      return (hs.length - 1 - lastIdx) < 2;\n    })();\n    const topTable = showDaily ? (showAfterglow ? `<table>${row('余韵', esc(m['余韵'] || '已平复'))}</table>` : '') : common(m);\n    return `<div class=\"card\"><div class=\"who\"><div class=\"id\">${floor >= 0 ? `<div class=\"fl\">第 ${floor} 楼</div>` : ''}<h2>${esc(p.name)}</h2>\n      <div class=\"traits\">${p.traits.slice(0, 4).map(trait).join('')}</div></div>${stamp}</div>\n      ${topTable}${parts(p, pv)}\n      <div class=\"split\"><div><span class=\"t\">身体已学会</span><b>${learned.map(s => `<span class=\"lr\">${esc(s.replace(/（新）|\\(新\\)/g, '').trim())}${/（新）|\\(新\\)/.test(s) ? '<i class=\"nw\">新</i>' : ''}</span>`).join('') || '<span class=\"dim\">—</span>'}</b>${body[1] ? `<br>${esc(body[1])}` : ''}</div>\n        <div><span class=\"t\">心仍说${arrow(p.tier, pv.tier)}</span>${heart[1] ? esc(heart[1]) : (heart[0] ? `<span class=\"tier\">${esc(heart[0])}</span>` : '<span class=\"dim\">—</span>')}</div></div>\n      ${m['未说出口'] ? `<div class=\"secret\"><span class=\"t\">未说出口 · 点开</span><span class=\"v\">${esc(m['未说出口'])}</span></div>` : ''}</div>`;\n  }\n\n  // —— 聊天记录与 MVU 变量读取\n  function chat() { try { return host.chat() || []; } catch (e) { return []; } }\n  const textOf = msg => (msg && msg.mes) || '';\n  function statAt(i) { try { return host && host.getStat ? host.getStat(i) : null; } catch (e) { return null; } }\n  function recordsAt(i) { return parseMvu(statAt(i)); }\n  // 同一个人：去空白后相同，或一个包含另一个（模型有时写全名、有时只写名）\n  const same = (a, b) => { a = norm(a); b = norm(b); return a === b || (a.length > 1 && b.length > 1 && (a.includes(b) || b.includes(a))); };\n  // 某人每一楼的记录，从早到晚；同一楼只取她的第一块\n  function history(name) {\n    const out = [];\n    chat().forEach((msg, i) => {\n      if (msg && msg.is_user) return;\n      const hit = recordsAt(i).find(p => same(p.name, name));\n      if (hit) out.push({ floor: i, p: hit });\n    });\n    return out;\n  }\n  // 最新一条带 MVU 变量（或旧版状态栏）的楼层\n  function latestFloor() {\n    const c = chat();\n    for (let i = c.length - 1; i >= 0; i--) {\n      if (c[i] && c[i].is_user) continue;\n      if (recordsAt(i).length) return i;\n    }\n    return -1;\n  }\n  const prevOf = (name, floor) => { let pv = {}; if (floor >= 0) history(name).forEach(e => { if (e.floor < floor) pv = e.p; }); return pv; };\n\n  // 过往：折线画心之刻度（所有人都有），表里列各部位走到哪\n  function spark(hs, sel) {\n    const w = Math.max(240, q('bd').clientWidth - 30), h = 64, pad = 10, n = hs.length;\n    const x = i => (n < 2 ? w / 2 : pad + i * (w - pad * 2) / (n - 1)), y = s => h - 8 - s * (h - 18) / 5;\n    let g = '';\n    for (let s = 0; s <= 5; s++) g += `<line x1=\"0\" x2=\"${w}\" y1=\"${y(s)}\" y2=\"${y(s)}\" stroke=\"var(--faint)\"/>`;\n    const pts = hs.map((e, i) => ({ x: x(i), y: y(e.p.tier ?? 0), e }));\n    g += `<polyline fill=\"none\" stroke=\"var(--acc)\" stroke-width=\"1.5\" points=\"${pts.map(o => o.x + ',' + o.y).join(' ')}\"/>`;\n    g += pts.map(o => `<circle cx=\"${o.x}\" cy=\"${o.y}\" r=\"${o.e.floor === sel ? 5 : 3.2}\" fill=\"${o.e.p.daily ? 'var(--muted)' : 'var(--acc)'}\" stroke=\"var(--sheet)\" data-f=\"${o.e.floor}\" style=\"cursor:pointer\"><title>第 ${o.e.floor} 楼 · 心 ${o.e.p.tier ?? '?'}</title></circle>`).join('');\n    return `<svg class=\"spark\" viewBox=\"0 0 ${w} ${h}\" role=\"img\" aria-label=\"心之刻度随楼层变化\">${g}</svg>`;\n  }\n  function histView() {\n    const hs = history(active);\n    if (!hs.length) return '<div class=\"empty\">读不到聊天记录（需要酒馆助手），或她还没有记录</div>';\n    if (!hs.some(e => e.floor === histSel)) histSel = hs[hs.length - 1].floor;\n    const k = hs.findIndex(e => e.floor === histSel);\n    const cell = v => `<td class=\"mono\">${v ?? '—'}</td>`;\n    const rows = hs.map(e => `<tr data-f=\"${e.floor}\"${e.floor === histSel ? ' class=\"sel\"' : ''}>${cell(e.floor)}${cell(e.p.tier)}${e.p.daily ? '<td class=\"dim\">日常</td>' : cell(e.p.joy + '%')}${cell(e.p.womb != null ? e.p.womb + '/6' : null)}${cell(e.p.mouth != null ? e.p.mouth + '/5' : null)}${cell(e.p.anus != null ? e.p.anus + '/6' : null)}${cell(e.p.semen)}</tr>`).reverse().join('');\n    return `<div class=\"hbar\"><span class=\"dim\">${esc(active)} · ${hs.length} 楼有记录</span><span style=\"flex:1\"></span><span class=\"btn\" id=\"bBack\">回到本楼</span></div>${spark(hs, histSel)}\n      <div class=\"hwrap\"><table class=\"hist\"><tr><th>楼</th><th>心</th><th>愉悦</th><th>子宫</th><th>口部</th><th>后穴</th><th>灌注</th></tr>${rows}</table></div>\n      ${card(hs[k].p, k > 0 ? hs[k - 1].p : {}, histSel)}`;\n  }\n\n  let floor = -1, ps = [];\n  function reload() { floor = host && host.floor != null ? host.floor : latestFloor(); ps = floor < 0 ? [] : recordsAt(floor); }\n  let active = null, view = 'now', histSel = null;\n  function render() {\n    const bd = q('bd');\n    q('bEdit').style.display = 'none';\n    if (!ps.length) { bd.innerHTML = '<div class=\"empty\">还没有状态栏</div>'; return; }\n    if (!ps.some(p => p.name === active)) active = ps.some(p => p.name === get('who', '')) ? get('who', '') : ps[0].name;\n    const cur = ps.find(p => p.name === active);\n    const showDaily = cur.daily;\n    lg.style.setProperty('--acc', showDaily ? 'var(--seal)' : shade(.5));\n    // 顶栏写当前看的是谁、心之刻度到哪\n    const hRaw = note(cur.m['心'])[0], hWord = hRaw.match(/\\d+\\s*([^\\s（(—-]+)/)?.[1] || hRaw;\n    const level = showDaily ? '日常' : hWord;\n    q('hds').innerHTML = `<b>${esc(cur.name)}</b><span>${esc(level)}</span>`;\n    q('bHist').classList.toggle('on', view === 'hist');\n    const tabs = ps.length < 2 ? '' : `<div class=\"tabs\">${ps.map(p =>\n      `<div class=\"tab${p.name === active ? ' on' : ''}\" data-n=\"${esc(p.name)}\"><b>${esc(p.name)}</b><small>${p.daily ? '日常' : '亲密'}</small></div>`).join('')}</div>`;\n    let body;\n    if (view === 'hist') body = histView();\n    else body = card(cur, prevOf(active, floor), floor);\n    bd.innerHTML = tabs + body;\n    // 修改的是眼前这张卡那一楼：现在看的是最新一楼，翻过往时是选中的那一楼\n    const ef = view === 'hist' ? histSel : floor;\n    if (ef != null && ef >= 0) { q('bEdit').dataset.f = ef; q('bEdit').style.display = ''; }\n    bind(bd);\n  }\n\n  function bind(bd) {\n    bd.querySelectorAll('.tab').forEach(t => { t.onclick = () => { active = t.dataset.n; put('who', active); histSel = null; render(); }; });\n    bd.querySelectorAll('.sec-h[role=button]').forEach(h => {\n      const toggle = () => {\n        const sec = h.parentNode, fold = sec.classList.toggle('fold');\n        h.setAttribute('aria-expanded', !fold);\n        const list = folded().filter(x => x !== sec.dataset.part);\n        put('fold', JSON.stringify(fold ? [...list, sec.dataset.part] : list));\n      };\n      h.onclick = toggle;\n      h.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };\n    });\n    bd.querySelectorAll('[data-tip]').forEach(t => {\n      t.onclick = e => {\n        e.stopPropagation();\n        // 节标题上的标签（适应）没有所在的格子，说明放在这一节内容的最上面；【她】那几项放在名字那一块下面\n        const cell = t.closest('td, .next, .who'), secEl = t.closest('.sec'), inHead = !cell, key = t.dataset.k ?? t.textContent;\n        const tipHost = cell ?? secEl?.querySelector('.sec-b > div') ?? secEl;\n        if (!tipHost) return;\n        let box = tipHost.querySelector(':scope > .tipbox');\n        if (box && box.dataset.k === key) { box.remove(); return; }\n        if (!box) { box = document.createElement('div'); box.className = 'tipbox'; (inHead && tipHost !== secEl) ? tipHost.prepend(box) : tipHost.appendChild(box); }\n        box.dataset.k = key;\n        box.textContent = `${key}：${t.dataset.tip}`;\n      };\n    });\n    bd.querySelectorAll('.secret').forEach(s => { s.onclick = () => s.classList.toggle('show'); });\n    bd.querySelectorAll('[data-f]').forEach(r => { r.onclick = () => { histSel = +r.dataset.f; render(); }; });\n    if (q('bBack')) q('bBack').onclick = () => { view = 'now'; render(); };\n  }\n\n  // —— 修改某一楼的 MVU 变量（或旧版状态栏），存回原楼层\n  let edit = null;\n  const ED_SECS = [\n    ['基础状态', null, ['模式', '她', '姿势', '衣着', '愉悦', '余韵', '心', '未说出口']],\n    ['子宫', '子宫', ['模式', '小穴', '名器', '宫口', '深浅', '子宫', '灌注', '开宫']],\n    ['口部', '口部', ['模式', '口', '喉', '含深', '状态', '气', '下巴', '嘴里', '余味', '口技']],\n    ['足部', '足部', ['模式', '脚', '穿着', '状态', '脚累', '脚上', '足技']],\n    ['胸部', '胸部', ['模式', '胸', '乳头', '胸上', '乳交']],\n    ['臀部', '臀部', ['模式', '臀', '印子', '臀上', '清理', '后穴', '后深', '后穴里', '后穴经历', '臀交']],\n    ['生理', '生理', ['周期', '受孕率', '近况', '追溯']],\n  ];\n  const mvuSet = (obj, k, val) => {\n    if (!obj || typeof obj !== 'object') return;\n    if (Array.isArray(obj[k])) obj[k][0] = val;\n    else obj[k] = val;\n  };\n  function renderEditForm() {\n    if (!edit || edit.mode !== 'mvu') return;\n    const sd = edit.data, rolesObj = sd.角色 && typeof sd.角色 === 'object' ? (Array.isArray(sd.角色) ? sd.角色[0] : sd.角色) : null;\n    const keys = rolesObj ? Object.keys(rolesObj).filter(k => !k.startsWith('$') && rolesObj[k] && typeof rolesObj[k] === 'object') : [];\n    const sel = q('edRole');\n    if (keys.length > 1) {\n      sel.style.display = '';\n      sel.innerHTML = keys.map(k => `<option value=\"${esc(k)}\"${k === edit.roleKey ? ' selected' : ''}>${esc((mvuVal(rolesObj[k]?.她).split(/[｜|]/)[0] || k))}</option>`).join('');\n    } else {\n      sel.style.display = 'none';\n    }\n    if (!edit.roleKey || !keys.includes(edit.roleKey)) edit.roleKey = keys[0] || '';\n    const r = rolesObj?.[edit.roleKey];\n    const ro = Array.isArray(r) ? r[0] : r;\n    let html = `<div class=\"ed-sec\"><div class=\"ed-field\"><label>肉棒（全局）</label><input data-global=\"肉棒\" value=\"${esc(mvuVal(sd.肉棒))}\"></div></div>`;\n    if (ro && typeof ro === 'object') {\n      html += ED_SECS.map(([title, secKey, fields], idx) => {\n        const tgt = secKey ? (Array.isArray(ro[secKey]) ? ro[secKey][0] : ro[secKey]) : ro;\n        if (!tgt || typeof tgt !== 'object') return '';\n        const isSex = mvuVal(tgt.模式) === '性爱'; const inputs = fields.filter(f => f in tgt || (idx === 0 && (isSex || !['姿势', '衣着', '愉悦'].includes(f)))).map(f => {\n          const val = mvuVal(tgt[f]);\n          if (f === '模式') {\n            const opts = ['日常', '性爱'];\n            if (val && !opts.includes(val)) opts.unshift(val);\n            return `<div class=\"ed-field\"><label>${esc(f)}</label><select data-sec=\"${secKey || ''}\" data-field=\"${esc(f)}\">${opts.map(o => `<option value=\"${esc(o)}\"${o === val ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`;\n          }\n          return `<div class=\"ed-field\"><label>${esc(f)}</label><input data-sec=\"${secKey || ''}\" data-field=\"${esc(f)}\" value=\"${esc(val)}\"></div>`;\n        }).join('');\n        return `<details class=\"ed-sec\"${idx === 0 ? ' open' : ''}><summary>${esc(title)}</summary><div class=\"ed-grid\">${inputs}</div></details>`;\n      }).join('');\n    }\n    q('edForm').innerHTML = html;\n  }\n  function syncFormToData() {\n    if (!edit || edit.mode !== 'mvu' || !edit.data) return;\n    const sd = edit.data, rolesObj = sd.角色 && typeof sd.角色 === 'object' ? (Array.isArray(sd.角色) ? sd.角色[0] : sd.角色) : null;\n    const r = rolesObj?.[edit.roleKey], ro = Array.isArray(r) ? r[0] : r;\n    q('edForm').querySelectorAll('input, select').forEach(inp => {\n      if (inp.dataset.global) mvuSet(sd, inp.dataset.global, inp.value);\n      else if (ro) {\n        const sec = inp.dataset.sec;\n        const tgt = sec ? (Array.isArray(ro[sec]) ? ro[sec][0] : ro[sec]) : ro;\n        if (tgt && typeof tgt === 'object') mvuSet(tgt, inp.dataset.field, inp.value);\n      }\n    });\n    q('ed').value = JSON.stringify(sd, null, 2);\n  }\n  function setEditView(rawJson) {\n    edit.rawJson = rawJson;\n    q('ed').style.display = rawJson ? '' : 'none';\n    q('edForm').style.display = rawJson ? 'none' : '';\n    q('edRole').style.display = (!rawJson && q('edRole').options.length > 1) ? '' : 'none';\n    q('bEdMode').textContent = rawJson ? '表单编辑' : 'JSON 原文';\n    q('bEdMode').classList.toggle('on', rawJson);\n  }\n  function openEdit(i) {\n    const sd = statAt(i);\n    if (sd && host && host.saveStat) {\n      const cloned = JSON.parse(JSON.stringify(sd));\n      const raw = JSON.stringify(cloned, null, 2);\n      const rolesObj = cloned.角色 && typeof cloned.角色 === 'object' ? (Array.isArray(cloned.角色) ? cloned.角色[0] : cloned.角色) : null;\n      const keys = rolesObj ? Object.keys(rolesObj).filter(k => !k.startsWith('$')) : [];\n      const curKey = keys.find(k => (mvuVal(rolesObj[k]?.她).split(/[｜|]/)[0] || k) === active) || keys[0] || '';\n      edit = { floor: i, mode: 'mvu', block: raw, data: cloned, roleKey: curKey, rawJson: false };\n      q('ed').value = raw; q('mfl').textContent = `第 ${i} 楼 · MVU`; q('hint').textContent = '';\n      q('bEdMode').style.display = '';\n      renderEditForm();\n      setEditView(false);\n    } else {\n      q('mfl').textContent = `第 ${i} 楼 · 无变量`; q('hint').textContent = '这一楼没有 MVU 变量';\n      q('bEdMode').style.display = 'none'; q('edRole').style.display = 'none'; q('edForm').style.display = 'none'; q('ed').style.display = 'none';\n      edit = null;\n    }\n    q('modal').classList.add('on'); q('modal').setAttribute('aria-hidden', 'false');\n  }\n  function closeEdit() { q('modal').classList.remove('on'); q('modal').setAttribute('aria-hidden', 'true'); }\n  async function save() {\n    if (!edit) { q('hint').textContent = '找不到原楼层'; return; }\n    if (edit.mode === 'mvu') {\n      if (!edit.rawJson) syncFormToData();\n      const nv = q('ed').value.trim();\n      let parsed;\n      try { parsed = JSON.parse(nv); } catch (e) { q('hint').textContent = `JSON 格式错误：${e.message}`; return; }\n      try { await host.saveStat(edit.floor, parsed); } catch (e) { q('hint').textContent = `保存失败：${e.message}`; return; }\n      edit.block = JSON.stringify(parsed, null, 2);\n      edit.data = JSON.parse(edit.block);\n      renderEditForm();\n      q('hint').textContent = `已存回第 ${edit.floor} 楼变量`;\n      reload(); render();\n      return;\n    }\n\n  }\n\n  q('bEdit').onclick = () => openEdit(+q('bEdit').dataset.f);\n  q('bEdMode').onclick = () => {\n    if (!edit || edit.mode !== 'mvu') return;\n    if (!edit.rawJson) {\n      syncFormToData();\n      setEditView(true);\n    } else {\n      try { edit.data = JSON.parse(q('ed').value); } catch (e) { q('hint').textContent = `JSON 格式错误：${e.message}`; return; }\n      renderEditForm();\n      setEditView(false);\n    }\n  };\n  q('edRole').onchange = () => {\n    if (!edit || edit.mode !== 'mvu') return;\n    syncFormToData();\n    edit.roleKey = q('edRole').value;\n    renderEditForm();\n  };\n  q('bHist').onclick = () => { view = view === 'hist' ? 'now' : 'hist'; render(); };\n  q('bRevert').onclick = () => {\n    if (!edit) return;\n    q('ed').value = edit.block;\n    if (edit.mode === 'mvu') { edit.data = JSON.parse(edit.block); renderEditForm(); }\n  };\n  q('bClose').onclick = closeEdit;\n  q('bSave').onclick = save;\n  document.addEventListener('keydown', e => { if (e.key === 'Escape' && q('modal').classList.contains('on')) closeEdit(); });\n\n  // 小手机换纸/夜、聊天有变时调\n  window.setTheme = t => { lg.dataset.theme = t; render(); };\n  window.enter = () => { lg.classList.remove('enter'); void lg.offsetWidth; lg.classList.add('enter'); };\n  window.refresh = () => { reload(); render(); };\n  lg.dataset.theme = get('theme', 'paper');\n  if (host && host.inline) lg.classList.add('inline');\n  if (host && host.resize) new ResizeObserver(() => host.resize(lg.offsetHeight)).observe(lg);\n  reload(); render(); window.enter();\n})();\n</script>\n</body>\n</html>\n";
const PREG_HTML = "";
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
  // wrapBareRecords retired in MVU mode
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
    const cycRaw = _pv(so.周期), dm = cycRaw.match(/Day\s*(\d+)/i), dn = dm ? +dm[1] : null, autoPhase = dn == null ? '' : dn <= 5 ? '月经期' : dn <= 13 ? '卵泡期' : dn <= 15 ? '排卵期' : '黄体期'; if (!map['进度描述'] && cycRaw) map['进度描述'] = /孕/.test(cycRaw) ? cycRaw : (cycRaw.includes('｜') || !autoPhase ? cycRaw : `${autoPhase}｜${cycRaw}`);
    const pregHit = /孕期|已受孕|孕\d/.test(cycRaw + _pv(so.受孕率));
    if (!map['数据项一'] && _pv(so.周期)) {
      const cycParts = _pv(so.周期).split(/[｜|]/).map(s => s.trim());
      map['数据项一'] = pregHit ? `当前孕期｜${cycParts[1] || cycParts[0]}` : `当前阶段｜${cycParts[1] ? `${cycParts[0]}（${cycParts[1]}）` : (autoPhase ? `${autoPhase}（${cycRaw}）` : cycRaw)}`;
    }
    if (!map['数据项二'] && _pv(so.受孕率)) map['数据项二'] = pregHit ? `状态｜${_pv(so.受孕率)}` : `累计受孕率｜${_pv(so.受孕率)}`; if (!map['状态条二'] && _pv(so.追溯) && _pv(so.追溯) !== '无') map['状态条二'] = `📋｜高危追溯｜${_pv(so.追溯)}`;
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
    return mvu.length ? [{ floor, profiles: mvu, isMvu: true }] : [];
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

/* 孕期：与状态页统一纸本账册风格，--pc 是阶段印章色 */
.${ID}-preg{display:flex;flex-direction:column;padding:0;overflow:hidden}
.${ID}-pg-hd{display:flex;align-items:center;gap:8px;min-height:44px;padding:8px 14px;border-bottom:1px solid var(--bd);flex-shrink:0}
.${ID}-pg-s{flex:1;min-width:0;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${ID}-pg-s b{letter-spacing:.1em;margin-right:6px}.${ID}-pg-s span{color:var(--ac)}
.${ID}-pg-btn{all:unset;font-size:12px;color:var(--muted);border:1px solid var(--bd);background:var(--solid);padding:3px 12px;border-radius:6px;cursor:pointer;white-space:nowrap;transition:color .15s,border-color .15s,background .15s}
.${ID}-pg-btn:hover{color:var(--ac);border-color:var(--ac)}
.${ID}-pg-btn[aria-pressed="true"]{color:var(--bg);background:var(--ac);border-color:var(--ac)}
.${ID}-pg-btn:focus-visible{outline:2px solid var(--ac)}
.${ID}-pg-bd{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:12px 14px 14px;animation:${ID}-in .2s ease-out}
.${ID}-pg-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.${ID}-pg-tab{all:unset;box-sizing:border-box;flex:1 1 auto;min-width:0;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:5px 12px;cursor:pointer;color:var(--muted);border:1px solid var(--bd);background:var(--solid);border-radius:999px;font-size:13px;transition:all .2s}
.${ID}-pg-tab b{color:var(--fg)}.${ID}-pg-tab small{margin-left:5px;font-size:11px;opacity:.8}
.${ID}-pg-tab.on{background:color-mix(in srgb,var(--ac) 14%,var(--solid));border-color:var(--ac);color:var(--ac)}.${ID}-pg-tab.on b{color:var(--ac)}
.${ID}-pg-hbar{display:flex;gap:8px;align-items:center;margin-bottom:10px;font-size:12.5px;color:var(--muted)}
.${ID}-pg-hwrap{max-height:220px;overflow:auto;margin-bottom:12px;border:1px solid color-mix(in srgb,var(--bd) 65%,transparent);border-radius:12px;background:var(--solid)}
.${ID}-pg-hist{width:100%;border-collapse:collapse}
.${ID}-pg-hist th{font-weight:400;font-size:11px;color:var(--muted);text-align:left;padding:7px 10px;letter-spacing:.08em;border-bottom:1px solid var(--bd);position:sticky;top:0;background:var(--solid)}
.${ID}-pg-hist td{padding:7px 10px;font-size:12.5px;cursor:pointer;white-space:nowrap;border-bottom:1px solid color-mix(in srgb,var(--bd) 45%,transparent)}
.${ID}-pg-hist tr:last-child td{border-bottom:none}
.${ID}-pg-hist tr:hover td{background:color-mix(in srgb,var(--fg) 4%,transparent)}
.${ID}-pg-hist tr.sel td{background:color-mix(in srgb,var(--ac) 10%,transparent);color:var(--ac);font-weight:600}
.${ID}-pg-ed{display:block;width:100%;min-height:200px;padding:10px;resize:vertical;
  background:var(--solid);color:var(--fg);border:1px solid var(--bd);border-radius:12px;font:12.5px/1.55 ui-monospace,Menlo,Consolas,monospace}
.${ID}-pg-acts{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px;margin-bottom:12px}
.${ID}-pg-hint{font-size:12px;color:var(--muted)}
.${ID}-pf{--pc:var(--ac);background:var(--solid);border:1px solid color-mix(in srgb,var(--pc) 26%,var(--bd));border-radius:16px;padding:16px;box-shadow:0 4px 18px color-mix(in srgb,var(--pc) 8%,transparent)}
.${ID}-pf-hero{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding-bottom:12px;border-bottom:1px dashed color-mix(in srgb,var(--pc) 28%,var(--bd))}
.${ID}-pf-id{min-width:0}
.${ID}-pf-fl{color:var(--muted);font-size:11.5px;letter-spacing:.08em;margin-bottom:2px}
.${ID}-pf-hero h2{margin:0;font-size:21px;letter-spacing:.12em;line-height:1.25}
.${ID}-pf-sub{margin-top:4px;font-size:13px;color:var(--pc);font-weight:600}
.${ID}-pf-badge{flex:none;display:inline-flex;align-items:center;gap:4px;padding:4px 11px;border-radius:999px;background:color-mix(in srgb,var(--pc) 14%,transparent);color:var(--pc);border:1px solid color-mix(in srgb,var(--pc) 28%,transparent);font-size:12px;font-weight:700}
.${ID}-pf-tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
.${ID}-pf-tile{background:color-mix(in srgb,var(--pc) 6%,var(--bg));border:1px solid color-mix(in srgb,var(--pc) 18%,transparent);border-radius:12px;padding:9px 12px;min-width:0;overflow-wrap:anywhere}
.${ID}-pf-tile span{display:block;font-size:11.5px;color:var(--muted);margin-bottom:2px}
.${ID}-pf-tile b{font-size:16px;color:var(--fg);line-height:1.35}
.${ID}-pf-tile.hl b{color:var(--pc)}
.${ID}-pf-bar{height:8px;background:color-mix(in srgb,var(--pc) 12%,transparent);border-radius:999px;margin-top:10px;position:relative;overflow:hidden}
.${ID}-pf-bar i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,color-mix(in srgb,var(--pc) 65%,#fff),var(--pc));border-radius:999px;transition:width .5s ${EASE}}
.${ID}-pf-meta{margin-top:10px;font-size:12.5px;color:var(--muted);padding:0 2px}
.${ID}-pf-note{margin-top:10px;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--fg) 3.5%,transparent);border:1px solid color-mix(in srgb,var(--bd) 60%,transparent);font-size:13.5px;line-height:1.7}
.${ID}-pf-note em{display:block;font-style:normal;color:var(--pc);font-size:11.5px;font-weight:700;margin-bottom:3px;letter-spacing:.06em}
.${ID}-pf-calc{margin-top:10px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:12.5px;color:var(--muted);line-height:1.6}
.${ID}-pf-calc summary{cursor:pointer;white-space:normal}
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
let wbTips = { TIPS: {}, SCOPED_TIPS: {} };
let wbTipsBook = null;
function extractWbTips(list) {
  const TIPS = {}, SCOPED_TIPS = {};
  const dictEntry = (list || []).find(e => (e.name || e.comment || '').includes('前端词条提示库'));
  if (dictEntry?.content) {
    try {
      const parsed = JSON.parse(dictEntry.content);
      if (parsed?.TIPS && typeof parsed.TIPS === 'object') Object.assign(TIPS, parsed.TIPS);
      if (parsed?.SCOPED_TIPS && typeof parsed.SCOPED_TIPS === 'object') Object.assign(SCOPED_TIPS, parsed.SCOPED_TIPS);
    } catch {}
  }
  for (const e of (list || [])) {
    const c = e.content || '';
    for (const m of c.matchAll(/<(特质|性格)·([^>]+)>([\s\S]*?)<\/\1·\2>/g)) {
      const k = m[2].trim();
      if (TIPS[k]) continue;
      const body = m[3];
      const pick = /(?:构造|底色)[：:]\s*([^\n]+)/.exec(body)?.[1]
        || body.split(/\n/).map(x => x.trim()).find(x => x && !/^(规则|正文|反差点|做过之后|优越感)/.test(x));
      if (pick) TIPS[k] = pick.trim();
    }
  }
  return { TIPS, SCOPED_TIPS };
}
async function syncWbTips(forceName) {
  const target = forceName || book || pickDefault(getWorldbookNames());
  if (!target) return;
  try {
    const list = (target === book && entries.length) ? entries : await getWorldbook(target);
    wbTips = extractWbTips(list);
    wbTipsBook = target;
    statusFrame()?.contentWindow?.refresh?.();
    for (const f of host.document.querySelectorAll('.' + ID + '-inline')) f.contentWindow?.refresh?.();
  } catch {}
}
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
    if (!g || CORE_GROUPS.has(g) || (e.name || "").includes("前端词条提示库")) continue;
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
const PHASE_COLORS = [[/孕/, '#c48228', '#e3ad54', '🤰'], [/排卵/, '#c95b7a', '#e5849e', '🌸'], [/黄体/, '#4c8c72', '#73b89c', '🌿'], [/卵泡/, '#7467a8', '#a599d4', '🌙'], [/经期/, '#b5454a', '#dc7377', '🩸']];
const phaseMeta = phase => { const hit = PHASE_COLORS.find(([re]) => re.test(phase ?? '')); return hit ? { color: theme() === 'night' ? hit[2] : hit[1], icon: hit[3] } : { color: null, icon: '✨' }; };
const phaseOf = p => cells(p.map['进度描述'])[0] || '';

function profileCard({ name, map }, floor = -1) {
  const [phase, ...sub] = cells(map['进度描述']).filter(Boolean);
  const { color, icon } = phaseMeta(phase);
  const metrics = ['数据项一', '数据项二'].map(k => cells(map[k])).filter(([k, v]) => k || v);
  const rows = ['状态条一', '状态条二', '状态条三'].map(k => cells(map[k])).filter(c => c.some(Boolean));
  const pct = percentOf(metrics[1]?.[1], metrics[0]?.[1], map['计算说明']);
  const stageRow = metrics[0], rateRow = metrics[1];
  const tilesHtml = (stageRow || rateRow) ? `<div class="${ID}-pf-tiles">
    ${stageRow ? `<div class="${ID}-pf-tile"><span>${esc(stageRow[0] || '进度')}</span><b>${esc(stageRow[1] || '-')}</b></div>` : ''}
    ${rateRow ? `<div class="${ID}-pf-tile hl"><span>${esc(rateRow[0] || '受孕率')}</span><b>${esc(rateRow[1] || '-')}</b></div>` : ''}
  </div>` : '';
  const notesHtml = rows.map(([, k, v]) => `<div class="${ID}-pf-note"><em>${icon} ${esc(k || '生理近况')}</em>${esc(v || '-')}</div>`).join('');
  return `<section class="${ID}-pf"${color ? ` style="--pc:${color}"` : ''}>
    <div class="${ID}-pf-hero">
      <div class="${ID}-pf-id">${floor >= 0 ? `<div class="${ID}-pf-fl">第 ${floor} 楼</div>` : ''}<h2>${esc(name)}</h2>
        ${sub.length ? `<div class="${ID}-pf-sub">${esc(sub.join(' · '))}</div>` : ''}</div>
      <div class="${ID}-pf-badge">${icon} ${esc(phase || '监测中')}</div>
    </div>
    ${tilesHtml}
    ${pct != null ? `<div class="${ID}-pf-bar" role="img" aria-label="${pct}%"><i style="width:${pct}%"></i></div>` : ''}
    ${map['次要描述'] ? `<div class="${ID}-pf-meta">${map['次要描述'].split(/\s+\/\s+/).map(esc).join(' · ')}</div>` : ''}
    ${notesHtml}
    ${map['计算说明'] ? `<details class="${ID}-pf-calc"><summary>计算推演</summary>${esc(map['计算说明'])}</details>` : ''}
  </section>`;
}

function _oldProfileCard({ name, map }) {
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
const preg = { floor: null, view: 'now', shown: null, edit: null, who: null };
const $preg = () => $(`#${ID}-modal .${ID}-preg`);

function renderPreg() {
  if (preg.view === 'edit') return; // 编辑中聊天有变也不重画，免得冲掉没存的字
  const floors = profileFloors();
  if (!floors.length) return $preg().html(`<div class="${ID}-empty">还没有孕期记录</div>`);
  const cur = floors.find(f => f.floor === preg.floor) ?? floors.at(-1);
  preg.shown = cur.floor;
  const profiles = cur.profiles;
  if (!profiles.some(p => p.name === preg.who)) preg.who = profiles[0].name;
  const curP = profiles.find(p => p.name === preg.who) ?? profiles[0];
  const curPhase = phaseOf(curP) || '监测中';
  const hist = preg.view === 'hist';
  const hd = `<div class="${ID}-pg-hd">
    <span class="${ID}-pg-s"><b>${esc(curP.name)}</b><span>${esc(curPhase)}</span></span>
    <button class="${ID}-pg-btn" data-pg="edit">修改此楼</button>
    <button class="${ID}-pg-btn" data-pg="hist" aria-pressed="${hist}">过往</button>
  </div>`;
  const tabs = profiles.length < 2 ? '' : `<div class="${ID}-pg-tabs">${profiles.map(p =>
    `<button type="button" class="${ID}-pg-tab${p.name === curP.name ? ' on' : ''}" data-pg-who="${esc(p.name)}"><b>${esc(p.name)}</b><small>${esc(phaseOf(p) || '监测')}</small></button>`).join('')}</div>`;
  let body;
  if (hist) {
    const rows = floors.slice().reverse().map(f => {
      const p = f.profiles.find(x => x.name === curP.name) ?? f.profiles[0];
      const [ph, sub] = cells(p.map['进度描述']);
      const rate = cells(p.map['数据项二'])[1] || '—';
      return `<tr data-pg-floor="${f.floor}"${f.floor === cur.floor ? ' class="sel"' : ''}><td>${f.floor}</td><td>${esc(ph || '—')}</td><td>${esc(sub || '—')}</td><td>${esc(rate)}</td></tr>`;
    }).join('');
    body = `<div class="${ID}-pg-hbar"><span>${esc(curP.name)} · ${floors.length} 楼有记录</span><span style="flex:1"></span><button class="${ID}-pg-btn" data-pg="back">回到本楼</button></div>
      <div class="${ID}-pg-hwrap"><table class="${ID}-pg-hist"><tr><th>楼</th><th>阶段</th><th>进度</th><th>受孕率</th></tr>${rows}</table></div>
      ${profileCard(curP, cur.floor)}`;
  } else {
    body = profileCard(curP, cur.floor);
  }
  $preg().html(`${hd}<div class="${ID}-pg-bd">${tabs}${body}</div>`);
}
function _unusedOldRenderPreg() {
  if (preg.view === 'edit') return; // 编辑中聊天有变也不重画，免得冲掉没存的字
  const floors = profileFloors();
  if (!floors.length) return $preg().html(`<div class="${ID}-empty">还没有孕期记录</div>`);
  const cur = floors.find(f => f.floor === preg.floor) ?? floors.at(-1);
  preg.shown = cur.floor;
  const profiles = cur.profiles;
  const first = profiles[0];
  const hdSub = profiles.length > 1 ? `${profiles.length} 人监测中` : (phaseOf(first) || '监测中');
  const hist = preg.view === 'hist';
  const hd = `<div class="${ID}-pg-hd">
    <span class="${ID}-pg-s"><b>${esc(profiles.length > 1 ? `第 ${cur.floor} 楼` : first.name)}</b><span>${esc(hdSub)}</span></span>
    <button class="${ID}-pg-btn" data-pg="edit">修改此楼</button>
    <button class="${ID}-pg-btn" data-pg="hist" aria-pressed="${hist}">过往</button>
  </div>`;
  let body;
  if (hist) {
    const rows = floors.slice().reverse().map(f => {
      const summary = f.profiles.map(p => [p.name, phaseOf(p), cells(p.map['数据项二'])[1]].filter(Boolean).join(' · ')).join(' / ');
      return `<tr data-pg-floor="${f.floor}"${f.floor === cur.floor ? ' class="sel"' : ''}><td>${f.floor}</td><td style="white-space:normal">${esc(summary || '—')}</td></tr>`;
    }).join('');
    body = `<div class="${ID}-pg-hbar"><span>共 ${floors.length} 楼有记录</span><span style="flex:1"></span><button class="${ID}-pg-btn" data-pg="back">回到本楼</button></div>
      <div class="${ID}-pg-hwrap"><table class="${ID}-pg-hist"><tr><th>楼</th><th>记录摘要</th></tr>${rows}</table></div>
      ${profiles.map(p => profileCard(p, cur.floor)).join('')}`;
  } else {
    body = profiles.map(p => profileCard(p, cur.floor)).join('');
  }
  $preg().html(`${hd}<div class="${ID}-pg-bd">${body}</div>`);
}
function _oldRenderPreg() {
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
  const block = hasMvu ? JSON.stringify(sd, null, 2) : null;
  if (!block) return;
  preg.view = 'edit';
  preg.edit = { floor, block, isMvu: hasMvu };
  $preg().html(`<div class="${ID}-pg-hd"><span class="${ID}-pg-s"><b>修改</b><span>第 ${floor} 楼 · MVU 变量</span></span></div><div class="${ID}-pg-bd">
    <textarea class="${ID}-pg-ed" spellcheck="false" aria-label="这一楼的孕期档案原文">${esc(block)}</textarea>
    <div class="${ID}-pg-acts"><button class="${ID}-pg-btn" data-pg="save">存回原楼层</button>
      <button class="${ID}-pg-btn" data-pg="revert">撤回</button><button class="${ID}-pg-btn" data-pg="close">关闭</button>
      <span class="${ID}-pg-hint" role="status"></span></div>
    <div class="${ID}-pg-preview"></div></div>`);
  previewPreg();
}

// 边改边看：按框里的字重画下面的卡
function previewPreg() {
  const raw = $preg().find(`.${ID}-pg-ed`).val();
  let list = [];
  if (preg.edit?.isMvu) {
    try { list = mvuProfilesFromSd(JSON.parse(raw)); } catch { list = []; }
  } else {
    list = [];
  }
  const curP = list.find(p => p.name === preg.who) ?? list[0]; $preg().find(`.${ID}-pg-preview`).html(curP ? profileCard(curP, preg.edit?.floor ?? -1) : '');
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
  if (name) { wbTips = extractWbTips(entries); wbTipsBook = name; refreshPhone(); for (const f of host.document.querySelectorAll("." + ID + "-inline")) f.contentWindow?.refresh?.(); }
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


let expiringNew = false;
async function autoExpireNewTags() {
  if (expiringNew) return;
  const log = chatLog();
  const aiFloors = [];
  for (let i = 0; i < log.length; i++) {
    const m = log[i];
    if (m && !m.is_user && !m.is_system) aiFloors.push(i);
  }
  if (!aiFloors.length) return;
  const curIdx = aiFloors[aiFloors.length - 1];
  const oldIdx = aiFloors.length >= 3 ? aiFloors[aiFloors.length - 3] : -1;
  const getSd = idx => {
    const m = log[idx];
    const v = m?.variables?.[m.swipe_id ?? 0]?.stat_data;
    return v && typeof v === 'object' ? v : null;
  };
  const curSd = getSd(curIdx);
  const oldSd = oldIdx >= 0 ? getSd(oldIdx) : null;
  if (!curSd?.角色) return;

  const stripNew = s => String(s).replace(/（新）|\(新\)/g, '').trim();
  const hasNew = s => /（新）|\(新\)/.test(String(s));
  const cleanKey = s => stripNew(s).replace(/🔒/g, '').trim();
  let changed = false;

  const walk = (curNode, oldNode, isBodyObj = false) => {
    if (!curNode || !oldNode || typeof curNode !== 'object' || typeof oldNode !== 'object') return;
    for (const k of Object.keys(curNode)) {
      if (k.startsWith('$')) continue;
      const cv = curNode[k];
      const ov = oldNode[k];
      if (ov === undefined) continue;

      if (k === '身体' && Array.isArray(cv) && Array.isArray(ov)) {
        const oldBody = ov.map(cleanKey).filter(Boolean);
        for (let i = 0; i < cv.length; i++) {
          if (typeof cv[i] === 'string' && hasNew(cv[i]) && oldBody.includes(cleanKey(cv[i]))) {
            cv[i] = stripNew(cv[i]).replace(/^新$/, '');
            changed = true;
          }
        }
        continue;
      }
      if (typeof cv === 'string' && typeof ov === 'string') {
        if (!hasNew(cv)) continue;
        if (isBodyObj) {
          if (hasNew(ov) || /^新$/.test(ov.trim())) {
            curNode[k] = stripNew(cv).replace(/^新$/, '');
            changed = true;
          }
        } else {
          const oldItems = ov.split(/[｜|＋+]/).filter(x => hasNew(x)).map(cleanKey).filter(Boolean);
          if (!oldItems.length) continue;
          const next = cv.replace(/[^｜|＋+]+/g, seg => {
            if (!hasNew(seg)) return seg;
            if (oldItems.includes(cleanKey(seg))) {
              changed = true;
              return seg.replace(/（新）|\(新\)/g, '').trim();
            }
            return seg;
          });
          if (next !== cv) curNode[k] = next;
        }
      } else if (Array.isArray(cv) && Array.isArray(ov) && typeof cv[0] === 'string' && typeof ov[0] === 'string') {
        if (hasNew(cv[0])) {
          const oldItems = ov[0].split(/[｜|＋+]/).filter(x => hasNew(x)).map(cleanKey).filter(Boolean);
          if (oldItems.length) {
            const next = cv[0].replace(/[^｜|＋+]+/g, seg => {
              if (!hasNew(seg)) return seg;
              if (oldItems.includes(cleanKey(seg))) {
                changed = true;
                return seg.replace(/（新）|\(新\)/g, '').trim();
              }
              return seg;
            });
            if (next !== cv[0]) cv[0] = next;
          }
        }
      } else if (cv && typeof cv === 'object' && ov && typeof ov === 'object') {
        const cObj = Array.isArray(cv) ? cv[0] : cv;
        const oObj = Array.isArray(ov) ? ov[0] : ov;
        if (cObj && oObj && typeof cObj === 'object' && typeof oObj === 'object') {
          walk(cObj, oObj, k === '身体');
        }
      }
    }
  };

  const cloned = JSON.parse(JSON.stringify(curSd));
  const _u = x => (Array.isArray(x) ? x[0] : x), _s = x => (Array.isArray(x) ? String(x[0] ?? '') : String(x ?? '')).trim();
  const _set = (obj, k, v) => { if (!obj || typeof obj !== 'object') return; if (Array.isArray(obj[k])) { if (obj[k][0] !== v) { obj[k][0] = v; changed = true; } } else if (obj[k] !== v) { obj[k] = v; changed = true; } };
  for (const rName of Object.keys(cloned.角色)) {
    if (rName[0] === String.fromCharCode(36)) continue;
    const cr = _u(cloned.角色[rName]);
    if (!cr || typeof cr !== 'object') continue;
    if ('展示' in cr) { if (!('模式' in cr)) _set(cr, '模式', _s(cr.展示) || '日常'); delete cr.展示; changed = true; }
    if ('愉悦' in cr && /\s*(?:——|—|--)\s*/.test(_s(cr.愉悦))) { _set(cr, '愉悦', _s(cr.愉悦).replace(/\s*(?:——|—|--).*$/, '').trim()); }
    if (typeof cr.身体 === 'string') {
      cr.身体 = _s(cr.身体).split(/[｜|+＋、，,]+/).map(x => x.trim()).filter(x => x && x !== '无').slice(-5);
      changed = true;
    } else if (cr.身体 && typeof cr.身体 === 'object' && !Array.isArray(cr.身体)) {
      cr.身体 = Object.entries(cr.身体).filter(([kk]) => kk[0] !== String.fromCharCode(36)).map(([, vv]) => _s(vv)).filter(x => x && x !== '无').slice(-5);
      changed = true;
    } else if (Array.isArray(cr.身体)) {
      const cleaned = cr.身体.map(x => String(x ?? '').trim()).filter(x => x && x !== '无');
      const capped = cleaned.slice(-5);
      if (capped.length !== cr.身体.length || capped.some((x, i) => x !== cr.身体[i])) { cr.身体 = capped; changed = true; }
    }
    const uo = _u(cr.子宫);
    if (uo && typeof uo === 'object') {
      if ('展示' in uo) { if (!('模式' in uo)) _set(uo, '模式', _s(uo.展示) || '日常'); delete uo.展示; changed = true; }
      if ('下一级' in uo) { delete uo.下一级; changed = true; }
      const xiao = _s(uo.小穴), shen = _s(uo.深浅), cmMatch = xiao.match(/[｜|]\s*(约\s*[\d.]+\s*cm)/i);
      if (cmMatch) {
        _set(uo, '小穴', xiao.replace(/[｜|]\s*约\s*[\d.]+\s*cm/i, '').trim());
        if (shen && !/约\s*[\d.]+\s*cm/i.test(shen)) {
          const sp = shen.split(/[｜|]/).map(x => x.trim());
          if (sp.length >= 3) _set(uo, '深浅', `${sp[0]}｜${sp[1]}｜${cmMatch[1]}｜${sp.slice(2).join('｜')}`);
          else if (sp.length === 2) _set(uo, '深浅', `${sp[0]}｜${sp[1]}｜${cmMatch[1]}`);
        }
      }
    }
    const mo = _u(cr.口部);
    if (mo && typeof mo === 'object') {
      if ('展示' in mo) { if (!('模式' in mo)) _set(mo, '模式', _s(mo.展示) || '日常'); delete mo.展示; changed = true; }
      if ('下巴' in mo || '气' in mo) {
        const jaw = _s(mo.下巴) || '轻松', air = _s(mo.气);
        if (!('状态' in mo)) _set(mo, '状态', air ? `${jaw}｜气 ${air}` : jaw);
        if ('下巴' in mo) { delete mo.下巴; changed = true; }
        if ('气' in mo) { delete mo.气; changed = true; }
      }
    }
    const fo = _u(cr.足部);
    if (fo && typeof fo === 'object') {
      if ('展示' in fo) { if (!('模式' in fo)) _set(fo, '模式', _s(fo.展示) || '日常'); delete fo.展示; changed = true; }
      if ('脚累' in fo || '脚上' in fo) {
        const tired = _s(fo.脚累) || '轻松', onFoot = _s(fo.脚上) || '干净';
        if (!('状态' in fo)) _set(fo, '状态', `${tired}｜${onFoot}`);
        if ('脚累' in fo) { delete fo.脚累; changed = true; }
        if ('脚上' in fo) { delete fo.脚上; changed = true; }
      }
    }
    const bo = _u(cr.胸部);
    if (bo && typeof bo === 'object' && '展示' in bo) { if (!('模式' in bo)) _set(bo, '模式', _s(bo.展示) || '日常'); delete bo.展示; changed = true; }
    const ho = _u(cr.臀部);
    if (ho && typeof ho === 'object') {
      if ('展示' in ho) { if (!('模式' in ho)) _set(ho, '模式', _s(ho.展示) || '日常'); delete ho.展示; changed = true; }
      if (!('印子' in ho) && '臀上' in ho) {
        const hs = _s(ho.臀上), parts = hs.split(/[｜|]/).map(x => x.trim());
        if (parts.length >= 2) { _set(ho, '印子', parts[0] || '无'); _set(ho, '臀上', parts.slice(1).join('｜') || '干净'); }
        else { _set(ho, '印子', '无'); }
      }
    }
    const so = _u(cr.生理);
    if (so && typeof so === 'object') {
      const cyc = _s(so.周期);
      if (cyc.includes('｜') || cyc.includes('|')) {
        const cp = cyc.split(/[｜|]/).map(x => x.trim());
        if (cp.length >= 2 && (/Day\s*\d+/i.test(cp[1]) || /孕\d/.test(cp[1]))) _set(so, '周期', cp[1]);
      }
      if (!('追溯' in so)) _set(so, '追溯', '无');
    }
  }
  if (oldSd?.角色) walk(cloned.角色, oldSd.角色, false);

  // 性爱转日常时，自动把瞬态性爱字段还原回初始状态（保留天生属性、经历、身体、心、灌注、清理、残留等跨场变量）
  const prevIdx = aiFloors[aiFloors.length - 2];
  const prevSd = getSd(prevIdx);
  if (prevSd?.角色) {
    const unwrap = x => (Array.isArray(x) ? x[0] : x);
    const valStr = x => (Array.isArray(x) ? String(x[0] ?? '') : String(x ?? '')).trim();
    const setField = (obj, k, v) => {
      if (!obj || typeof obj !== 'object') return;
      if (Array.isArray(obj[k])) { if (obj[k][0] !== v) { obj[k][0] = v; changed = true; } }
      else if (obj[k] !== v) { obj[k] = v; changed = true; }
    };
    const resetPartTransient = (pName, pObj) => {
      if (!pObj || typeof pObj !== 'object') return;
      if (pName === '子宫') {
        if ('宫口' in pObj) setField(pObj, '宫口', '0/6 紧闭');
        // 下一级 retired in MVU mode
        if ('深浅' in pObj) setField(pObj, '深浅', '');
      } else if (pName === '口部') {
        if ('喉' in pObj) setField(pObj, '喉', '0/5 舔');
        if ('含深' in pObj) setField(pObj, '含深', '');
        if ('气' in pObj) setField(pObj, '气', '');
        if ('状态' in pObj) setField(pObj, '状态', '轻松'); if ('下巴' in pObj) setField(pObj, '下巴', '轻松');
        if ('嘴里' in pObj) setField(pObj, '嘴里', '空');
      } else if (pName === '足部') {
        if ('脚累' in pObj) setField(pObj, '脚累', '轻松');
        if ('状态' in pObj) setField(pObj, '状态', '轻松｜干净'); if ('脚上' in pObj) setField(pObj, '脚上', '干净');
      } else if (pName === '胸部') {
        if ('胸上' in pObj) setField(pObj, '胸上', '干净');
      } else if (pName === '臀部') {
        if ('后穴' in pObj) setField(pObj, '后穴', '0/6 闭着');
        if ('后深' in pObj) setField(pObj, '后深', '');
      }
    };
    for (const rName of Object.keys(cloned.角色)) {
      if (rName.startsWith('$')) continue;
      const cr = unwrap(cloned.角色[rName]);
      const pr = unwrap(prevSd.角色[rName]);
      if (!cr || !pr || typeof cr !== 'object' || typeof pr !== 'object') continue;
      const or = oldSd?.角色 ? unwrap(oldSd.角色[rName]) : null;
      const roleToDaily = or && typeof or === 'object' && valStr(or.模式) === '性爱' && valStr(pr.模式) === '日常' && valStr(cr.模式) === '日常';
      if (roleToDaily) {
        if ('姿势' in cr) setField(cr, '姿势', '');
        if ('衣着' in cr) setField(cr, '衣着', '');
        if ('愉悦' in cr) setField(cr, '愉悦', '0%｜本场高潮 0 次');
      }
      for (const pName of ['子宫', '口部', '足部', '胸部', '臀部']) {
        const cp = unwrap(cr[pName]);
        const pp = unwrap(pr[pName]);
        if (!cp || typeof cp !== 'object') continue;
        const op = or && typeof or === 'object' ? unwrap(or[pName]) : null;
        const partToDaily = op && typeof op === 'object' && pp && typeof pp === 'object' && valStr(op.模式) === '性爱' && valStr(pp.模式) === '日常' && valStr(cp.模式) === '日常';
        if (roleToDaily || partToDaily) {
          if (roleToDaily && valStr(cp.模式) === '性爱') setField(cp, '模式', '日常');
          resetPartTransient(pName, cp);
        }
      }
    }

    const anySexNow = Object.entries(cloned.角色).some(([k, v]) => !k.startsWith('$') && valStr(unwrap(v)?.模式) === '性爱');
    if (!anySexNow && '当前体位' in cloned && valStr(cloned.当前体位)) {
      setField(cloned, '当前体位', '');
    }
  }

  if (changed) {
    expiringNew = true;
    try { await saveStatAt(curIdx, cloned); } finally { expiringNew = false; }
  }
}

async function saveStatAt(message_id, stat_data) {
  const replaceStat = async opt => {
    const all = (typeof getVariables === 'function' ? getVariables(opt) : null) || {};
    if (typeof replaceVariables === 'function') {
      await replaceVariables({ ...all, stat_data }, opt);
    } else {
      if (typeof deleteVariable === 'function') await deleteVariable('stat_data', opt);
      await insertOrAssignVariables({ stat_data }, opt);
    }
  };
  await replaceStat({ type: 'message', message_id });
  try {
    if (message_id === chatLog().length - 1) {
      const chatAll = (typeof getVariables === 'function' ? getVariables({ type: 'chat' }) : null) || {};
      if (chatAll.stat_data && typeof chatAll.stat_data === 'object') {
        await replaceStat({ type: 'chat' });
      }
    }
  } catch {}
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
    tips: () => wbTips,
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
        </div></div>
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
    else if (action === 'hist') { preg.view = preg.view === 'hist' ? 'now' : 'hist'; renderPreg(); } else if (action === 'back') { preg.floor = null; preg.view = 'now'; renderPreg(); }
    else if (action === 'save') savePreg();
    else if (action === 'revert') { $preg().find(`.${ID}-pg-ed`).val(preg.edit.block); previewPreg(); }
    else if (action === 'close') closePregEdit();
  });
  // 点最新那楼就回到“跟着最新走”

  $m.on('click', '[data-pg-who]', e => { preg.who = e.currentTarget.dataset.pgWho; renderPreg(); });
  $m.on('click', '[data-pg-floor]', e => {
    const floor = +e.currentTarget.dataset.pgFloor;
    preg.floor = floor === profileFloors().at(-1)?.floor ? null : floor;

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
const DRAFT_STRIP = /<!--\s*(?:推演|站位|核算)[\s\S]*?-->/g;
const DRAFT_TEST = s => /<!--\s*(?:推演|站位|核算)/.test(s);
const TRIMS = [
  { mark: '<UpdateVariable>', strip: /<UpdateVariable>[\s\S]*?<\/UpdateVariable>/g, keep: 0 },
  { test: DRAFT_TEST, strip: DRAFT_STRIP, keep: 1 },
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
    chat: chatLog, floor, inline: true, getStat: getStatAt, saveStat: saveStatAt,
    save: (message_id, message) => setChatMessages([{ message_id, message }]),
    tips: () => wbTips,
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
    const sd = ai ? getStatAt(floor) : null; paintBody(mes, textBox, floor, text, Boolean(sd && sd.角色));
    paintPreg(mes, textBox, text, Boolean(sd && mvuProfilesFromSd(sd).length));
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
  box = pregFrame('');
  box.__text = text;
  (mes.querySelector(`.${ID}-inline`) ?? textBox).after(box);
}

let paintTimer = 0;
const schedulePaint = () => { clearTimeout(paintTimer); paintTimer = setTimeout(paintInline, 60); };
// 聊天里加楼、删楼、换聊天都会动 #chat 的子节点
const chatObserver = new MutationObserver(schedulePaint);

mount();
ensureHideRegex(); autoExpireNewTags().then(() => { refreshPhone(); schedulePaint(); });
const chatBox = host.document.getElementById('chat');
if (chatBox) chatObserver.observe(chatBox, { childList: true });
syncWbTips();
schedulePaint();
eventOn(tavern_events.CHAT_COMPLETION_PROMPT_READY, trimPrompt);
eventOn(tavern_events.MESSAGE_RECEIVED, async message_id => {
  try { await tidyMessage(message_id); await autoExpireNewTags(); } finally { refreshPhone(); schedulePaint(); }
});
if (tavern_events.CHAT_CHANGED) eventOn(tavern_events.CHAT_CHANGED, async () => { syncWbTips(); await autoExpireNewTags(); refreshPhone(); schedulePaint(); });
for (const event of ['MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_DELETED', 'MESSAGE_UPDATED', 'CHAT_CHANGED', 'CHARACTER_MESSAGE_RENDERED', 'GENERATION_ENDED']) {
  if (tavern_events[event]) eventOn(tavern_events[event], () => { refreshPhone(); schedulePaint(); });
}
// 监听 MVU 变量更新完成事件，确保变量写入后立即刷新小手机状态页
for (const mvuEvent of ['mag_variable_update_ended', 'mvu_variable_update_ended', 'VARIABLE_UPDATE_ENDED']) {
  try { eventOn(mvuEvent, async () => { await autoExpireNewTags(); refreshPhone(); }); } catch {}
}
$(window).on('pagehide', () => {
  chatObserver.disconnect();
  $(`#${ID}-modal, #${ID}-menu, #${ID}-fab, #${ID}-style, .${ID}-inline, .${ID}-pinline`).remove();
  $(host.document).off(`keydown.${ID}`);
  $(host).off(`resize.${ID}`);
});