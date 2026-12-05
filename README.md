# 단모여

단국대 학생끼리 공모전, 스터디, 프로젝트 팀원을 찾고 팀 활동까지 돕는 웹앱입니다. "단국인, 같이 할 사람 여기 모여"에서 따온 이름이에요.
2026 CTL Membership 역량 공모전 「AI로 바꾸는 단국 라이프」 출품작입니다.

## 주요 기능
- 관심 분야와 역할에 맞는 모집글 추천과 알림
- 모집글과 지원 메시지 자동 번역 (유학생 참여)
- 회의 녹음으로 결정 사항, 할 일, 담당자, 기한 정리
- 단국대 홈페이지 공개 공지에서 교내 공모전 모아보기

## 현재 상태
화면 프로토타입 단계입니다. 모집글과 공지는 CTL 역량공모전을 빼고 예시 데이터이고, AI 기능은 아직 미리 정해 둔 결과를 보여줍니다.

## 시안
- 메인: 두 시안의 장점을 합친 버전
- [v1](v1/): 파란 카드형 (퀵메뉴, 공지 캐러셀, 팀 카드)
- [v2](v2/): MEALDO형 (스플래시, 온보딩, 스와이프 추천, 밑줄 탭)

## AI 기능
`api/ai.js`는 Vercel 서버 함수예요. Google Gemini API 무료 등급(`gemini-flash-lite-latest`)으로 세 가지를 처리해요.
- `minutes`: 회의 받아쓰기 글 → 요약, 결정 사항, 할 일과 담당자, 기한
- `draft`: 공모전 공고 → 모집글 제목, 소개, 필요한 역할, 마감일
- `translate`: 모집글 → 영어, 베트남어, 중국어

API 키는 Vercel 환경변수 `GEMINI_API_KEY`에만 넣어요. 서버에 연결되지 않으면 화면은 예시 결과를 보여 줘요.
회의 녹음은 브라우저 음성 인식(크롬, 사파리)으로 받아쓰고, 음성 파일은 서버로 보내지 않아요.

## 실행
`index.html`을 브라우저로 열면 됩니다.

## 사용한 자료
- 3D 아이콘: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT License)
- 글꼴: [Pretendard](https://github.com/orioncactus/pretendard) (SIL Open Font License)
