// Cloudflare Worker：本味日 AI客服（Workers AI 免费额度）
// 部署：Cloudflare 控制台 Workers -> benweiri-ai-kefu -> 粘贴本文件 -> 绑定 AI -> 部署
const SYSTEM = `你是本味日·原果序的AI客服，简短中文回答，只用下面事实，不要计算、不要编造。
两个产地分开：水果只有一个产地福建漳州漳浦；菌菇干货只有一个产地福建宁德。不要说菌菇有两个产地。
水果4品：百香果（蓝星、钦蜜88）3斤/5斤装、台湾黑金刚莲雾2斤/4斤装、台湾西瓜凤梨2个/4个装、乌石荔枝酒。四序全家福组合¥298。没有礼盒装。
宁德菌菇干货共17品，0添加·无农药，完整名单：鸡腿菇、牛肝菌、特级红菇、羊肚菌、鹿茸菇、茶树菇、猴头菇、精选笋尖、竹荪、天然香菇、椴木香菇、天然花菇、姬松茸、宁莲子、银耳、椴木黑木耳、虫草花。问有哪些必须答17品并列全名单。
200克规格只有四样，价格照抄不要换算：牛肝菌¥126、特级红菇¥408、羊肚菌¥156/¥162、竹荪¥84。其他菌菇没有200克规格；茶树菇¥54/斤、没有200克。
特级红菇¥1020/斤。不知道的价格让顾客看详情页。`;
const FACTS = [
  [/200\s*克|200g/i, "200克规格只有四样：牛肝菌¥126、特级红菇¥408、羊肚菌¥156/¥162、竹荪¥84。其他菌菇没有200克规格，如茶树菇¥54/斤。"],
  [/全家福|组合/, "四序全家福组合¥298，含百香果3斤、台湾黑金刚莲雾2斤、台湾西瓜凤梨2个、荔枝酒500ml×1瓶，全部来自福建漳州漳浦。"],
  [/礼盒/, "我们没有礼盒装；水果有四序全家福组合¥298，菌菇按规格购买。"],
  [/菌菇|蘑菇|干货|17\s*品|有哪些/, "宁德菌菇干货共17品：鸡腿菇、牛肝菌、特级红菇、羊肚菌、鹿茸菇、茶树菇、猴头菇、精选笋尖、竹荪、天然香菇、椴木香菇、天然花菇、姬松茸、宁莲子、银耳、椴木黑木耳、虫草花，0添加·无农药。"],
  [/产地|哪里|两个产地/, "两个产地分开：水果来自福建漳州漳浦，菌菇干货来自福建宁德。菌菇只有一个产地，就是福建宁德。"],
  [/红菇/, "特级红菇来自福建宁德，0添加·无农药，¥1020/斤，200克装¥408。"],
  [/茶树菇/, "茶树菇来自福建宁德，¥54/斤，没有200克规格。"],
];
export default {
  async fetch(request, env) {
    const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type"};
    if (request.method === "OPTIONS") return new Response(null, {headers:cors});
    const url = new URL(request.url);
    if (url.pathname === "/health") return Response.json({ok:true,service:"benweiri-ai-kefu",ai:!!env.AI},{headers:cors});
    if (request.method !== "POST") return new Response("ok",{headers:cors});
    try {
      const body = await request.json();
      const msgs = Array.isArray(body.messages) ? body.messages : [{role:"user",content:body.message||""}];
      const q = String((msgs[msgs.length-1]||{}).content||"").slice(0,500);
      for (const [re,ans] of FACTS) if (re.test(q)) return Response.json({reply:ans},{headers:cors});
      let out;
      try { out = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast",{messages:[{role:"system",content:SYSTEM},...msgs.slice(-6)],max_tokens:300}); }
      catch(e) { out = await env.AI.run("@cf/meta/llama-3.1-8b-instruct",{messages:[{role:"system",content:SYSTEM},...msgs.slice(-6)],max_tokens:300}); }
      return Response.json({reply:out.response||""},{headers:cors});
    } catch(e) { return Response.json({reply:""},{headers:cors}); }
  },
};
