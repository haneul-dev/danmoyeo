// Each mode has its own records. The prototype only stores them in this browser.
function createLocalWorkspace(storage, demo) {
  const scope = demo ? 'demo' : 'local';
  const key = `workspace.${scope}`;
  const defaults = { posts: [], applications: [], teams: [], hiddenTeams: [], alerts: [], keywords: [] };
  if (demo) {
    defaults.posts = [{
      id: 6, type: '프로젝트', title: '캠퍼스 길찾기 프로젝트 팀원 구해요', own: true,
      body: { ko: '교내 이동을 도와주는 지도 앱을 함께 만들어요.', en: 'Help us build a map app for getting around campus.' },
      originalLanguage: 'ko', due: '상시', ava: 'bear', author: '내가 쓴 글', global: true, sample: true,
      roles: [['작성자', 'mine'], ['개발', 'open'], ['디자인', 'open']], why: '내가 올린 모집글이에요.',
    }];
    defaults.applications = [
      { id: 101, postId: 6, direction: 'incoming', name: '서연', roleIndex: 2, status: 'pending', message: '지도 화면을 함께 디자인하고 싶어요.', sampleMessage: true },
      { id: 102, postId: 6, direction: 'incoming', name: '민준', roleIndex: 1, status: 'pending', message: '웹 개발을 맡을 수 있어요.', sampleMessage: true },
    ];
    for (let id = 1; id <= 5; id++) {
      const previous = storage.get(`application.${id}`, null);
      if (previous) defaults.applications.push({ ...previous, id: 200 + id, postId: id, direction: 'outgoing', status: 'pending', roleIndex: null });
    }
    defaults.keywords = ['공모전', 'AI'];
    defaults.alerts = [
      { id: 'demo-recruit', label: '디자인 자리가 빈 공모전 팀이 있어요', detail: '관심 분야 AI가 같아요', link: '#post-1' },
      { id: 'demo-deadline', label: 'CTL 역량공모전 제출 마감이 다가와요', detail: '교내 공모전', link: '#contests' },
      { id: 'demo-language', label: '회계원리 스터디가 언어 교환 짝을 찾고 있어요', detail: '베트남어에서 번역된 글이에요', link: '#post-2' },
    ].map((alert) => ({ ...alert, sample: true }));
  }
  const load = () => ({ ...structuredClone(defaults), ...storage.get(key, {}) });
  let data = load();
  return {
    scope, key,
    get data() { return data; },
    reload() { data = load(); },
    resetDemo() {
      if (!demo) return false;
      const clean = { ...structuredClone(defaults), reset: true };
      clean.applications = clean.applications.filter((item) => item.direction === 'incoming');
      if (!storage.set(key, clean)) return false;
      storage.removeByPrefix('team.demo.');
      storage.removeByPrefix('demo.');
      data = clean;
      return true;
    },
    change(edit) {
      const next = load();
      if (edit(next) === false || !storage.set(key, next)) return false;
      data = next;
      return true;
    },
    teamState(id, defaults) {
      const previous = demo && !data.reset && id < 3 ? storage.get(`team.${id}`, {}) : {};
      return { ...structuredClone(defaults), ...previous, ...storage.get(`team.${scope}.${id}`, {}) };
    },
    saveTeam(id, state) { return storage.set(`team.${scope}.${id}`, state); },
  };
}

function nextRecordId(records) {
  return records.reduce((candidate, record) => Math.max(candidate, record.id + 1), Date.now());
}

function makeLocalTeam(data, name, type, postId, members = [{ name: '나', icon: 'bear' }]) {
  const team = { id: nextRecordId(data.teams), name, title: name, type, postId, members, todos: [], checklist: [], custom: true };
  data.teams.push(team);
  return team;
}
