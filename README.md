# loc — 가족 테스트용 IP 방문 기록

방문자는 **「오늘의 작은 발견」** 페이지만 보고, 서버는 접속 IP로 **MaxMind GeoLite2**와 **ipwho.is**를 각각 조회해 Supabase에 저장합니다. 관리용 비밀 URL에서 두 결과를 함께 확인합니다.

## 요구 사항

- Node.js 20+
- (나중에) [Supabase](https://supabase.com) 프로젝트
- (나중에) [MaxMind](https://www.maxmind.com) 무료 GeoLite2 라이선스 키

계정·키가 없어도 `npm run dev`로 사용자 페이지는 띄울 수 있습니다. 기록 저장과 MaxMind 조회는 환경 설정 후에 동작합니다.

## 빠른 시작 (로컬)

```bash
npm install
cp .env.example .env.local
```

`.env.local`에 아래 값을 채웁니다 (아직 없으면 비워 두어도 됩니다).

| 변수 | 설명 |
|------|------|
| `SUPABASE_URL` | Supabase Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role 키 (브라우저에 노출 금지) |
| `ADMIN_PATH` | 관리 페이지 경로 한 세그먼트 (예: `.env.example` 기본값) |
| `MAXMIND_ACCOUNT_ID` | MaxMind 계정 ID (Account summary에 표시된 숫자) |
| `MAXMIND_LICENSE_KEY` | Manage license keys의 GeoLite2 라이선스 키 |
| `GEOIP_TIMEOUT_MS` | (선택) ipwho.is 타임아웃, 기본 4500 |

### Supabase (나중에)

1. 프로젝트 생성 후 SQL Editor에서 다음을 순서대로 실행합니다.
   - `supabase/migrations/20261201000000_create_visits.sql`
   - `supabase/migrations/20261201010000_visits_dedup_index.sql`
   - `supabase/migrations/20261201020000_add_entry_path.sql`
2. API 설정에서 URL과 **service_role** 키를 `.env.local`에 넣습니다.

30일이 지난 행은 앱이 방문 기록 시 최대 1시간에 한 번 삭제를 시도합니다. 수동 정리는 SQL에서 `select public.purge_visits_older_than(30);` (service_role로 실행)을 사용할 수 있습니다.

### MaxMind DB (나중에)

```bash
npm run geo:update
```

`data/GeoLite2-City.mmdb`가 생성됩니다. 다운로드는 **Account ID + License key** HTTP Basic 인증을 사용합니다 (2024년 이후 MaxMind API). Vercel 배포 시 `prebuild`가 두 값이 있으면 자동으로 받습니다.

### 실행

```bash
npm run dev
```

- 사용자 페이지: [http://localhost:3000](http://localhost:3000), `/skidki`, `/rasprodazha` (동일 화면, 접속 경로만 기록)
- 관리 페이지: `http://localhost:3000/<ADMIN_PATH>` (`ADMIN_PATH`는 슬래시 없이 한 단계 경로)

`localhost`에서는 IP가 비어 있거나 사설 IP인 경우가 많아 GeoIP 실패가 정상입니다.

## 동작 요약

- 같은 **IP + 접속 경로** 조합은 **10분** 안에 한 번만 저장합니다.
- **30일** 지난 기록은 백그라운드로 삭제합니다.
- 두 GeoIP 결과는 합치지 않고 각각 저장·표시합니다.
- 관리 URL만 알면 누구나 볼 수 있으므로 주소를 공유하지 마세요.

## 스크립트

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 |
| `npm test` | 단위 테스트 |
| `npm run geo:update` | GeoLite2 City DB 다운로드 |

## 배포 (Vercel)

환경 변수를 로컬과 동일하게 넣고, `MAXMIND_ACCOUNT_ID`와 `MAXMIND_LICENSE_KEY`를 설정하면 빌드 때 DB를 받습니다. `outputFileTracingIncludes`로 `.mmdb`가 번들에 포함됩니다.

This product includes GeoLite2 Data created by MaxMind, available from [maxmind.com](https://www.maxmind.com).