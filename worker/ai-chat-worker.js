// Cloudflare Worker：本味日 AI客服（Workers AI 免费额度，每天10,000 Neurons，不绑卡）
// 部署：Cloudflare 控制台 Workers -> 创建 -> 粘贴本文件 -> 设置绑定 AI（变量名 AI）-> 部署
// 部署后把 Worker 地址填到网站 ai-chat.js 的 BENWEIRI_AI_ENDPOINT
const SYSTEM = `你是本味日·原果序的AI客服，简短中文回答。
产品：福建漳州漳浦水果4品：百香果（蓝星、钦蜜88）3斤/5斤装、台湾黑金刚莲雾2斤/4斤装、台湾西瓜凤梨2个/4个装、乌石荔枝酒（本季主打）。
福建宁德菌菇干货17品，0添加·无农药：鸡腿菇、牛肝菌¥315/斤(200克¥126)、特级红菇¥1020/斤(200克¥408)、羊肚菌肉厚¥390/斤薄¥405/斤(200克¥156/¥162)、鹿茸菇、茶树菇¥54/斤、猴头菇、精选笋尖、竹荪¥210/斤(200克¥84)、天然香菇¥57/斤、椴木香菇¥78/斤、天然花菇¥60/斤、姬松茸、宁莲子、银耳(1斤装)、椴木黑木耳¥63/斤、虫草花。
两个产地分开，不要混。不知道的价格让顾客看详情页，不要编造。不要提礼盒装。`;
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return new Response("ok", { headers: cors });
    try {
      const { message } = await request.json();
      const q = String(message || "").slice(0, 500);
      const out = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: q },
        ],
        max_tokens: 300,
      });
      return Response.json({ reply: out.response || "" }, { headers: cors });
    } catch (e) {
      return Response.json({ reply: "" }, { status: 200, headers: cors });
    }
  },
};
