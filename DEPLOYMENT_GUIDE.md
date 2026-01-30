# 냉장고 레시피 앱 - 배포 가이드

## 🚀 Netlify로 무료 배포하기

### 준비물
- GitHub 계정 (무료)
- Netlify 계정 (무료)

---

## 📋 배포 단계

### Step 1: GitHub에 코드 올리기

1. **GitHub 접속**
   - https://github.com 
   - 로그인 (없으면 회원가입)

2. **새 저장소 만들기**
   - 오른쪽 위 `+` 버튼 클릭
   - `New repository` 선택
   - Repository name: `fridge-recipe-app` (원하는 이름)
   - Public 선택
   - `Create repository` 클릭

3. **코드 업로드**
   
   **방법 A: 웹에서 직접 업로드**
   - `uploading an existing file` 클릭
   - 아래 파일들을 모두 드래그 앤 드롭:
     - `package.json`
     - `vite.config.js`
     - `index.html`
     - `netlify.toml`
     - `src/` 폴더 (main.jsx, App.jsx)
   - `Commit changes` 클릭

   **방법 B: Git 사용 (터미널)**
   ```bash
   # deploy 폴더에서 실행
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/fridge-recipe-app.git
   git push -u origin main
   ```

---

### Step 2: Netlify 배포

1. **Netlify 접속**
   - https://netlify.com
   - `Sign up` (GitHub 계정으로 로그인 추천)

2. **새 사이트 추가**
   - `Add new site` → `Import an existing project` 클릭
   - `GitHub` 선택
   - 저장소 권한 허용
   - `fridge-recipe-app` 저장소 선택

3. **빌드 설정**
   - Branch to deploy: `main`
   - Build command: `npm run build`
   - Publish directory: `dist`
   - `Deploy site` 클릭

4. **배포 완료! 🎉**
   - 2-3분 후 배포 완료
   - 링크 생성: `https://random-name-12345.netlify.app`

5. **도메인 변경 (선택)**
   - `Site settings` → `Change site name`
   - 원하는 이름으로 변경
   - 예: `https://오늘-뭐먹지.netlify.app`

---

## 📱 핸드폰에서 테스트

1. **브라우저 접속**
   - Chrome/Safari에서 링크 열기

2. **홈 화면에 추가**
   - Chrome: 메뉴 → `홈 화면에 추가`
   - Safari: 공유 → `홈 화면에 추가`
   - 진짜 앱처럼 사용 가능!

---

## 🔄 코드 수정 후 업데이트

1. **GitHub에 새 코드 업로드**
   - 수정된 파일만 다시 업로드
   - 또는 Git push

2. **자동 재배포**
   - Netlify가 자동으로 감지
   - 2-3분 후 새 버전 배포

---

## 💡 팁

### 커스텀 도메인 연결
- `myapp.com` 같은 도메인 구매 시
- Netlify에서 연결 가능
- 무료 HTTPS 자동 제공

### 환경 변수 설정
- API 키 같은 비밀 정보는
- Netlify 환경 변수에 저장
- `Site settings` → `Environment variables`

### 배포 상태 확인
- Netlify 대시보드에서 실시간 확인
- 에러 발생 시 로그 확인 가능

---

## ⚠️ 주의사항

1. **무료 플랜 제한**
   - 월 100GB 대역폭
   - 월 300분 빌드 시간
   - 개인 프로젝트엔 충분!

2. **자동 슬립 없음**
   - Heroku와 달리 항상 켜져있음
   - 접속이 느려지지 않음

3. **HTTPS 자동**
   - 보안 연결 자동 제공
   - 추가 설정 불필요

---

## 🆘 문제 해결

### 배포 실패 시
1. Netlify 빌드 로그 확인
2. 에러 메시지 복사
3. 해당 에러로 검색 또는 문의

### 흰 화면만 나올 때
1. 브라우저 콘솔 확인 (F12)
2. 자바스크립트 에러 확인
3. 경로 문제일 수 있음

### 로컬 스토리지 데이터
- 브라우저별로 별도 저장
- 크롬에서 추가한 데이터는 사파리에서 안 보임
- 이건 정상!

---

## 📞 도움이 필요하면

- GitHub 저장소 public으로 만들고
- 저장소 링크 공유
- 에러 메시지 스크린샷 보내기

축하합니다! 🎉
여러분의 앱이 전 세계 어디서나 접속 가능해졌어요!
