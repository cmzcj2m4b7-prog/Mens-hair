# Mens-hair

MEN'S HAIR - 서울·경기 남성 헤어 플랫폼 (HOME / STYLE / SALON / PRODUCT / MAGAZINE)

## 구성
- `index.html` : 단일 파일 사이트 (해시 라우팅, 모바일 우선)
- `supabase/migrations/` : 테이블, RLS, 샘플 데이터 SQL

## Supabase
- 프로젝트: `mens-hair` (ap-northeast-2), 테이블: `styles`, `salons`, `products`, `articles`
- 모든 테이블 RLS 활성화, 공개 읽기(select)만 허용
- `index.html`의 `SB` 값(URL, publishable 키)으로 REST 조회, 실패하면 내장 샘플 데이터로 대체
- 사진은 각 테이블의 `image_url` 컬럼에 URL을 넣으면 일러스트 대신 표시됩니다

## 배포
GitHub Pages: Settings → Pages → Branch `main` / root
