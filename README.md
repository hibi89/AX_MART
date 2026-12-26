# AXMART³ (AXMART CUBE)

업무를 어디까지 맡길 수 있는지 검증 근거와 함께 보여 주는 자율업무 마켓입니다. L4 업무의 권한과 예외 처리, L5 개선 후보의 검증과 배포 절차를 소개합니다.

[홈페이지](https://ax-mart.pages.dev/) · [최종 설계도](docs/AUTONOMY_BLUEPRINT.md) · [Codex 개발 인계](CODEX_START.md) · [현황](STATUS.md)

| 홈페이지 | 지금 확인할 수 있는 내용 |
| --- | --- |
| [AI 직원 마켓](https://ax-mart.pages.dev/#market) | 009 MatchDesk 정산 판단 5가지. 합성 자료를 쓰는 규칙 기반 체험 |
| [업무 능력 검증소](https://ax-mart.pages.dev/#features) | 실제 개발 버전의 테스트 기록과 아직 측정하지 않은 운영 지표 |
| [부품 마켓](https://ax-mart.pages.dev/#modules) | AXNODE, AX ZERO, Quality Engine 역할과 설계 |
| [업데이트 센터](https://ax-mart.pages.dev/#updates) | L5 후보 생성, 격리 검증, 승인과 복귀 절차 |

현재 공개 범위는 정적 미리보기입니다. 실제 L4 등급 부여, 채용, 원본 데이터 처리, 설치, 판매·다운로드, 회원가입는 열리지 않았습니다.

## 로컬 확인

Node.js 18 이상에서 외부 패키지 설치 없이 `npm test`와 `npm run build`를 실행합니다. `dist/index.html`을 열어 정산 결과와 네 메뉴의 통합 검색을 확인합니다. Cloudflare Pages 프로젝트는 기존 `ax-mart`이고 배포 대상은 `dist`입니다. [배포 확인](CLOUDFLARE_DEPLOY.md)과 [작업 인계](HANDOFF.md)를 참고하세요.
