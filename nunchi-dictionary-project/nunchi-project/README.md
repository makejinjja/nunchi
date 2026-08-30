# 눈치사전

## 로컬 실행
npm install
npm run dev

## 배포
- Vercel: 이 저장소를 GitHub에 올린 뒤 vercel.com에서 Import (vercel.json이 자동 인식되어 라우팅이 정상 동작합니다)
- Netlify: 마찬가지로 GitHub 연결 후 배포 (public/_redirects가 자동 인식됩니다)

## 배포 후 꼭 할 일
1. index.html, public/sitemap.xml, public/robots.txt 안의 https://YOUR-DOMAIN.com 을 실제 배포 주소로 전부 교체
2. src/App.jsx의 setCanonical() 함수 안 YOUR-DOMAIN.com 도 교체
3. Google Search Console에 사이트 등록 + sitemap.xml 제출
4. public/privacy 페이지(개인정보처리방침)를 실제 서비스 정보로 채우기
