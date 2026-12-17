# Premium AI Tetris

세 줄을 지우면 끝나는 짧은 미션형 테트리스입니다.

**바로 써 보기:** https://tetris-swsw.vercel.app

![Premium AI Tetris 화면](docs/preview.webp)

## 기능

- 이름을 입력하고 시작해 세 줄을 지우면 미션 성공
- 방향키로 이동과 회전, 스페이스로 즉시 하강
- 다음 블록 미리 보기, 일시정지, 다시 시작
- 성공하면 걸린 시간을 보여 주고 색종이 효과 재생
- 밝은 화면과 어두운 화면 전환

## 기술

- Next.js 16, React 19, TypeScript
- CSS Modules, canvas-confetti
- Google Apps Script와 구글 시트 (랭킹 저장)

## 실행

```bash
npm install
npm run dev
```

http://localhost:3000 에서 열립니다.

환경 변수는 `.env.local`에 넣습니다.

| 이름 | 용도 |
|---|---|
| `NEXT_PUBLIC_GAS_URL` | 랭킹을 저장하고 불러오는 Apps Script 웹 앱 주소 |

## 현재 상태

게임은 정상 작동합니다. 랭킹을 저장하는 구글 시트 연결은 끊겨 있어 순위가 표시되지 않습니다.
