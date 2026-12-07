/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * AI 行程生成控制器（硅基流动）
 */

const { wangRes, wangParseObject } = require('../utils/wang_common');

const WANG_AI_URL = 'https://api.siliconflow.cn/v1/chat/completions';
const WANG_AI_TIMEOUT = 60 * 1000;

// 从模型返回文本中截取 JSON
function wangExtractJson(wang_text) {
  const wang_clean = String(wang_text || '')
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();
  const wang_start = wang_clean.indexOf('{');
  const wang_end = wang_clean.lastIndexOf('}');
  if (wang_start === -1 || wang_end === -1 || wang_end <= wang_start) return null;
  return wang_clean.slice(wang_start, wang_end + 1);
}

// 生成行程
async function wangGenerateTrip(wang_req, wang_res) {
  const wang_apiKey = process.env.SILICONFLOW_API_KEY;
  if (!wang_apiKey) {
    return wangRes(wang_res, 1, '未配置 SILICONFLOW_API_KEY');
  }

  try {
    const wang_body = wang_req.body || {};
    const wang_spots = Array.isArray(wang_body.spots) ? wang_body.spots : [];
    const wang_preferences = wangParseObject(wang_body.preferences);
    const wang_pace = String(wang_body.pace || '轻松').trim() || '轻松';

    let wang_days = parseInt(wang_body.days, 10);
    if (!Number.isInteger(wang_days) || wang_days < 1) wang_days = 1;
    if (wang_days > 7) wang_days = 7;

    const wang_spotsText = wang_spots.length
      ? wang_spots.map((wang_spot) => {
        const wang_name = String((wang_spot && wang_spot.name) || '').trim();
        const wang_tags = Array.isArray(wang_spot && wang_spot.tags) ? wang_spot.tags.join('/') : '';
        return wang_name + (wang_tags ? '（' + wang_tags + '）' : '');
      }).filter(Boolean).join('、')
      : '无';

    const wang_prefText = Object.keys(wang_preferences).length
      ? Object.keys(wang_preferences).map((wang_key) => wang_key + ':' + wang_preferences[wang_key]).join('、')
      : '无';

    const wang_systemPrompt = '你是大连本地旅行规划师，只输出 JSON，不要 markdown 代码块和解释。';
    const wang_userPrompt = [
      '请为游客规划大连 ' + wang_days + ' 天行程，节奏：' + wang_pace + '。',
      '已选景点：' + wang_spotsText,
      '兴趣偏好（标签:权重）：' + wang_prefText,
      '要求：',
      '1. 输出格式：{"title":"...","days":' + wang_days + ',"items":[{"time":"上午","spotName":"...","activity":"一句话","tip":"一条提示"}]}',
      '2. 每天安排 3-5 个时段，time 使用上午/中午/下午/傍晚/晚上等。',
      '3. 不要编造不存在的大连景点；已选景点不足时，可从大连同类景点补充，并在对应 item 中增加 "supplement": true。',
      '4. 只输出 JSON 对象，不要任何额外文字。'
    ].join('\n');

    const wang_controller = new AbortController();
    const wang_timer = setTimeout(() => wang_controller.abort(), WANG_AI_TIMEOUT);

    let wang_response;
    try {
      wang_response = await fetch(WANG_AI_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + wang_apiKey
        },
        body: JSON.stringify({
          model: process.env.SILICONFLOW_MODEL,
          messages: [
            { role: 'system', content: wang_systemPrompt },
            { role: 'user', content: wang_userPrompt }
          ],
          temperature: 0.6,
          stream: false
        }),
        signal: wang_controller.signal
      });
    } finally {
      clearTimeout(wang_timer);
    }

    if (!wang_response.ok) {
      const wang_errorText = await wang_response.text().catch(() => '');
      console.error('[wang] AI 接口返回异常:', wang_response.status, wang_errorText.slice(0, 300));
      return wangRes(wang_res, 1, 'AI 接口请求失败（HTTP ' + wang_response.status + '）', {
        raw: wang_errorText.slice(0, 200)
      });
    }

    const wang_result = await wang_response.json();
    const wang_content = wang_result && wang_result.choices && wang_result.choices[0]
      && wang_result.choices[0].message ? wang_result.choices[0].message.content : '';

    const wang_jsonText = wangExtractJson(wang_content);
    if (!wang_jsonText) {
      console.error('[wang] AI 返回内容无法解析:', String(wang_content).slice(0, 300));
      return wangRes(wang_res, 1, '行程解析失败：AI 未返回有效 JSON', {
        raw: String(wang_content).slice(0, 200)
      });
    }

    let wang_parsed;
    try {
      wang_parsed = JSON.parse(wang_jsonText);
    } catch (wang_error) {
      console.error('[wang] AI 行程 JSON 解析失败:', wang_error.message, wang_jsonText.slice(0, 300));
      return wangRes(wang_res, 1, '行程解析失败：JSON 格式不正确', {
        raw: String(wang_content).slice(0, 200)
      });
    }

    const wang_items = Array.isArray(wang_parsed.items)
      ? wang_parsed.items.map((wang_item) => {
        const wang_obj = {
          time: String((wang_item && wang_item.time) || ''),
          spotName: String((wang_item && wang_item.spotName) || ''),
          activity: String((wang_item && wang_item.activity) || ''),
          tip: String((wang_item && wang_item.tip) || '')
        };
        if (wang_item && wang_item.supplement) wang_obj.supplement = true;
        return wang_obj;
      })
      : [];

    if (wang_items.length === 0) {
      return wangRes(wang_res, 1, '行程解析失败：AI 返回的行程内容为空', {
        raw: String(wang_content).slice(0, 200)
      });
    }

    wangRes(wang_res, 0, '行程生成成功', {
      title: String(wang_parsed.title || '大连 ' + wang_days + ' 日游'),
      days: wang_days,
      items: wang_items,
      source: 'llm'
    });
  } catch (wang_error) {
    console.error('[wang] AI 行程生成失败:', wang_error);
    const wang_msg = wang_error.name === 'AbortError'
      ? 'AI 行程生成超时（60 秒）'
      : 'AI 行程生成失败: ' + wang_error.message;
    wangRes(wang_res, 1, wang_msg);
  }
}

module.exports = { wangGenerateTrip };
