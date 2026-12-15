# Mens-hair

MEN'S HAIR - 서울·경기 남성 헤어 플랫폼 (HOME / STYLE / SALON / PRODUCT / MAGAZINE)

## 구성
- `index.html` : 단일 파일 사이트 (해시 라우팅, 모바일 우선)
- `supabase/migrations/` : 테이블, RLS, 샘플 데이터 SQL
- `docs/product-brief.md` : MEN'S HAIR 제품 원칙, 출시 단계, 허위 매장 금지 기준

## Supabase
- 프로젝트: `mens-hair` (ap-northeast-2), 테이블: `styles`, `salons`, `products`, `articles`
- 모든 테이블 RLS 활성화, 공개 읽기(select)만 허용
- `index.html`의 `SB` 값(URL, publishable 키)으로 REST 조회, 실패하면 내장 샘플 데이터로 대체
- STYLE 대표 사진은 `image_url`, 각도별 사진은 `images` JSON 배열에 등록합니다. 형식은 `[{"angle":"front","url":"https://..."},{"angle":"side","url":"https://..."}]`이며 `front`, `side`, `back` 사진이 준비된 경우에만 표시합니다.
- 직모·곱슬모 등 확인된 모질 태그만 `hair_types`에 넣어 검색 필터에 노출합니다. 실제 사진이나 편집 데이터가 없으면 샘플을 사실처럼 표시하지 않습니다.

## 공개 기능과 운영 범위
- MY PAGE의 찜 목록과 최근 본 스타일은 로그인 없이 브라우저 `localStorage`에 저장됩니다. 같은 브라우저·기기에서만 보이며 기기 간 동기화는 제공하지 않습니다.
- 스타일 전달 카드는 공유 시트 또는 클립보드 복사, 인쇄/PDF 저장을 지원합니다. 카드 입력 내용은 저장하거나 서버로 전송하지 않습니다.
- 미용실 입점 신청과 관리자 화면은 이번 공개 버전에서 제외했습니다. 정식 운영에는 인증·권한 정책과 안전한 제출 API가 필요합니다.
- AI STUDIO 화면은 사이트에서 제거했습니다. 기존 Supabase Edge Function 배포는 GitHub Pages 변경만으로 삭제되지 않으므로 Supabase 대시보드에서 별도로 비활성화해야 합니다.
- 스타일 탐색 필드(`hair_types`, `images`)와 확인되지 않은 데모 기사 수정 migration을 적용하려면 Supabase CLI에서 프로젝트 연결 후 `supabase db push`를 실행하세요. 이 migration은 콘텐츠를 채우지 않으며 실사진·모질 정보도 임의 생성하지 않습니다.

## 매일 AI 사이트 빌더
- `.github/workflows/daily-site-builder.yml`은 현재 자동 예약 실행을 꺼 두었습니다. API 키와 모델 ID를 준비한 뒤 Actions에서 수동 실행할 수 있습니다. 실행 시 Claude가 작은 개선 패치를 만들고 GPT가 검토·수정합니다.
- 검증 후 `index.html`만 `main`에 직접 커밋합니다. 변경이 없거나 안전 검사·스크립트 구문 검증에 실패하면 커밋하지 않습니다.
- 실행 횟수는 하루 1회로 제한되며 자동 재시도하지 않습니다. API 호출은 Claude 1회와 GPT 1회 이내입니다.
- 저장소 Settings → Secrets and variables → Actions에서 `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `OPENAI_API_KEY`, `OPENAI_MODEL`을 등록해야 합니다. 사용 가능한 모델 ID를 각 계정에 맞게 지정하세요.
- 워크플로가 `GITHUB_TOKEN`으로 `main`에 쓸 수 있도록 Settings → Actions → General → Workflow permissions에서 읽기·쓰기 권한을 허용해야 합니다. 보호 규칙이 직접 push를 막으면 자동 커밋은 실패하며 보호 규칙을 우회하지 않습니다.
- 모델 생성 패치는 `index.html` 하나, 최대 160줄 변경으로 제한합니다. 새 외부 호스트, 자격 증명 패턴, 동적 코드 실행 관련 변경은 거부합니다. 이 제한은 검토를 대체하지 않으며, 직접 `main`에 커밋하는 자동화에는 여전히 위험이 있습니다.
- 사이트 소스는 코드 생성·검토를 위해 Anthropic과 OpenAI에 전송됩니다. 두 서비스의 API 사용료가 발생합니다.

## 배포
GitHub Pages: Settings → Pages → Branch `main` / root
