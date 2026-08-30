import { useState, useMemo, useEffect, useCallback } from "react";
import {
  Search,
  ArrowLeft,
  TrendingUp,
  Filter,
  MessageCircle,
  List,
  Home,
  ChevronDown,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

/* ────────────────────────────────────────────
   SEO 유틸 — 슬러그 생성, document title/meta 업데이트
   (실제 배포 시 이 로직이 각 "표현" 페이지에 고유 URL을 부여합니다)
   ──────────────────────────────────────────── */
function slugify(phrase) {
  return encodeURIComponent(phrase.trim().replace(/\s+/g, "-"));
}

function setMetaTag(name, content, isProperty = false) {
  const attr = isProperty ? "property" : "name";
  let tag = document.head.querySelector(`meta[${attr}="${name}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attr, name);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function setCanonical(path) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  // 실제 배포 시 아래 origin을 실제 도메인으로 교체하세요
  link.setAttribute("href", `https://nunchi-project-six.vercel.app${path}`);
}

function useSeo({ title, description, path }) {
  useEffect(() => {
    document.title = title;
    setMetaTag("description", description);
    setMetaTag("og:title", title, true);
    setMetaTag("og:description", description, true);
    setMetaTag("og:type", "website", true);
    setMetaTag("twitter:card", "summary", true);
    setCanonical(path);
  }, [title, description, path]);
}

/* ────────────────────────────────────────────
   더미 데이터 — "사회생활 말" 표현 사전
   ──────────────────────────────────────────── */
const PHRASES = [
  {
    id: 1,
    phrase: "한번 고민해볼게요",
    category: "상사",
    meaning:
      "거의 확정적인 거절입니다. '고민'이라는 단어는 여지를 남기는 것처럼 보이지만, 실제로는 결정을 미루거나 완곡하게 no를 전하는 표현이에요.",
    response:
      "\"네, 편하실 때 말씀 주세요!\"라고 부담을 덜어주면서, 다른 대안을 함께 준비해두는 게 좋아요.",
    tone: "완곡 거절",
    popularity: 98,
  },
  {
    id: 2,
    phrase: "나쁘지 않네요",
    category: "회의",
    meaning:
      "칭찬처럼 들리지만 사실 '적당히 괜찮다' 수준의 미온적 평가예요. 열렬한 동의는 아니라는 뜻이 숨어 있습니다.",
    response:
      "\"어떤 부분을 더 보완하면 좋을까요?\"라고 물어 구체적인 피드백을 유도해보세요.",
    tone: "미온적 평가",
    popularity: 87,
  },
  {
    id: 3,
    phrase: "다음에 밥 한번 먹어요",
    category: "인사치레",
    meaning:
      "대부분 실제 약속을 잡자는 의미가 아니라 헤어질 때의 의례적인 인사말이에요. 진짜 약속이면 날짜를 바로 제안합니다.",
    response:
      "가벼운 인사로 받아들이고 \"네, 좋아요!\" 정도로 화답하면 됩니다. 굳이 날짜를 먼저 잡으려 하지 않아도 돼요.",
    tone: "의례적 인사",
    popularity: 92,
  },
  {
    id: 4,
    phrase: "시간 되실 때 확인 부탁드려요",
    category: "카톡/메일",
    meaning:
      "정중하게 표현했지만 사실은 '오늘 안에' 또는 '빨리' 확인해달라는 뜻인 경우가 많아요. 업무 메일에서 특히 그렇습니다.",
    response:
      "가능한 한 빠르게 확인 후 \"확인했습니다, ○○시까지 회신드릴게요\"처럼 타임라인을 알려주세요.",
    tone: "완곡 재촉",
    popularity: 95,
  },
  {
    id: 5,
    phrase: "그건 좀 어려울 것 같은데요",
    category: "회의",
    meaning:
      "명확한 반대·불가 의사예요. '어려울 것 같다'는 표현으로 직접적인 거절의 뉘앙스를 완화한 것입니다.",
    response:
      "\"어떤 부분이 어려우신지 여쭤봐도 될까요?\"로 이유를 파악하고 대안을 함께 찾는 게 좋아요.",
    tone: "완곡 거절",
    popularity: 81,
  },
  {
    id: 6,
    phrase: "역시 대단하시네요",
    category: "회식",
    meaning:
      "맥락에 따라 진심 어린 칭찬일 수도, 가벼운 비꼼일 수도 있어요. 표정과 톤을 함께 살펴야 정확히 해석할 수 있습니다.",
    response:
      "일단 \"감사합니다 :)\"로 가볍게 받고, 분위기를 보며 대화를 이어가는 게 안전해요.",
    tone: "맥락 의존",
    popularity: 74,
  },
  {
    id: 7,
    phrase: "굳이 그렇게까지 안 하셔도 되는데",
    category: "상사",
    meaning:
      "겉으론 배려처럼 보이지만, 실제로는 '이미 다 해놨으면서 왜 또 손댔냐'는 뉘앙스가 섞인 경우가 많아요.",
    response:
      "\"확인 차 다시 살펴봤어요, 혹시 방향이 다르면 말씀해주세요\"처럼 의도를 부드럽게 설명하면 좋아요.",
    tone: "완곡 지적",
    popularity: 69,
  },
  {
    id: 8,
    phrase: "저는 상관없어요, 편하신 대로 하세요",
    category: "회의",
    meaning:
      "말 그대로일 수도 있지만, 은근히 선호가 있는데 갈등을 피하려 양보하는 경우도 많아요.",
    response:
      "\"그래도 혹시 선호하시는 쪽 있으세요?\"라고 한 번 더 물어보면 상대의 진짜 의견을 들을 수 있어요.",
    tone: "완곡 양보",
    popularity: 77,
  },
  {
    id: 9,
    phrase: "요즘 많이 바쁘시죠?",
    category: "카톡/메일",
    meaning:
      "안부 인사일 수도 있지만, 업무 요청 전 밑밥을 까는 표현으로도 자주 쓰여요. 뒤에 부탁이 이어질 확률이 높습니다.",
    response:
      "\"네, 조금요! 무슨 일이세요?\"처럼 다음 말을 자연스럽게 유도해보세요.",
    tone: "요청 전조",
    popularity: 83,
  },
  {
    id: 10,
    phrase: "생각보다 괜찮네요?",
    category: "회식",
    meaning:
      "'?'가 붙으면서 원래 기대치가 낮았음을 은근히 드러내는 표현이에요. 칭찬이지만 살짝 뼈가 있을 수 있어요.",
    response:
      "너무 진지하게 받지 말고 \"그쵸? 저도 놀랐어요ㅎㅎ\"처럼 가볍게 넘기는 게 자연스러워요.",
    tone: "뼈 있는 칭찬",
    popularity: 71,
  },
];

// 각 표현에 고유 슬러그 부여 (예: /phrase/한번-고민해볼게요) — 검색엔진이 개별 페이지로 인식하는 단위
const PHRASES_WITH_SLUG = PHRASES.map((p) => ({ ...p, slug: slugify(p.phrase) }));

const CATEGORIES = ["전체", ...Array.from(new Set(PHRASES.map((p) => p.category)))];

/* ────────────────────────────────────────────
   공용 컴포넌트
   ──────────────────────────────────────────── */
function Header({ view, onNavigate }) {
  return (
    <header className="site-header">
      <button className="brand" onClick={() => onNavigate("main")}>
        <Sparkles className="icon" style={{ color: "var(--primary)" }} />
        <span>눈치사전</span>
      </button>
      <nav className="nav">
        <button
          className={`nav-link ${view === "main" ? "active" : ""}`}
          onClick={() => onNavigate("main")}
        >
          <Home className="icon" />
          <span>홈</span>
        </button>
        <button
          className={`nav-link ${view === "list" ? "active" : ""}`}
          onClick={() => onNavigate("list")}
        >
          <List className="icon" />
          <span>전체 표현</span>
        </button>
      </nav>
    </header>
  );
}

function SearchBar({ value, onChange, onSubmit, placeholder }) {
  return (
    <form
      className="search-bar"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <Search className="icon" style={{ color: "var(--sub)" }} />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      <button type="submit" className="btn">
        해석하기
      </button>
    </form>
  );
}

function PhraseCard({ item, onClick }) {
  return (
    <button
      className="phrase-card"
      onClick={onClick}
      aria-label={`${item.phrase} 뜻 알아보기`}
    >
      <div className="phrase-card-top">
        <span className="tag">{item.category}</span>
        <span className="tone">{item.tone}</span>
      </div>
      <p className="phrase-text">"{item.phrase}"</p>
      <p className="phrase-preview">{item.meaning.slice(0, 38)}…</p>
    </button>
  );
}

function ResultPanel({ item, onBack, onList }) {
  return (
    <section className="result-panel">
      <button className="back-link" onClick={onBack} aria-label="이전 화면으로 돌아가기">
        <ArrowLeft className="icon" />
        <span>돌아가기</span>
      </button>

      <div className="result-card">
        <div className="phrase-card-top">
          <span className="tag">{item.category}</span>
          <span className="tone">{item.tone}</span>
        </div>
        <h2 className="result-phrase">"{item.phrase}"</h2>

        <div className="result-block">
          <h3>
            <MessageCircle className="icon icon-sm" />
            숨은 의미
          </h3>
          <p>{item.meaning}</p>
        </div>

        <div className="result-block">
          <h3>
            <Sparkles className="icon icon-sm" />
            이렇게 대응해보세요
          </h3>
          <p>{item.response}</p>
        </div>
      </div>

      <button className="btn btn-secondary" onClick={onList}>
        다른 표현도 보기
      </button>
    </section>
  );
}

function FilterBar({ category, setCategory, sort, setSort }) {
  return (
    <div className="filter-bar">
      <div className="filter-field">
        <Filter className="icon icon-sm" style={{ color: "var(--sub)" }} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <ChevronDown className="icon icon-sm chevron" />
      </div>
      <div className="filter-field">
        <TrendingUp className="icon icon-sm" style={{ color: "var(--sub)" }} />
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="popularity">인기순</option>
          <option value="alpha">가나다순</option>
        </select>
        <ChevronDown className="icon icon-sm chevron" />
      </div>
    </div>
  );
}

function Footer({ onNavigate }) {
  return (
    <footer className="site-footer">
      <p>눈치사전 — 사회생활 속 애매한 말들을 정리합니다.</p>
      <button className="footer-link" onClick={() => onNavigate("privacy")}>
        개인정보처리방침
      </button>
    </footer>
  );
}

function PrivacyPage({ onBack }) {
  return (
    <section className="result-panel">
      <button className="back-link" onClick={onBack} aria-label="이전 화면으로 돌아가기">
        <ArrowLeft className="icon" />
        <span>돌아가기</span>
      </button>
      <div className="result-card">
        <div className="phrase-card-top">
          <ShieldCheck className="icon icon-sm" style={{ color: "var(--primary)" }} />
        </div>
        <h2 className="result-phrase" style={{ fontSize: 22 }}>
          개인정보처리방침 (초안)
        </h2>
        <div className="result-block">
          <h3>이 페이지에 대해</h3>
          <p>
            아래 내용은 초안 템플릿입니다. 실제 배포 전 서비스명, 수집 항목,
            쿠키·광고(Google AdSense) 사용 여부, 문의처 등을 실제 정보로
            채워 넣고 필요 시 법률 검토를 받으세요.
          </p>
        </div>
        <div className="result-block">
          <h3>수집하는 정보</h3>
          <p>
            (예시) 본 사이트는 검색어, 방문 페이지, 기기 정보 등을 Google
            AdSense 및 유사 서비스의 쿠키를 통해 수집할 수 있습니다.
          </p>
        </div>
        <div className="result-block">
          <h3>쿠키 및 광고</h3>
          <p>
            (예시) 제3자 벤더(Google 포함)가 쿠키를 사용해 사용자의 이전
            방문 기록을 기반으로 광고를 게재할 수 있습니다. 사용자는 Google
            광고 설정 페이지에서 맞춤 광고를 비활성화할 수 있습니다.
          </p>
        </div>
        <div className="result-block">
          <h3>문의</h3>
          <p>(예시) 개인정보 관련 문의: contact@YOUR-DOMAIN.com</p>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────
   메인 App
   ──────────────────────────────────────────── */
/* ────────────────────────────────────────────
   실제 경로 기반 라우팅 (History API)
   /            → 메인
   /list        → 전체 목록
   /phrase/:slug → 결과(표현 상세)
   /privacy     → 개인정보처리방침

   실배포 시 호스팅에 "모든 경로를 index.html로 서빙"하는
   리라이트 규칙이 함께 있어야 새로고침/직접 접속에서도 정상 동작합니다.
   (Netlify: public/_redirects, Vercel: vercel.json — 프로젝트에 포함해뒀어요)
   ──────────────────────────────────────────── */
function parsePath(pathname) {
  const clean = pathname.replace(/^\/+/, "");
  const [head, ...rest] = clean.split("/");
  if (head === "list") return { view: "list" };
  if (head === "privacy") return { view: "privacy" };
  if (head === "phrase" && rest[0]) return { view: "result", slug: rest[0] };
  return { view: "main" };
}

export default function App() {
  const [route, setRoute] = useState(() => parsePath(window.location.pathname));
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("전체");
  const [sort, setSort] = useState("popularity");
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const onPopState = () => setRoute(parsePath(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const goToPath = useCallback((path) => {
    window.history.pushState({}, "", path);
    setRoute(parsePath(path));
    window.scrollTo(0, 0);
  }, []);

  const navigate = useCallback(
    (target) => {
      setNotFound(false);
      if (target === "main") {
        setQuery("");
        goToPath("/");
      } else {
        goToPath(`/${target}`);
      }
    },
    [goToPath]
  );

  const openPhrase = useCallback(
    (item) => {
      setNotFound(false);
      goToPath(`/phrase/${item.slug}`);
    },
    [goToPath]
  );

  const view = route.view;
  const selected =
    view === "result" ? PHRASES_WITH_SLUG.find((p) => p.slug === route.slug) : null;

  const topPhrases = useMemo(
    () => [...PHRASES_WITH_SLUG].sort((a, b) => b.popularity - a.popularity).slice(0, 6),
    []
  );

  const filteredList = useMemo(() => {
    let list = [...PHRASES_WITH_SLUG];
    if (category !== "전체") list = list.filter((p) => p.category === category);
    if (sort === "popularity") list.sort((a, b) => b.popularity - a.popularity);
    else list.sort((a, b) => a.phrase.localeCompare(b.phrase, "ko"));
    return list;
  }, [category, sort]);

  function handleSearch() {
    const q = query.trim();
    if (!q) return;
    const match = PHRASES_WITH_SLUG.find(
      (p) => p.phrase.includes(q) || q.includes(p.phrase) || p.meaning.includes(q)
    );
    if (match) {
      openPhrase(match);
    } else {
      setNotFound(true);
    }
  }

  // 라우트별 title / meta description — 실배포 시 검색 결과·공유 미리보기에 노출됨
  const seoMap = {
    main: {
      title: "눈치사전 — 그 말, 진짜 무슨 뜻일까요?",
      description: "애매한 사회생활 표현을 입력하면 숨은 의미와 대응법을 알려주는 눈치사전.",
      path: "/",
    },
    list: {
      title: "전체 표현 목록 | 눈치사전",
      description: "사회생활에서 자주 듣는 애매한 말들을 카테고리·인기순으로 모아봤어요.",
      path: "/list",
    },
    result: {
      title: selected ? `"${selected.phrase}" 무슨 뜻? | 눈치사전` : "눈치사전",
      description: selected ? selected.meaning.slice(0, 80) : "",
      path: selected ? `/phrase/${selected.slug}` : "/",
    },
    privacy: {
      title: "개인정보처리방침 | 눈치사전",
      description: "눈치사전의 개인정보 수집 및 이용에 관한 안내입니다.",
      path: "/privacy",
    },
  };
  useSeo(seoMap[view] || seoMap.main);

  return (
    <div className="app-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800&display=swap');

        :root{
          --primary:#2383E2;
          --text:#191919;
          --sub:#787774;
          --bg:#FFFFFF;
          --surface:#F7F6F3;
          --border:#E9E9E7;
        }

        .app-root{
          font-family:'Inter',sans-serif;
          letter-spacing:-0.01em;
          background:var(--bg);
          color:var(--text);
          min-height:100vh;
          display:flex;
          flex-direction:column;
        }
        .app-root *{ box-sizing:border-box; }
        h1,h2,h3{ font-weight:800; margin:0; }

        .icon{ width:24px; height:24px; fill:none; stroke:currentColor; stroke-width:1.5; stroke-linecap:round; stroke-linejoin:round; }
        .icon-sm{ width:18px; height:18px; }

        /* Header */
        .site-header{
          display:flex; align-items:center; justify-content:space-between;
          padding:16px 24px; border-bottom:1px solid var(--border);
          position:sticky; top:0; background:var(--bg); z-index:10;
        }
        .brand{
          display:flex; align-items:center; gap:8px;
          background:none; border:none; cursor:pointer;
          font-family:'Inter',sans-serif; font-weight:800; font-size:18px; color:var(--text);
        }
        .nav{ display:flex; gap:4px; }
        .nav-link{
          display:flex; align-items:center; gap:6px;
          background:none; border:none; cursor:pointer;
          padding:8px 12px; border-radius:8px; color:var(--sub);
          font-family:'Inter',sans-serif; font-weight:500; font-size:14px;
        }
        .nav-link .icon{ width:18px; height:18px; }
        .nav-link.active{ background:var(--surface); color:var(--text); font-weight:700; }

        /* Hero / main */
        .hero{ padding:56px 24px 32px; text-align:center; max-width:640px; margin:0 auto; }
        .hero h1{ font-size:32px; line-height:1.3; }
        .hero h1 .highlight{ color:var(--primary); }
        .hero p{ color:var(--sub); margin-top:12px; font-size:15px; }

        .search-bar{
          display:flex; align-items:center; gap:10px;
          background:var(--surface); border:1px solid var(--border);
          border-radius:12px; padding:10px 14px; margin-top:28px;
          max-width:560px; margin-left:auto; margin-right:auto;
        }
        .search-bar input{
          flex:1; border:none; background:none; outline:none;
          font-family:'Inter',sans-serif; font-size:15px; color:var(--text);
        }
        .search-bar input::placeholder{ color:var(--sub); }

        .not-found{
          max-width:560px; margin:16px auto 0; text-align:center;
          color:var(--sub); font-size:14px;
        }

        .btn{
          border-radius:10px; padding:12px 20px; font-weight:700;
          background:var(--primary); color:#fff; border:none;
          box-shadow:0 6px 14px rgba(0,0,0,.25); cursor:pointer;
          transition:.15s; font-family:'Inter',sans-serif; font-size:14px;
          white-space:nowrap;
        }
        .btn:hover{ transform:translateY(-1px); box-shadow:0 8px 18px rgba(0,0,0,.3); }
        .btn-secondary{
          background:var(--bg); color:var(--primary); border:1px solid var(--border);
          box-shadow:none; margin-top:24px;
        }
        .btn-secondary:hover{ box-shadow:0 4px 10px rgba(0,0,0,.1); }

        /* Sections */
        .section{ padding:8px 24px 48px; max-width:960px; margin:0 auto; width:100%; }
        .section-title{
          display:flex; align-items:center; gap:8px;
          font-size:16px; color:var(--sub); font-weight:700; margin-bottom:16px;
        }
        .grid{
          display:grid; gap:14px;
          grid-template-columns:repeat(auto-fill, minmax(240px, 1fr));
        }

        .phrase-card{
          text-align:left; background:var(--surface); border:1px solid var(--border);
          border-radius:12px; padding:16px; cursor:pointer; transition:.15s;
          font-family:'Inter',sans-serif; display:flex; flex-direction:column; gap:8px;
        }
        .phrase-card:hover{ transform:translateY(-2px); border-color:var(--primary); }
        .phrase-card-top{ display:flex; justify-content:space-between; align-items:center; }
        .tag{
          background:#fff; border:1px solid var(--border); border-radius:6px;
          padding:2px 8px; font-size:12px; color:var(--sub); font-weight:500;
        }
        .tone{ font-size:12px; color:var(--primary); font-weight:700; }
        .phrase-text{ font-weight:700; font-size:15px; margin:0; }
        .phrase-preview{ font-size:13px; color:var(--sub); margin:0; line-height:1.5; }

        /* List view */
        .filter-bar{ display:flex; gap:10px; margin-bottom:20px; flex-wrap:wrap; }
        .filter-field{
          display:flex; align-items:center; gap:6px;
          background:var(--surface); border:1px solid var(--border);
          border-radius:10px; padding:8px 12px; position:relative;
        }
        .filter-field select{
          border:none; background:none; outline:none; appearance:none;
          font-family:'Inter',sans-serif; font-size:14px; color:var(--text);
          padding-right:16px; cursor:pointer;
        }
        .chevron{ color:var(--sub); margin-left:-14px; pointer-events:none; }

        /* Result view */
        .result-panel{ padding:32px 24px 64px; max-width:640px; margin:0 auto; }
        .back-link{
          display:flex; align-items:center; gap:6px; background:none; border:none;
          cursor:pointer; color:var(--sub); font-family:'Inter',sans-serif;
          font-size:14px; font-weight:500; margin-bottom:20px;
        }
        .back-link .icon{ width:18px; height:18px; }
        .result-card{
          background:var(--surface); border:1px solid var(--border);
          border-radius:16px; padding:28px;
        }
        .result-phrase{ font-size:24px; margin:14px 0 24px; }
        .result-block{ margin-top:20px; }
        .result-block h3{
          display:flex; align-items:center; gap:6px;
          font-size:14px; color:var(--primary); margin-bottom:8px;
        }
        .result-block p{ font-size:15px; line-height:1.7; margin:0; color:var(--text); }

        /* Footer */
        .site-footer{
          border-top:1px solid var(--border); padding:20px 24px;
          text-align:center; color:var(--sub); font-size:13px; margin-top:auto;
          display:flex; flex-direction:column; gap:8px; align-items:center;
        }
        .footer-link{
          background:none; border:none; cursor:pointer; color:var(--sub);
          font-family:'Inter',sans-serif; font-size:12px; text-decoration:underline;
          padding:0;
        }
        .footer-link:hover{ color:var(--primary); }

        @media (max-width:600px){
          .hero h1{ font-size:24px; }
          .nav-link span{ display:none; }
          .search-bar{ flex-wrap:wrap; }
          .search-bar .btn{ width:100%; }
        }
      `}</style>

      <Header view={view} onNavigate={navigate} />

      {view === "main" && (
        <>
          <div className="hero">
            <h1>
              그 말, <span className="highlight">진짜 무슨 뜻</span>일까요?
            </h1>
            <p>애매한 사회생활 표현을 입력하면 숨은 의미와 대응법을 알려드려요.</p>
            <SearchBar
              value={query}
              onChange={setQuery}
              onSubmit={handleSearch}
              placeholder="예) 한번 고민해볼게요"
            />
            {notFound && (
              <p className="not-found">
                아직 등록되지 않은 표현이에요. 아래 인기 표현을 먼저 살펴보세요 🔍
              </p>
            )}
          </div>

          <div className="section">
            <div className="section-title">
              <TrendingUp className="icon icon-sm" />
              지금 많이 찾는 표현
            </div>
            <div className="grid">
              {topPhrases.map((item) => (
                <PhraseCard key={item.id} item={item} onClick={() => openPhrase(item)} />
              ))}
            </div>
          </div>
        </>
      )}

      {view === "list" && (
        <div className="section" style={{ paddingTop: 32 }}>
          <div className="section-title">
            <List className="icon icon-sm" />
            전체 표현 ({filteredList.length})
          </div>
          <FilterBar category={category} setCategory={setCategory} sort={sort} setSort={setSort} />
          <div className="grid">
            {filteredList.map((item) => (
              <PhraseCard key={item.id} item={item} onClick={() => openPhrase(item)} />
            ))}
          </div>
        </div>
      )}

      {view === "result" && selected && (
        <ResultPanel item={selected} onBack={() => navigate("main")} onList={() => navigate("list")} />
      )}

      {view === "result" && !selected && (
        <div className="result-panel">
          <p className="not-found">
            해당 표현을 찾을 수 없어요. 목록에서 다시 찾아보세요.
          </p>
          <button className="btn btn-secondary" onClick={() => navigate("list")}>
            전체 표현 보기
          </button>
        </div>
      )}

      {view === "privacy" && <PrivacyPage onBack={() => navigate("main")} />}

      <Footer onNavigate={navigate} />
    </div>
  );
}
