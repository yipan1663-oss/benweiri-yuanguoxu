// 本味日·原果序 AI客服前端：调用 Cloudflare Worker（Workers AI 免费额度）
// Worker 部署后把地址填到 ENDPOINT；未填时用本地知识库兜底回答。
(function(){
var ENDPOINT = window.BENWEIRI_AI_ENDPOINT || "https://benweiri-ai-kefu.zxy-reg-api.workers.dev/api/chat";
var KB = [
 [/200\s*克|200g/i, "200克规格只有四样：牛肝菌¥126、特级红菇¥408、羊肚菌¥156/¥162、竹荪¥84。其他菌菇没有200克规格，如茶树菇¥54/斤。"],
 [/全家福|组合/, "四序全家福组合¥298，含百香果3斤、台湾黑金刚莲雾2斤、台湾西瓜凤梨2个、荔枝酒500ml×1瓶，全部来自福建漳州漳浦。"],
 [/礼盒/, "我们没有礼盒装；水果有四序全家福组合¥298，菌菇按规格购买。"],
 [/菌菇|蘑菇|干货|17\s*品|有哪些/, "宁德菌菇干货共17品：鸡腿菇、牛肝菌、特级红菇、羊肚菌、鹿茸菇、茶树菇、猴头菇、精选笋尖、竹荪、天然香菇、椴木香菇、天然花菇、姬松茸、宁莲子、银耳、椴木黑木耳、虫草花，0添加·无农药。"],
 [/产地|哪里|两个产地/, "两个产地分开：水果来自福建漳州漳浦，菌菇干货来自福建宁德。菌菇只有一个产地，就是福建宁德。"],
 [/红菇/, "特级红菇来自福建宁德，0添加·无农药，¥1020/斤，200克装¥408。"],
 [/羊肚菌/, "羊肚菌来自福建宁德，肉厚款¥390/斤、薄款¥405/斤，200克装¥156/¥162。"],
 [/茶树菇/, "茶树菇来自福建宁德，¥54/斤，没有200克规格。"],
 [/百香果/, "百香果（蓝星、钦蜜88）来自福建漳州漳浦，3斤/5斤装。"],
 [/莲雾/, "台湾黑金刚莲雾来自福建漳州漳浦，2斤/4斤装。"],
 [/凤梨|菠萝/, "台湾西瓜凤梨来自福建漳州漳浦，2个/4个装。"],
 [/荔枝酒/, "荔枝酒用乌石荔枝酿造，来自福建漳州漳浦，是本季主打。"],
 [/发货|快递|配送/, "下单后按订单顺序发货，收货信息可在注册后填写。"],
 [/价格|多少钱/, "各产品价格见详情页，菌菇如红菇¥1020/斤、茶树菇¥54/斤、椴木黑木耳¥63/斤。"]
];
function localAnswer(q){
  for(var i=0;i<KB.length;i++) if(KB[i][0].test(q)) return KB[i][1];
  return "您好，我是本味日AI客服。可以问我产品、产地、价格和发货，例如“红菇多少钱”。";
}
var css = "#bw-ai-btn{position:fixed;right:16px;bottom:84px;z-index:9999;background:#7a3b12;color:#fff;border:none;border-radius:24px;padding:10px 16px;font-size:14px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)}"
+"#bw-ai-box{position:fixed;right:16px;bottom:132px;z-index:9999;width:min(340px,calc(100vw - 32px));background:#fffdf8;border:1px solid #e5d9c5;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.2);display:none;flex-direction:column;overflow:hidden;font-family:sans-serif}"
+"#bw-ai-head{background:#7a3b12;color:#fff;padding:10px 14px;font-size:15px}"
+"#bw-ai-log{height:260px;overflow-y:auto;padding:10px;font-size:14px;line-height:1.5}"
+"#bw-ai-log .u{text-align:right;margin:6px 0}#bw-ai-log .a{margin:6px 0;color:#333}"
+"#bw-ai-row{display:flex;border-top:1px solid #eee}#bw-ai-in{flex:1;border:none;padding:10px;font-size:14px;outline:none}#bw-ai-send{background:#7a3b12;color:#fff;border:none;padding:0 16px;cursor:pointer}";
var st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);
var btn=document.createElement("button"); btn.id="bw-ai-btn"; btn.textContent="AI客服";
var box=document.createElement("div"); box.id="bw-ai-box";
box.innerHTML='<div id="bw-ai-head">本味日·原果序 AI客服</div><div id="bw-ai-log"><div class="a">您好，问我产品、产地、价格都可以。</div></div><div id="bw-ai-row"><input id="bw-ai-in" placeholder="输入问题"><button id="bw-ai-send">发送</button></div>';
document.body.appendChild(btn); document.body.appendChild(box);
btn.onclick=function(){ box.style.display = box.style.display==="flex" ? "none" : "flex"; };
var log=box.querySelector("#bw-ai-log"), inp=box.querySelector("#bw-ai-in");
function add(cls,txt){ var d=document.createElement("div"); d.className=cls; d.textContent=txt; log.appendChild(d); log.scrollTop=log.scrollHeight; return d; }
function send(){
  var q=inp.value.trim(); if(!q) return; inp.value=""; add("u",q);
  for(var i=0;i<KB.length;i++) if(KB[i][0].test(q)){ add("a",KB[i][1]); return; }
  if(!ENDPOINT){ add("a",localAnswer(q)); return; }
  var wait=add("a","思考中…");
  fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:[{role:"user",content:q}]})})
    .then(function(r){return r.json();})
    .then(function(d){ wait.textContent=d.reply||localAnswer(q); })
    .catch(function(){ wait.textContent=localAnswer(q); });
}
box.querySelector("#bw-ai-send").onclick=send;
inp.addEventListener("keydown",function(e){ if(e.key==="Enter") send(); });
})();
