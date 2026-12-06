// 단모여 AI 서버 함수 (Vercel). Google Gemini API(무료 등급)를 호출하고, 키는 환경변수 GEMINI_API_KEY에만 둔다.
const ALLOWED = ['https://haneul-dev.github.io', 'http://localhost', 'http://127.0.0.1'];
const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest';
const LANGS = { ko: '한국어', en: 'English', vi: 'Tiếng Việt', zh: '简体中文', ja: '日本語' };
const ROLES = ['기획', '개발', '디자인', '영상', '발표', '자료조사'];

const clip = (s, n) => String(s || '').slice(0, n);

function prompt(action, p) {
  if (action === 'minutes') {
    const names = (p.members || []).map((m) => clip(m, 20)).join(', ');
    return {
      system: '너는 대학생 팀 회의록을 정리하는 비서야. 반드시 JSON 하나만 출력해. 설명이나 코드블록 없이.',
      user: `팀원: ${names}\n오늘 날짜: ${clip(p.today, 20)}\n\n아래는 회의를 받아쓴 글이야. 받아쓰기 오류가 있을 수 있어.\n"""\n${clip(p.transcript, 6000)}\n"""\n\n다음 형식으로 정리해.\n{"summary":"한두 문장 요약, 해요체","decisions":["정한 것"],"todos":[{"task":"할 일, 15자 안팎","owner":"팀원 이름 중 하나, 모르면 빈 문자열","due":"M/D 형식, 모르면 빈 문자열"}]}\n할 일은 최대 8개. 회의에 나오지 않은 내용은 지어내지 마.`,
    };
  }
  if (action === 'draft') {
    return {
      system: '너는 대학생 팀원 모집글 초안을 쓰는 도우미야. 반드시 JSON 하나만 출력해. 설명이나 코드블록 없이.',
      user: `아래 공고를 보고 팀원 모집글 초안을 써 줘.\n"""\n${clip(p.notice, 3000)}\n"""\n오늘 날짜: ${clip(p.today, 20)}\n형식: {"title":"40자 이내 제목","body":"3~4줄 소개, 해요체, 줄바꿈은 \\n","roles":[${ROLES.map((r) => `"${r}"`).join(', ')} 중 필요한 것],"due":"YYYY-MM-DD, 공고에 마감이 없으면 빈 문자열"}\n공고에 없는 상금이나 날짜는 지어내지 마.`,
    };
  }
  if (action === 'translate') {
    const to = LANGS[p.to] || LANGS.en;
    return {
      system: '너는 번역기야. 반드시 JSON 하나만 출력해. 설명이나 코드블록 없이.',
      user: `다음 글을 ${to}로 자연스럽게 번역해. 줄바꿈은 그대로 유지해.\n"""\n${clip(p.text, 2000)}\n"""\n형식: {"text":"번역문"}`,
    };
  }
  return null;
}

function parseJSON(s) {
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('no json');
  return JSON.parse(s.slice(a, b + 1));
}

module.exports = async (req, res) => {
  const origin = req.headers.origin || '';
  if (ALLOWED.some((o) => origin.startsWith(o)) || origin.endsWith('.vercel.app')) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (!process.env.GEMINI_API_KEY) return res.status(503).json({ error: 'no key' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const pr = prompt(body.action, body);
  if (!pr) return res.status(400).json({ error: 'unknown action' });

  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: pr.system }] },
        contents: [{ role: 'user', parts: [{ text: pr.user }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 4000, responseMimeType: 'application/json' },
      }),
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: j.error?.message || 'upstream error' });
    const text = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
    const out = parseJSON(text);
    if (body.action === 'draft' && Array.isArray(out.roles)) out.roles = out.roles.filter((x) => ROLES.includes(x));
    return res.status(200).json(out);
  } catch (e) {
    return res.status(502).json({ error: String(e.message || e) });
  }
};
