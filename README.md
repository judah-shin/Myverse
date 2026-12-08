# Myverse

개인 생산성 관리 웹앱. 분야 → 프로젝트 → 할 일 → 계획 → 메모 구조로 일정을 관리합니다.

**주소** https://myverse-lac.vercel.app

## 구조

| 파일 | 역할 |
|---|---|
| `index.html` | 앱 전체 (화면·로직·스타일이 한 파일에) |
| `api/data.js` | Supabase 읽기·쓰기 서버 함수. DB 키를 브라우저에 노출하지 않기 위해 둡니다 |
| `manifest.json`, `icon-*.png` | PWA 설치용 아이콘과 설정 |

외부 라이브러리를 쓰지 않습니다. CDN에서 받아오는 파일이 없습니다.

## Vercel 환경변수

| 이름 | 값 |
|---|---|
| `SUPABASE_URL` | Supabase 프로젝트 주소 |
| `SUPABASE_SERVICE_KEY` | Supabase Secret key (`sb_secret_...`) |

환경변수를 바꾼 뒤에는 재배포해야 반영됩니다.

데이터는 Worship Set List Supabase 프로젝트의 `myverse_data` 테이블에 들어갑니다.
RLS가 켜져 있고 정책이 없어서 서버 함수(Secret key)만 접근할 수 있습니다.

## 데이터 보관 방식

- 브라우저 localStorage에 즉시 저장하고, 1.5초 간격으로 묶어 서버에 올립니다
- 로컬과 서버 중 `_updatedAt`이 최신인 쪽을 씁니다. 오래된 쪽이 최신을 덮지 않습니다
- 상단 `📁 폴더` 버튼으로 백업 폴더를 지정하면 하루 한 번 자동 백업합니다
- 상단 상태 표시가 `● 동기화됨`이면 클라우드 저장이 정상입니다. `● 로컬 전용`이면 이 기기에만 저장되고 있습니다
