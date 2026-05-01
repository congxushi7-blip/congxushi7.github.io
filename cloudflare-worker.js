/**
 * 豚骨屋 — 预约通知 Cloudflare Worker
 *
 * 使用方法：
 * 1. 在 https://sct.ftqq.com 注册账号，获取 SendKey
 * 2. 将下方 SEND_KEY 替换为你的 Key
 * 3. 在 https://dash.cloudflare.com 创建 Worker，粘贴本文件内容并部署
 * 4. 部署后将 Worker 地址填入 index.html 的 WORKER_URL
 */

const SEND_KEY = '你的SendKey'; // ← 在这里填入你的 Server酱 SendKey

export default {
  async fetch(request) {
    // 仅接受 POST 请求
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    // 检查 Content-Type
    const contentType = request.headers.get('Content-Type') || '';
    if (!contentType.includes('application/json')) {
      return new Response('Expected JSON', { status: 400 });
    }

    let data;
    try {
      data = await request.json();
    } catch {
      return new Response('Invalid JSON', { status: 400 });
    }

    // 校验必填字段
    const { name, phone, date, guests } = data;
    if (!name || !phone || !date || !guests) {
      return new Response('Missing required fields', { status: 400 });
    }

    // 调用 Server酱 API 推送微信通知
    const resp = await fetch(`https://sctapi.ftqq.com/${SEND_KEY}.send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `🐷 豚骨屋新预约 — ${name}`,
        content: [
          `## 预约信息`,
          ``,
          `**姓名：**${name}`,
          `**电话：**${phone}`,
          `**日期：**${date}`,
          `**人数：**${guests} 位`,
          ``,
          `---`,
          `*来自豚骨屋官网预约表单*`,
        ].join('\n'),
      }),
    });

    const result = await resp.json();

    // 返回结果给前端（带 CORS 头）
    return new Response(JSON.stringify(result), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  },
};
