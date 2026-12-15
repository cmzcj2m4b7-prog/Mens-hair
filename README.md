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
- 사진은 각 테이블의 `image_url` 컬럼에 URL을 넣으면 일러스트 대신 표시됩니다

## AI 제작 도우미 (Claude + GPT)
- 사이트의 `AI STUDIO` 화면에서 요청을 입력하면 `supabase/functions/ai-consult/` Edge Function이 Claude 초안을 만든 뒤 GPT가 실행 가능한 제안과 코드 예시로 정리합니다.
- 제안 전용 기능이며 저장소 파일을 자동 수정하거나 배포하지 않습니다. 실제 변경은 별도 개발·검토·배포가 필요합니다.
- 브라우저에는 공급자 API 키를 넣지 않습니다. Supabase의 함수 secrets에 `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_MODEL`, `OPENAI_MODEL`을 설정하세요. 모델 ID는 각 계정에서 사용할 수 있는 값을 지정해야 합니다.
- Supabase CLI에서 프로젝트를 연결한 뒤 마이그레이션, 비밀값, 함수를 적용·배포해야 상담 기능이 작동합니다.
- 프로젝트 ID: `ntroibxitnpeyspephjs`
  ```sh
  supabase login
  supabase link --project-ref ntroibxitnpeyspephjs
  supabase db push
  supabase secrets set --env-file .env.local
  supabase functions deploy ai-consult
  ```
- `.env.local`에 `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_MODEL`, `OPENAI_MODEL`을 적고 각 서비스에서 발급한 키와 사용 가능한 모델 ID로 채우세요. API 키를 채팅이나 저장소에 붙여 넣지 마세요.
- 요청은 IP별 시간당 5회로 제한되며, IP는 해시 처리해 저장합니다. 사용자가 입력한 요청은 답변 생성을 위해 Anthropic과 OpenAI에 전송됩니다.
- GitHub Pages는 화면만 호스팅합니다. API 키를 `index.html`에 입력하거나 공개 저장소에 커밋하지 마세요.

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
