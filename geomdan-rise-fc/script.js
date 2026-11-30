
// ========================================
// GEOMDAN RISE FC - MAIN SCRIPT
// ========================================

// SUPABASE 연결
const SUPABASE_URL = "https://gqsecxgzegyzzwlmfavr.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_8BKTlYkIEEwNS-dDauIfFg_3FSdkcDJ";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);


// ========================================
// 공통 HTML 보안 처리
// ========================================

function escapePlayerHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function riseEscape(value) {
  return escapePlayerHTML(value);
}


// ========================================
// PLAYER MANAGEMENT
// ========================================

let players = [];

const playerGrid = document.getElementById("player-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const modal = document.getElementById("player-modal");

let currentPosition = "ALL";

async function loadPlayers() {
  if (!playerGrid) return;

  playerGrid.innerHTML = "선수단 정보를 불러오는 중입니다.";

  const { data, error } = await supabaseClient
    .from("players")
    .select("*")
    .order("number", { ascending: true });

  if (error) {
    console.error("선수 조회 오류:", error);
    playerGrid.innerHTML = "선수 정보를 불러오지 못했습니다.";
    return;
  }

  players = data || [];
  renderPlayers(currentPosition);

  console.log("선수 데이터 로딩 완료", players);
}

function renderPlayers(position = "ALL") {
  if (!playerGrid) return;

  currentPosition = position;

  const filteredPlayers = position === "ALL"
    ? players
    : players.filter(player => player.position === position);

  if (filteredPlayers.length === 0) {
    playerGrid.innerHTML = `
      <p style="color:#999;text-align:center;padding:40px;">
        등록된 선수가 없습니다.
      </p>`;
    return;
  }

  playerGrid.innerHTML = filteredPlayers.map(player => `
    <div class="player-card" data-player-id="${escapePlayerHTML(player.id)}">
      <div class="player-photo">
        ${
          player.photo_url
          ? `<img src="${escapePlayerHTML(player.photo_url)}"
               alt="${escapePlayerHTML(player.name)}"
               style="width:100%;height:100%;object-fit:cover;"
               onerror="this.style.display='none'">`
          : `<strong>RISE</strong>
             <span>${String(player.number ?? 0).padStart(2, "0")}</span>`
        }
      </div>

      <div class="player-info">
        <small>${escapePlayerHTML(player.position)}</small>

        <h3>
          <span style="color:#c9a646;margin-right:8px;">
            #${String(player.number ?? 0).padStart(2, "0")}
          </span>

          ${escapePlayerHTML(player.name)}

          ${
            player.is_captain
            ? `<span style="
                display:inline-block;
                margin-left:8px;
                padding:3px 7px;
                background:#c9a646;
                color:#080808;
                font-size:11px;
                font-weight:900;
                border-radius:4px;
                vertical-align:middle;
              ">C</span>`
            : ""
          }
        </h3>

        <p>GEOMDAN RISE FC</p>
      </div>
    </div>
  `).join("");
}


// 포지션 필터
filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    filterButtons.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
    renderPlayers(button.dataset.position);
  });
});


// 선수 상세 팝업
if (playerGrid) {
  playerGrid.addEventListener("click", event => {
    const card = event.target.closest(".player-card");
    if (!card) return;

    const player = players.find(
      p => String(p.id) === card.dataset.playerId
    );

    if (!player || !modal) return;

    document.getElementById("modal-number").textContent =
      String(player.number ?? 0).padStart(2, "0");

    document.getElementById("modal-name").textContent = player.name;
    document.getElementById("modal-position").textContent = player.position;

    document.getElementById("modal-description").textContent =
      player.description || "선수 소개가 준비 중입니다.";

    modal.classList.add("show");
  });
}


// 팝업 닫기
const modalClose = document.getElementById("modal-close");

if (modalClose && modal) {
  modalClose.addEventListener("click", () => {
    modal.classList.remove("show");
  });

  modal.addEventListener("click", event => {
    if (event.target === modal) modal.classList.remove("show");
  });
}

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && modal) {
    modal.classList.remove("show");
  }
});

loadPlayers();


// ========================================
// Intro video disabled.

// RISE FC LOGIN & SIGNUP
// ========================================

const authModal = document.getElementById("auth-modal");
const loginOpen = document.getElementById("login-open");
const signupOpen = document.getElementById("signup-open");
const authClose = document.getElementById("auth-close");

const loginTab = document.getElementById("login-tab");
const signupTab = document.getElementById("signup-tab");

const authForm = document.getElementById("auth-form");
const authTitle = document.getElementById("auth-title");
const authSubmit = document.getElementById("auth-submit");

const authName = document.getElementById("auth-name");
const authEmail = document.getElementById("auth-email");
const authPassword = document.getElementById("auth-password");
const authMessage = document.getElementById("auth-message");

let authMode = "login";

function setAuthMode(mode) {
  authMode = mode;

  if (!authMessage || !authTitle || !authSubmit) return;

  authMessage.textContent = "";

  if (mode === "login") {
    authTitle.textContent = "RISE FC LOGIN";
    authSubmit.textContent = "로그인";

    loginTab?.classList.add("active");
    signupTab?.classList.remove("active");

    authName?.classList.add("hidden");
    if (authName) authName.required = false;

  } else {
    authTitle.textContent = "JOIN RISE FC";
    authSubmit.textContent = "회원가입";

    signupTab?.classList.add("active");
    loginTab?.classList.remove("active");

    authName?.classList.remove("hidden");
    if (authName) authName.required = true;
  }
}

loginOpen?.addEventListener("click", () => {
  setAuthMode("login");
  authModal?.classList.add("show");
});

signupOpen?.addEventListener("click", () => {
  setAuthMode("signup");
  authModal?.classList.add("show");
});

loginTab?.addEventListener("click", () => setAuthMode("login"));
signupTab?.addEventListener("click", () => setAuthMode("signup"));

authClose?.addEventListener("click", () => {
  authModal?.classList.remove("show");
});

authModal?.addEventListener("click", event => {
  if (event.target === authModal) authModal.classList.remove("show");
});


// 로그인 및 회원가입
authForm?.addEventListener("submit", async event => {
  event.preventDefault();

  const email = authEmail.value.trim();
  const password = authPassword.value;
  const name = authName?.value.trim() || "";

  authSubmit.disabled = true;
  authMessage.textContent = "처리 중입니다.";

  try {
    if (authMode === "signup") {
      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name }
        }
      });

      if (error) throw error;

      authMessage.textContent = data.session
        ? "회원가입이 완료되었습니다!"
        : "회원가입 완료! 이메일 인증을 확인해 주세요.";

    } else {
      const { data, error } =
        await supabaseClient.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      authMessage.textContent = "로그인 성공! 환영합니다.";

      console.log("로그인 사용자:", data.user);

      setTimeout(() => {
        authModal?.classList.remove("show");
        authForm.reset();
        setAuthMode("login");
      }, 1200);
    }

  } catch (error) {
    console.error("인증 오류:", error);
    authMessage.textContent = error.message;

  } finally {
    authSubmit.disabled = false;
  }
});

setAuthMode("login");


// ========================================
// MEMBER LOGIN STATUS
// ========================================

const headerAuthUser = document.createElement("span");
headerAuthUser.className = "auth-user-name";

const headerLogoutBtn = document.createElement("button");
headerLogoutBtn.className = "logout-btn";
headerLogoutBtn.textContent = "로그아웃";

const headerActions = document.querySelector(".header-actions, .site-actions");

const loginButton = document.getElementById("login-open");
const signupButton = document.getElementById("signup-open");

const joinButton = headerActions?.querySelector(".join-btn");

if (headerActions && joinButton) {
  headerActions.insertBefore(headerAuthUser, joinButton);
  headerActions.insertBefore(headerLogoutBtn, joinButton);
} else if (headerActions) {
  headerActions.append(headerAuthUser, headerLogoutBtn);
}

function updateHeaderAuth(user) {
  if (!headerActions) return;

  if (user) {
    const memberName =
      user.user_metadata?.full_name || user.email?.split("@")[0] || "회원";

    headerAuthUser.textContent = memberName + "님 환영합니다";

    headerAuthUser.style.display = "inline-block";
    headerLogoutBtn.style.display = "inline-block";

    if (loginButton) loginButton.style.display = "none";
    if (signupButton) signupButton.style.display = "none";

  } else {
    headerAuthUser.style.display = "none";
    headerLogoutBtn.style.display = "none";

    if (loginButton) loginButton.style.display = "inline-block";
    if (signupButton) signupButton.style.display = "inline-block";
  }
}


// 로그아웃
headerLogoutBtn.addEventListener("click", async () => {
  headerLogoutBtn.disabled = true;

  const { error } = await supabaseClient.auth.signOut();

  headerLogoutBtn.disabled = false;

  if (error) {
    alert("로그아웃에 실패했습니다: " + error.message);
    return;
  }

  authModal?.classList.remove("show");
  alert("로그아웃되었습니다.");
});


// 로그인 상태 확인
async function checkLoginStatus() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    console.error("로그인 상태 확인 오류:", error);
    return;
  }

  updateHeaderAuth(data.session?.user || null);
}

supabaseClient.auth.onAuthStateChange((event, session) => {
  updateHeaderAuth(session?.user || null);
});

checkLoginStatus();

console.log("GEOMDAN RISE FC 인증 기능 연결 완료!");


// ========================================
// MAIN PAGE - UPCOMING MATCHES
// ========================================

const mainMatchList = document.getElementById("match-list");
const mainMatchBox = document.querySelector(".match-box");

const RISE_MAIN_LOGO = "images/rise-crest.png";

function getTodayDate() {
  const now = new Date();

  const koreaDate = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Seoul" })
  );

  const year = koreaDate.getFullYear();
  const month = String(koreaDate.getMonth() + 1).padStart(2, "0");
  const day = String(koreaDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


// 경기 대진표 엠블럼 HTML
function renderMainMatchup(match, compact = false) {
  const opponent = escapePlayerHTML(match.opponent || "상대팀 미정");

  const opponentLogo = match.opponent_logo_url
    ? `
      <img
        src="${escapePlayerHTML(match.opponent_logo_url)}"
        alt="${opponent} 엠블럼"
        onerror="this.onerror=null;this.src='images/default-opponent-logo.svg'"
        style="
          width:${compact ? "55px" : "75px"};
          height:${compact ? "55px" : "75px"};
          object-fit:contain;
        "
      >
    `
    : `
      <img src="images/default-opponent-logo.svg" alt="기본 상대팀 엠블럼"
        style="width:${compact ? "55px" : "75px"};height:${compact ? "55px" : "75px"};object-fit:contain">
    `;

  const logoSize = compact ? "55px" : "75px";

  return `
    <div style="
      display:flex;
      align-items:center;
      justify-content:center;
      gap:${compact ? "12px" : "25px"};
      width:100%;
      flex-wrap:nowrap;
    ">

      <div style="
        display:flex;
        flex-direction:column;
        align-items:center;
        gap:7px;
        min-width:0;
      ">

        <img
          src="${RISE_MAIN_LOGO}"
          alt="검단 라이즈FC 엠블럼"
          style="
            width:${logoSize};
            height:${logoSize};
            object-fit:contain;
          "
        >

        <strong style="
          color:white;
          font-size:${compact ? "12px" : "16px"};
          white-space:nowrap;
        ">RISE FC</strong>

        ${compact ? "" : `
          <span style="color:#aaa;font-size:12px;">
            검단 라이즈FC
          </span>
        `}

      </div>

      <b style="
        color:#c9a646;
        font-size:${compact ? "16px" : "23px"};
        flex-shrink:0;
      ">VS</b>

      <div style="
        display:flex;
        flex-direction:column;
        align-items:center;
        gap:7px;
        min-width:0;
      ">

        ${opponentLogo}

        <strong style="
          color:white;
          font-size:${compact ? "12px" : "16px"};
          text-align:center;
          max-width:130px;
          overflow-wrap:anywhere;
        ">${opponent}</strong>

        ${compact ? "" : `
          <span style="color:#aaa;font-size:12px;">
            상대 구단
          </span>
        `}

      </div>

    </div>
  `;
}


async function loadMainMatches() {
  if (!mainMatchList) return;

  mainMatchList.innerHTML = `
    <p style="text-align:center;padding:30px;color:#aaa;">
      경기 일정을 불러오는 중입니다.
    </p>
  `;

  try {
    const { data, error } = await supabaseClient
      .from("matches")
      .select("*")
      .order("match_date", { ascending: true });

    if (error) throw error;

    const today = getTodayDate();

    const upcomingMatches = (data || [])
      .filter(match => {
        const matchDate = String(match.match_date || "").slice(0, 10);

        return (
          matchDate !== "" &&
          matchDate >= today &&
          match.status !== "finished"
        );
      })
      .sort((a, b) =>
        String(a.match_date).localeCompare(String(b.match_date))
      )
      .slice(0, 3);

    if (upcomingMatches.length === 0) {
      mainMatchList.innerHTML = `
        <div class="match-empty">
          등록된 경기 일정이 없습니다.
        </div>
      `;

      if (mainMatchBox) {
        mainMatchBox.style.display = "none";
      }

      return;
    }

    const nextMatch = upcomingMatches[0];

    if (mainMatchBox) {
      mainMatchBox.style.display = "flex";
      mainMatchBox.innerHTML = renderMainMatchup(nextMatch, false);
    }

    mainMatchList.innerHTML = upcomingMatches.map(match => `
      <article style="
        background:#151515;
        border:1px solid #333;
        border-radius:10px;
        padding:22px;
        margin-bottom:15px;
      ">

        <span style="
          display:inline-block;
          background:#333;
          color:#c9a646;
          padding:6px 10px;
          font-size:11px;
          border-radius:4px;
          margin-bottom:15px;
        ">
          UPCOMING MATCH
        </span>

        <div style="
          display:flex;
          justify-content:center;
          align-items:center;
          margin:5px 0 20px;
          min-height:90px;
        ">
          ${renderMainMatchup(match, true)}
        </div>

        <div style="
          border-top:1px solid #333;
          padding-top:12px;
        ">

          <p style="
            color:#bbb;
            font-size:14px;
            line-height:2;
          ">
            📅 ${escapePlayerHTML(match.match_date)}
            ${escapePlayerHTML(match.match_time || "시간 미정")}
            <br>
            📍 ${escapePlayerHTML(match.venue || "장소 미정")}
          </p>

        </div>

      </article>
    `).join("");

    console.log("메인 경기 일정 로딩 완료:", upcomingMatches);

  } catch (error) {
    console.error("메인 경기 일정 오류:", error);

    mainMatchList.innerHTML = `
      <p style="color:#ff7777;text-align:center;padding:30px;">
        경기 정보를 불러오지 못했습니다.
      </p>
    `;
  }
}

loadMainMatches();


// 경기 데이터 실시간 업데이트
supabaseClient
  .channel("main-page-match-updates")
  .on(
    "postgres_changes",
    {
      event: "*",
      schema: "public",
      table: "matches"
    },
    () => {
      loadMainMatches();
    }
  )
  .subscribe();


// ========================================
// NOTICE & GALLERY
// ========================================

const noticeList = document.getElementById("notice-list");
const noticeAdminTools = document.getElementById("notice-admin-tools");

const galleryGrid = document.getElementById("gallery-grid");
const galleryAdminTools = document.getElementById("gallery-admin-tools");

let riseFcIsAdmin = false;


// ========================================
// RISE FC ADMIN PAGE BUTTON
// 중복 선언 제거 - 이 부분은 한 번만 생성
// ========================================

const riseAdminPageButton = document.createElement("a");

riseAdminPageButton.id = "rise-admin-page-button";
riseAdminPageButton.href = "admin.html";
riseAdminPageButton.textContent = "⚙ 관리자 페이지";

riseAdminPageButton.style.cssText = `
  display:none;
  background:#c9a646;
  color:#080808;
  padding:11px 16px;
  text-decoration:none;
  font-weight:900;
  font-size:13px;
  border-radius:4px;
  margin-right:8px;
  align-items:center;
  justify-content:center;
`;

const riseHeaderActions = document.querySelector(".header-actions, .site-actions");

if (riseHeaderActions) {
  const existingJoinButton =
    riseHeaderActions.querySelector(".join-btn, .site-join");

  if (existingJoinButton) {
    riseHeaderActions.insertBefore(
      riseAdminPageButton,
      existingJoinButton
    );
  } else {
    riseHeaderActions.appendChild(riseAdminPageButton);
  }
}


// ========================================
// 관리자 권한 확인
// ========================================

async function checkRiseFcAdmin() {
  riseFcIsAdmin = false;

  const { data: { user }, error } =
    await supabaseClient.auth.getUser();

  if (error || !user) {
    updateRiseFcAdminUI();
    return;
  }

  const { data: admin, error: adminError } =
    await supabaseClient
      .from("rise_fc_admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

  if (adminError) {
    console.error("관리자 권한 확인 실패:", adminError);
    updateRiseFcAdminUI();
    return;
  }

  riseFcIsAdmin = !!admin;

  updateRiseFcAdminUI();
  renderRiseHistoryAdminTools();
}


// ========================================
// 관리자 버튼 표시
// ========================================

function updateRiseFcAdminUI() {
  document.getElementById("rise-calendar-admin-hint")?.toggleAttribute("hidden", !riseFcIsAdmin);
  document.getElementById("calendar")?.classList.toggle("rise-calendar-is-admin", !!riseFcIsAdmin);
  if (noticeAdminTools) {
    noticeAdminTools.innerHTML = "";
  }

  if (galleryAdminTools) {
    galleryAdminTools.innerHTML = "";
  }

  if (riseAdminPageButton) {
    riseAdminPageButton.style.display =
      riseFcIsAdmin ? "inline-flex" : "none";
  }

  if (!riseFcIsAdmin) return;


  // 공지사항 글쓰기 버튼
  if (noticeAdminTools) {
    noticeAdminTools.innerHTML = `
      <button
        type="button"
        class="notice-write-btn"
        id="notice-write-toggle"
      >
        + 공지사항 글쓰기
      </button>

      <form class="notice-write-form" id="notice-write-form">

        <input
          type="text"
          id="notice-title"
          placeholder="공지사항 제목을 입력하세요."
          maxlength="150"
          required
        >

        <textarea
          id="notice-content"
          placeholder="공지사항 내용을 입력하세요."
          required
        ></textarea>

        <div class="notice-form-actions">

          <button type="submit" class="notice-submit">
            공지사항 등록
          </button>

          <button
            type="button"
            class="notice-cancel"
            id="notice-write-cancel"
          >
            취소
          </button>

        </div>

      </form>
    `;

    document.getElementById("notice-write-toggle")
      .addEventListener("click", () => {
        document.getElementById("notice-write-form")
          .classList.toggle("show");
      });

    document.getElementById("notice-write-cancel")
      .addEventListener("click", () => {
        document.getElementById("notice-write-form").reset();

        document.getElementById("notice-write-form")
          .classList.remove("show");
      });

    document.getElementById("notice-write-form")
      .addEventListener("submit", createRiseNotice);
  }


  // 사진 추가 버튼
  if (galleryAdminTools) {
    galleryAdminTools.innerHTML = `
      <button
        type="button"
        class="gallery-plus-btn"
        id="gallery-upload-btn"
        title="사진 추가"
      >+</button>

      <input
        type="file"
        id="gallery-file-input"
        accept="image/*"
        multiple
        hidden
      >
    `;

    const uploadButton =
      document.getElementById("gallery-upload-btn");

    const fileInput =
      document.getElementById("gallery-file-input");

    uploadButton.addEventListener("click", () => {
      fileInput.click();
    });

    fileInput.addEventListener("change", async () => {
      if (fileInput.files.length > 0) {
        await uploadRiseGalleryPhotos(fileInput.files);
      }

      fileInput.value = "";
    });
  }
}


// ========================================
// 공지사항 불러오기
// ========================================

async function loadRiseNotices() {
  if (!noticeList) return;

  noticeList.innerHTML = `
    <div class="notice-loading">
      공지사항을 불러오는 중입니다.
    </div>
  `;

  const { data, error } = await supabaseClient
    .from("rise_fc_notices")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("공지사항 조회 오류:", error);

    noticeList.innerHTML = `
      <div class="notice-empty">
        공지사항을 불러오지 못했습니다.
      </div>
    `;

    return;
  }

  if (!data || data.length === 0) {
    noticeList.innerHTML = `
      <div class="notice-empty">
        등록된 공지사항이 없습니다.
      </div>
    `;

    return;
  }

  const now = Date.now();
  const sevenDays = 7 * 24 * 60 * 60 * 1000;

  noticeList.innerHTML = `
    <div class="notice-list">

      ${data.map(notice => {
        const createdAt = new Date(notice.created_at);

        const isNew =
          now - createdAt.getTime() < sevenDays &&
          now >= createdAt.getTime();

        const date = createdAt.toLocaleDateString("ko-KR");

        return `
          <article
            class="notice-item"
            data-notice-id="${riseEscape(notice.id)}"
          >

            <div class="notice-item-main">

              <div class="notice-item-title">

                ${isNew ? `
                  <span class="notice-new">N</span>
                ` : ""}

                <span>${riseEscape(notice.title)}</span>

              </div>

              <div class="notice-date">
                ${date}
              </div>

              <div class="notice-content">
                ${riseEscape(notice.content)}
              </div>

            </div>

            ${riseFcIsAdmin ? `
              <div class="notice-item-actions">
                <button
                  type="button"
                  class="notice-delete-btn"
                  data-delete-notice="${riseEscape(notice.id)}"
                >
                  삭제
                </button>
              </div>
            ` : ""}

          </article>
        `;
      }).join("")}

    </div>
  `;
}


// ========================================
// 공지사항 등록
// ========================================

async function createRiseNotice(event) {
  event.preventDefault();

  if (!riseFcIsAdmin) {
    alert("관리자만 공지사항을 등록할 수 있습니다.");
    return;
  }

  const title =
    document.getElementById("notice-title").value.trim();

  const content =
    document.getElementById("notice-content").value.trim();

  if (!title || !content) {
    alert("제목과 내용을 모두 입력해 주세요.");
    return;
  }

  const submitButton =
    document.querySelector(".notice-submit");

  submitButton.disabled = true;
  submitButton.textContent = "등록 중...";

  try {
    const { data: { user } } =
      await supabaseClient.auth.getUser();

    if (!user) {
      throw new Error("로그인이 필요합니다.");
    }

    const { error } = await supabaseClient
      .from("rise_fc_notices")
      .insert([{
        title,
        content,
        created_by: user.id
      }]);

    if (error) throw error;

    alert("공지사항이 등록되었습니다!");

    document.getElementById("notice-write-form").reset();

    document.getElementById("notice-write-form")
      .classList.remove("show");

    await loadRiseNotices();

  } catch (error) {
    console.error("공지사항 등록 오류:", error);
    alert("공지사항 등록 실패: " + error.message);

  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "공지사항 등록";
  }
}


// ========================================
// 공지사항 삭제
// ========================================

if (noticeList) {
  noticeList.addEventListener("click", async event => {
    const deleteButton =
      event.target.closest("[data-delete-notice]");

    if (deleteButton) {
      if (!riseFcIsAdmin) {
        alert("관리자만 삭제할 수 있습니다.");
        return;
      }

      const id = deleteButton.dataset.deleteNotice;

      if (!confirm("이 공지사항을 삭제하시겠습니까?")) {
        return;
      }

      const { error } = await supabaseClient
        .from("rise_fc_notices")
        .delete()
        .eq("id", id);

      if (error) {
        alert("삭제 실패: " + error.message);
        return;
      }

      alert("공지사항이 삭제되었습니다.");

      await loadRiseNotices();
      return;
    }

    const item = event.target.closest(".notice-item");

    if (item) {
      item.classList.toggle("open");
    }
  });
}


// ========================================
// 사진 갤러리 불러오기
// ========================================

async function loadRiseGallery() {
  if (!galleryGrid) return;

  galleryGrid.innerHTML = `
    <div class="notice-loading">
      사진을 불러오는 중입니다.
    </div>
  `;

  const { data, error } = await supabaseClient
    .from("rise_fc_gallery")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("갤러리 조회 오류:", error);

    galleryGrid.innerHTML = `
      <div class="notice-empty">
        사진을 불러오지 못했습니다.
      </div>
    `;

    return;
  }

  if (!data || data.length === 0) {
    galleryGrid.innerHTML = `
      <div class="notice-empty">
        등록된 사진이 없습니다.
      </div>
    `;

    return;
  }

  galleryGrid.innerHTML = data.map(photo => {
    const createdAt = new Date(photo.created_at);

    const photoDate = isNaN(createdAt.getTime())
      ? ""
      : createdAt.toLocaleDateString("ko-KR", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit"
        }).replace(/\. /g, ".").replace(/\.$/, "");

    return `
      <article class="gallery-item">

        <div class="gallery-image-wrap">

          ${riseFcIsAdmin ? `
            <button
              type="button"
              class="gallery-delete-btn"
              data-delete-photo="${riseEscape(photo.id)}"
            >
              삭제
            </button>
          ` : ""}

          <img
            src="${riseEscape(photo.image_url)}"
            alt="${riseEscape(photo.caption || "라이즈FC 사진")}"
            loading="lazy"
            data-gallery-image="${riseEscape(photo.image_url)}"
          >

        </div>

        <div class="gallery-info">

          ${photo.caption ? `
            <div class="gallery-caption">
              ${riseEscape(photo.caption)}
            </div>
          ` : ""}

          <div class="gallery-date">
            ${photoDate}
          </div>

        </div>

      </article>
    `;
  }).join("");
}


// ========================================
// 사진 업로드
// ========================================

async function uploadRiseGalleryPhotos(files) {
  if (!riseFcIsAdmin) {
    alert("관리자만 사진을 업로드할 수 있습니다.");
    return;
  }

  const { data: { user } } =
    await supabaseClient.auth.getUser();

  if (!user) {
    alert("로그인이 필요합니다.");
    return;
  }

  const fileArray = Array.from(files);

  const validFiles = fileArray.filter(file =>
    file.type.startsWith("image/")
  );

  if (validFiles.length === 0) {
    alert("이미지 파일만 업로드할 수 있습니다.");
    return;
  }

  const caption = prompt(
    "사진 설명을 입력하세요. (비워두면 설명 없이 등록됩니다.)"
  );

  if (caption === null) return;

  const uploadButton =
    document.getElementById("gallery-upload-btn");

  if (uploadButton) {
    uploadButton.disabled = true;
    uploadButton.textContent = "...";
  }

  let successCount = 0;
  const failedFiles = [];

  try {
    for (const file of validFiles) {
      const safeName = file.name.replace(
        /[^\w.-]/g,
        "_"
      );

      const storagePath =
        `${user.id}/${Date.now()}_${Math.random().toString(36).slice(2)}_${safeName}`;

      try {
        const { error: uploadError } =
          await supabaseClient.storage
            .from("rise-fc-gallery")
            .upload(storagePath, file, {
              cacheControl: "3600",
              upsert: false
            });

        if (uploadError) throw uploadError;

        const { data: publicData } =
          supabaseClient.storage
            .from("rise-fc-gallery")
            .getPublicUrl(storagePath);

        const { error: insertError } =
          await supabaseClient
            .from("rise_fc_gallery")
            .insert([{
              image_url: publicData.publicUrl,
              storage_path: storagePath,
              caption: caption.trim(),
              created_by: user.id
            }]);

        if (insertError) {
          await supabaseClient.storage
            .from("rise-fc-gallery")
            .remove([storagePath]);

          throw insertError;
        }

        successCount++;

      } catch (error) {
        console.error("사진 업로드 오류:", file.name, error);
        failedFiles.push(file.name);
      }
    }

    await loadRiseGallery();

    if (failedFiles.length === 0) {
      alert(`${successCount}장의 사진이 등록되었습니다!`);
    } else {
      alert(
        `${successCount}장 등록 성공\n` +
        `${failedFiles.length}장 등록 실패\n\n` +
        failedFiles.join("\n")
      );
    }

  } finally {
    if (uploadButton) {
      uploadButton.disabled = false;
      uploadButton.textContent = "+";
    }
  }
}


// ========================================
// 사진 삭제 및 크게 보기
// ========================================

if (galleryGrid) {
  galleryGrid.addEventListener("click", async event => {
    const deleteButton =
      event.target.closest("[data-delete-photo]");

    if (deleteButton) {
      if (!riseFcIsAdmin) {
        alert("관리자만 사진을 삭제할 수 있습니다.");
        return;
      }

      const id = deleteButton.dataset.deletePhoto;

      if (!confirm("이 사진을 삭제하시겠습니까?")) {
        return;
      }

      const { data: photo, error: findError } =
        await supabaseClient
          .from("rise_fc_gallery")
          .select("storage_path")
          .eq("id", id)
          .single();

      if (findError || !photo) {
        alert("사진 정보를 찾을 수 없습니다.");
        return;
      }

      const { error: deleteError } =
        await supabaseClient
          .from("rise_fc_gallery")
          .delete()
          .eq("id", id);

      if (deleteError) {
        alert("사진 삭제 실패: " + deleteError.message);
        return;
      }

      const { error: storageError } =
        await supabaseClient.storage
          .from("rise-fc-gallery")
          .remove([photo.storage_path]);

      if (storageError) {
        console.error("저장소 사진 삭제 오류:", storageError);
        alert("사진 목록은 삭제했지만 저장소 파일 삭제에 실패했습니다.");
      } else {
        alert("사진이 삭제되었습니다.");
      }

      await loadRiseGallery();
      return;
    }

    const image = event.target.closest("[data-gallery-image]");

    if (image) {
      const viewer = document.getElementById("gallery-viewer");
      const viewerImage =
        document.getElementById("gallery-viewer-image");

      if (!viewer || !viewerImage) return;

      viewerImage.src = image.dataset.galleryImage;
      viewer.classList.add("show");
    }
  });
}


// ========================================
// 사진 크게 보기 닫기
// ========================================

const galleryViewer =
  document.getElementById("gallery-viewer");

const galleryViewerClose =
  document.getElementById("gallery-viewer-close");

galleryViewerClose?.addEventListener("click", () => {
  galleryViewer?.classList.remove("show");
});

galleryViewer?.addEventListener("click", event => {
  if (event.target === galleryViewer) {
    galleryViewer.classList.remove("show");
  }
});


// ========================================
// NOTICE & GALLERY 최초 실행
// ========================================

async function initializeRiseNoticeGallery() {
  await checkRiseFcAdmin();

  await Promise.all([
    loadRiseNotices(),
    loadRiseGallery()
  ]);
}

initializeRiseNoticeGallery();


// ========================================
// TOP BUTTON
// ========================================

const topButton = document.getElementById("topButton");

if (topButton) {
  function checkTopButton() {
    if (window.scrollY > 300) {
      topButton.classList.add("show");
    } else {
      topButton.classList.remove("show");
    }
  }

  window.addEventListener("scroll", checkTopButton);
  window.addEventListener("load", checkTopButton);

  topButton.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });

  checkTopButton();
}


// ========================================
// RISE FC HISTORY MANAGEMENT
// ========================================

const historyList = document.getElementById("history-list");
const historyAdminTools = document.getElementById("history-admin-tools");

let riseHistoryItems = [];


// ========================================
// 관리자 연혁 관리 버튼
// ========================================

function renderRiseHistoryAdminTools() {
  if (!historyAdminTools) return;

  historyAdminTools.innerHTML = "";

  if (!riseFcIsAdmin) return;

  historyAdminTools.innerHTML = `
    <button
      type="button"
      id="history-write-toggle"
      style="
        background:#c9a646;
        color:#111;
        border:0;
        padding:13px 24px;
        font-weight:bold;
        cursor:pointer;
        margin:25px 0;
      "
    >
      + 연혁 등록하기
    </button>

    <form id="history-write-form"
      style="
        display:none;
        background:#151515;
        border:1px solid #333;
        padding:25px;
        margin-bottom:30px;
        text-align:left;
      "
    >

      <label style="display:block;color:#c9a646;margin-bottom:8px;">
        연혁 날짜
      </label>

      <input
        type="date"
        id="history-date"
        required
        style="
          width:100%;
          padding:13px;
          margin-bottom:18px;
          box-sizing:border-box;
        "
      >

      <label style="display:block;color:#c9a646;margin-bottom:8px;">
        연혁 제목
      </label>

      <input
        type="text"
        id="history-title"
        placeholder="예: 검단 라이즈FC 창단"
        maxlength="150"
        required
        style="
          width:100%;
          padding:13px;
          margin-bottom:18px;
          box-sizing:border-box;
        "
      >

      <label style="display:block;color:#c9a646;margin-bottom:8px;">
        상세 내용
      </label>

      <textarea
        id="history-content"
        placeholder="구단의 연혁 내용을 입력하세요."
        required
        rows="5"
        style="
          width:100%;
          padding:13px;
          margin-bottom:18px;
          box-sizing:border-box;
          resize:vertical;
        "
      ></textarea>

      <div style="display:flex;gap:10px;flex-wrap:wrap;">

        <button
          type="submit"
          id="history-submit"
          style="
            background:#c9a646;
            color:#111;
            border:0;
            padding:12px 22px;
            font-weight:bold;
            cursor:pointer;
          "
        >
          연혁 등록
        </button>

        <button
          type="button"
          id="history-write-cancel"
          style="
            background:#333;
            color:white;
            border:0;
            padding:12px 22px;
            cursor:pointer;
          "
        >
          취소
        </button>

      </div>

    </form>
  `;

  const form = document.getElementById("history-write-form");

  document.getElementById("history-write-toggle")
    .addEventListener("click", () => {
      form.style.display =
        form.style.display === "none" ? "block" : "none";
    });

  document.getElementById("history-write-cancel")
    .addEventListener("click", () => {
      form.reset();
      form.style.display = "none";
    });

  form.addEventListener("submit", createRiseHistory);
}


// ========================================
// 연혁 불러오기
// ========================================

async function loadRiseHistory() {
  if (!historyList) return;

  historyList.innerHTML = `
    <div class="notice-loading">
      구단 연혁을 불러오는 중입니다.
    </div>
  `;

  const { data, error } = await supabaseClient
    .from("rise_fc_history")
    .select("*")
    .order("event_date", { ascending: false });

  if (error) {
    console.error("연혁 조회 오류:", error);

    historyList.innerHTML = `
      <div class="notice-empty">
        구단 연혁을 불러오지 못했습니다.
      </div>
    `;

    return;
  }

  riseHistoryItems = data || [];

  if (riseHistoryItems.length === 0) {
    historyList.innerHTML = `
      <div class="notice-empty">
        아직 등록된 구단 연혁이 없습니다.
      </div>
    `;

    return;
  }

  historyList.innerHTML = `
    <div class="rise-history-list">

      ${riseHistoryItems.map(item => {
        const date = String(item.event_date || "");

        const formattedDate = date
          ? date.replace(/-/g, ".")
          : "";

        return `
          <article style="
            position:relative;
            padding:25px;
            margin:15px 0;
            background:#151515;
            border-left:3px solid #c9a646;
            text-align:left;
          ">

            <div style="
              color:#c9a646;
              font-size:14px;
              font-weight:bold;
              margin-bottom:10px;
            ">
              ${riseEscape(formattedDate)}
            </div>

            <h3 style="
              color:white;
              font-size:21px;
              margin-bottom:12px;
            ">
              ${riseEscape(item.title)}
            </h3>

            <p style="
              color:#bbb;
              font-size:14px;
              line-height:1.8;
              white-space:pre-wrap;
            ">${riseEscape(item.content)}</p>

            ${riseFcIsAdmin ? `
              <div style="
                display:flex;
                gap:8px;
                margin-top:20px;
              ">

                <button
                  type="button"
                  data-edit-history="${riseEscape(item.id)}"
                  style="
                    padding:8px 15px;
                    background:#c9a646;
                    color:#111;
                    border:0;
                    cursor:pointer;
                  "
                >
                  수정
                </button>

                <button
                  type="button"
                  data-delete-history="${riseEscape(item.id)}"
                  style="
                    padding:8px 15px;
                    background:#333;
                    color:white;
                    border:0;
                    cursor:pointer;
                  "
                >
                  삭제
                </button>

              </div>
            ` : ""}

          </article>
        `;
      }).join("")}

    </div>
  `;
}


// ========================================
// 연혁 등록
// ========================================

async function createRiseHistory(event) {
  event.preventDefault();

  if (!riseFcIsAdmin) {
    alert("관리자만 연혁을 등록할 수 있습니다.");
    return;
  }

  const eventDate =
    document.getElementById("history-date").value;

  const title =
    document.getElementById("history-title").value.trim();

  const content =
    document.getElementById("history-content").value.trim();

  if (!eventDate || !title || !content) {
    alert("날짜, 제목, 내용을 모두 입력해 주세요.");
    return;
  }

  const submitButton =
    document.getElementById("history-submit");

  submitButton.disabled = true;
  submitButton.textContent = "등록 중...";

  try {
    const { data: { user } } =
      await supabaseClient.auth.getUser();

    if (!user) {
      throw new Error("로그인이 필요합니다.");
    }

    const { error } = await supabaseClient
      .from("rise_fc_history")
      .insert([{
        event_date: eventDate,
        title: title,
        content: content,
        created_by: user.id
      }]);

    if (error) throw error;

    alert("구단 연혁이 등록되었습니다!");

    document.getElementById("history-write-form").reset();

    document.getElementById("history-write-form")
      .style.display = "none";

    await loadRiseHistory();

  } catch (error) {
    console.error("연혁 등록 오류:", error);
    alert("연혁 등록 실패: " + error.message);

  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "연혁 등록";
  }
}


// ========================================
// 연혁 수정 및 삭제
// ========================================

if (historyList) {
  historyList.addEventListener("click", async event => {

    // 연혁 수정
    const editButton =
      event.target.closest("[data-edit-history]");

    if (editButton) {
      if (!riseFcIsAdmin) {
        alert("관리자만 수정할 수 있습니다.");
        return;
      }

      const item = riseHistoryItems.find(
        history => String(history.id) === editButton.dataset.editHistory
      );

      if (!item) return;

      const newDate = prompt(
        "연혁 날짜를 입력하세요. (YYYY-MM-DD)",
        item.event_date
      );

      if (newDate === null) return;

      if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) {
        alert("날짜 형식이 올바르지 않습니다.");
        return;
      }

      const newTitle = prompt(
        "연혁 제목을 수정하세요.",
        item.title
      );

      if (newTitle === null) return;

      const newContent = prompt(
        "연혁 내용을 수정하세요.",
        item.content
      );

      if (newContent === null) return;

      if (!newTitle.trim() || !newContent.trim()) {
        alert("제목과 내용을 입력해 주세요.");
        return;
      }

      const { error } = await supabaseClient
        .from("rise_fc_history")
        .update({
          event_date: newDate,
          title: newTitle.trim(),
          content: newContent.trim()
        })
        .eq("id", item.id);

      if (error) {
        alert("연혁 수정 실패: " + error.message);
        return;
      }

      alert("연혁이 수정되었습니다.");

      await loadRiseHistory();
      return;
    }


    // 연혁 삭제
    const deleteButton =
      event.target.closest("[data-delete-history]");

    if (deleteButton) {
      if (!riseFcIsAdmin) {
        alert("관리자만 삭제할 수 있습니다.");
        return;
      }

      const id = deleteButton.dataset.deleteHistory;

      if (!confirm("이 구단 연혁을 삭제하시겠습니까?")) {
        return;
      }

      const { error } = await supabaseClient
        .from("rise_fc_history")
        .delete()
        .eq("id", id);

      if (error) {
        alert("연혁 삭제 실패: " + error.message);
        return;
      }

      alert("연혁이 삭제되었습니다.");

      await loadRiseHistory();
    }
  });
}


// ========================================
// 연혁 최초 실행
// ========================================

async function initializeRiseHistory() {
  await checkRiseFcAdmin();

  renderRiseHistoryAdminTools();

  await loadRiseHistory();
}

initializeRiseHistory();


// ========================================
// 로그인 / 로그아웃 시 관리자 UI 갱신
// ========================================

supabaseClient.auth.onAuthStateChange(() => {
  setTimeout(async () => {
    await checkRiseFcAdmin();

    renderRiseHistoryAdminTools();

    await Promise.all([
      loadRiseNotices(),
      loadRiseGallery(),
      loadRiseHistory()
    ]);
  }, 0);
});


// ========================================
// FINAL
// ========================================

console.log("GEOMDAN RISE FC 전체 기능 연결 완료!");
console.log("PLAYER MANAGEMENT 연결 완료!");
console.log("MATCH MANAGEMENT 연결 완료!");
console.log("AUTH MANAGEMENT 연결 완료!");
console.log("NOTICE & GALLERY 연결 완료!");
console.log("HISTORY MANAGEMENT 연결 완료!");


// ========================================
// RISE FC CALENDAR - MAIN PAGE MANAGEMENT
// Matches reuse the existing matches table; other events use rise_fc_calendar_events.
// ========================================
(() => {
  const root = document.getElementById("calendar");
  if (!root) return;

  const $ = (id) => document.getElementById(id);
  const grid = $("rise-calendar-grid");
  const monthLabel = $("rise-calendar-month");
  const modal = $("rise-calendar-modal");
  const form = $("rise-calendar-form");
  const hint = $("rise-calendar-admin-hint");
  const today = new Date();
  let shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let calendarEvents = [];
  let calendarMatches = [];
  let selectedDate = "";
  let loading = false;

  const typeMeta = {
    MATCH: { label: "경기", className: "match" },
    TRAINING: { label: "훈련", className: "training" },
    COMPETITION: { label: "대회", className: "competition" },
    EVENT: { label: "행사", className: "event" }
  };
  const pad = n => String(n).padStart(2, "0");
  const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const monthStart = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-01`;
  const monthEnd = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(new Date(d.getFullYear(),d.getMonth()+1,0).getDate())}`;

  function setAdminState() {
    hint.hidden = !riseFcIsAdmin;
    root.classList.toggle("rise-calendar-is-admin", !!riseFcIsAdmin);
  }

  function openModal(date, item = null, isMatch = false) {
    if (!riseFcIsAdmin) return;
    form.reset();
    $("rise-calendar-event-id").value = item && !isMatch ? item.id : "";
    $("rise-calendar-match-id").value = item && isMatch ? item.id : "";
    $("rise-calendar-date").value = date;
    $("rise-calendar-type").value = isMatch ? "MATCH" : (item?.event_type || "MATCH");
    $("rise-calendar-title").value = isMatch ? (item?.opponent ? `검단라이즈FC vs ${item.opponent}` : "") : (item?.title || "");
    $("rise-calendar-time").value = (isMatch ? item?.match_time : item?.start_time) || "";
    $("rise-calendar-end-time").value = item?.end_time || "";
    $("rise-calendar-location").value = (isMatch ? item?.venue : item?.location) || "";
    $("rise-calendar-description").value = item?.description || item?.match_notes || "";
    $("rise-calendar-modal-title").textContent = item ? "일정 수정" : "일정 등록";
    $("rise-calendar-delete").hidden = !item;
    $("rise-calendar-delete").textContent = isMatch ? "경기 삭제" : "일정 삭제";
    $("rise-calendar-match-note").hidden = !isMatch && $("rise-calendar-type").value !== "MATCH";
    $("rise-calendar-form-message").textContent = isMatch ? "이 경기 삭제는 경기 관리 데이터에서도 함께 삭제됩니다. 삭제 후 복구할 수 없습니다." : "";
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("rise-calendar-modal-open");
    setTimeout(() => $("rise-calendar-title").focus(), 30);
  }

  function closeModal() {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("rise-calendar-modal-open");
  }

  function makeEventFromMatch(match) {
    return {
      id: match.id,
      isMatch: true,
      event_type: "MATCH",
      title: match.opponent ? `검단라이즈FC vs ${match.opponent}` : "검단라이즈FC 경기",
      event_date: String(match.match_date || "").slice(0,10),
      start_time: match.match_time || "",
      location: match.venue || "",
      description: match.match_notes || "",
      status: match.status || "scheduled"
    };
  }

  async function loadCalendarData() {
    if (loading) return;
    loading = true;
    const from = monthStart(shownMonth);
    const to = monthEnd(shownMonth);
    try {
      const [eventsResult, matchesResult] = await Promise.all([
        supabaseClient.from("rise_fc_calendar_events").select("*").gte("event_date", from).lte("event_date", to).order("start_time", {ascending:true}),
        supabaseClient.from("matches").select("id, opponent, match_date, match_time, venue, match_notes, status, is_published").gte("match_date", from).lte("match_date", to).eq("is_published", true).order("match_date", {ascending:true})
      ]);
      if (eventsResult.error) throw eventsResult.error;
      if (matchesResult.error) throw matchesResult.error;
      calendarEvents = eventsResult.data || [];
      calendarMatches = (matchesResult.data || []).map(makeEventFromMatch);
      renderCalendar();
    } catch (error) {
      console.error("캘린더 조회 오류:", error);
      grid.innerHTML = `<div class="rise-calendar-loading">캘린더를 불러오지 못했습니다. Supabase 캘린더 테이블 설정을 확인해 주세요.</div>`;
    } finally {
      loading = false;
    }
  }

  function renderCalendar() {
    const year = shownMonth.getFullYear();
    const month = shownMonth.getMonth();
    monthLabel.textContent = `${year}년 ${month+1}월`;
    const firstDay = new Date(year, month, 1);
    const offset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month+1, 0).getDate();
    const rows = Math.ceil((offset + daysInMonth) / 7);
    const count = rows * 7;
    const byDate = new Map();
    [...calendarMatches, ...calendarEvents].forEach(item => {
      const key = String(item.event_date || "").slice(0,10);
      if (!key) return;
      if (!byDate.has(key)) byDate.set(key, []);
      byDate.get(key).push(item);
    });

    grid.innerHTML = Array.from({length:count}, (_, i) => {
      const day = i - offset + 1;
      if (day < 1 || day > daysInMonth) return `<div class="rise-calendar-day is-outside" aria-hidden="true"></div>`;
      const key = `${year}-${pad(month+1)}-${pad(day)}`;
      const items = byDate.get(key) || [];
      const isToday = key === dateKey(new Date());
      const eventMarkup = items.map((item, index) => {
        const meta = typeMeta[item.event_type] || typeMeta.MATCH;
        const time = item.start_time ? `<small>${esc(String(item.start_time).slice(0,5))}</small>` : "";
        return `<button type="button" class="rise-calendar-event ${meta.className}" data-event-index="${index}" data-event-date="${key}" title="${esc(item.title)}">${time}<span>${esc(item.title)}</span></button>`;
      }).join("");
      return `<div class="rise-calendar-day${isToday ? " is-today" : ""}" data-date="${key}" tabindex="0" aria-label="${year}년 ${month+1}월 ${day}일">
        <span class="rise-calendar-day-number">${day}</span>
        <div class="rise-calendar-day-events">${eventMarkup}</div>
        ${riseFcIsAdmin ? `<span class="rise-calendar-add-mark" aria-hidden="true">+</span>` : ""}
      </div>`;
    }).join("");
  }

  function shiftMonth(amount) {
    shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + amount, 1);
    loadCalendarData();
  }

  $("rise-calendar-prev").addEventListener("click", () => shiftMonth(-1));
  $("rise-calendar-next").addEventListener("click", () => shiftMonth(1));
  $("rise-calendar-today").addEventListener("click", () => {
    shownMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    loadCalendarData();
  });
  $("rise-calendar-print").addEventListener("click", () => window.print());
  modal.querySelectorAll("[data-calendar-close]").forEach(el => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && modal.classList.contains("show")) closeModal(); });

  $("rise-calendar-type").addEventListener("change", () => {
    const isMatch = $("rise-calendar-type").value === "MATCH";
    $("rise-calendar-match-note").hidden = !isMatch;
    if (isMatch) $("rise-calendar-delete").hidden = true;
  });

  grid.addEventListener("dblclick", e => {
    if (!riseFcIsAdmin) return;
    const day = e.target.closest(".rise-calendar-day[data-date]");
    if (day) openModal(day.dataset.date);
  });
  // Mobile devices have no reliable double-click gesture: a single tap on a blank date opens the form.
  grid.addEventListener("click", e => {
    const eventButton = e.target.closest(".rise-calendar-event");
    if (eventButton) {
      const date = eventButton.dataset.eventDate;
      const list = [...(calendarMatches.filter(x => x.event_date === date)), ...(calendarEvents.filter(x => x.event_date === date))];
      const item = list[Number(eventButton.dataset.eventIndex)];
      if (item && riseFcIsAdmin) openModal(date, item, !!item.isMatch);
      else if (item) alert(`${item.title}\n${item.start_time ? String(item.start_time).slice(0,5)+"\n" : ""}${item.location || "장소 미정"}`);
      return;
    }
    const day = e.target.closest(".rise-calendar-day[data-date]");
    if (!day || !riseFcIsAdmin) return;
    if (window.matchMedia("(pointer: coarse)").matches) openModal(day.dataset.date);
  });
  grid.addEventListener("keydown", e => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches(".rise-calendar-day[data-date]") && riseFcIsAdmin) {
      e.preventDefault(); openModal(e.target.dataset.date);
    }
  });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!riseFcIsAdmin) return alert("관리자만 일정을 등록할 수 있습니다.");
    const type = $("rise-calendar-type").value;
    const title = $("rise-calendar-title").value.trim();
    const eventDate = $("rise-calendar-date").value;
    const startTime = $("rise-calendar-time").value || null;
    const endTime = $("rise-calendar-end-time").value || null;
    const location = $("rise-calendar-location").value.trim();
    const description = $("rise-calendar-description").value.trim();
    const eventId = $("rise-calendar-event-id").value;
    const matchId = $("rise-calendar-match-id").value;
    const saveButton = $("rise-calendar-save");
    const message = $("rise-calendar-form-message");
    if (!title || !eventDate) return;
    saveButton.disabled = true;
    message.textContent = "저장 중입니다...";
    try {
      if (type === "MATCH") {
        if (eventId) throw new Error("경기 일정은 기존 경기 관리 시스템에서 수정해 주세요.");
        const opponent = title.replace(/^검단라이즈FC\s*vs\s*/i, "").trim() || title;
        const payload = { opponent, match_date:eventDate, match_time:startTime, venue:location, attendance:[], formation:"미정", lineup:[], is_published:true, status:"scheduled", match_notes:description || null, updated_at:new Date().toISOString() };
        const result = matchId
          ? await supabaseClient.from("matches").update(payload).eq("id", matchId)
          : await supabaseClient.from("matches").insert(payload);
        if (result.error) throw result.error;
      } else {
        const payload = { title, event_type:type, event_date:eventDate, start_time:startTime, end_time:endTime, location:location || null, description:description || null, is_published:true };
        const result = eventId
          ? await supabaseClient.from("rise_fc_calendar_events").update(payload).eq("id", eventId)
          : await supabaseClient.from("rise_fc_calendar_events").insert(payload);
        if (result.error) throw result.error;
      }
      closeModal();
      if (eventDate.slice(0,7) !== monthStart(shownMonth).slice(0,7)) shownMonth = new Date(Number(eventDate.slice(0,4)), Number(eventDate.slice(5,7))-1, 1);
      await loadCalendarData();
    } catch (error) {
      console.error("캘린더 저장 오류:", error);
      message.textContent = `저장 실패: ${error.message || error}`;
    } finally {
      saveButton.disabled = false;
    }
  });

  $("rise-calendar-delete").addEventListener("click", async () => {
    if (!riseFcIsAdmin) return alert("관리자만 삭제할 수 있습니다.");
    const matchId = $("rise-calendar-match-id").value;
    const eventId = $("rise-calendar-event-id").value;
    if (!matchId && !eventId) return;
    const isMatch = !!matchId;
    if (!confirm(isMatch ? "이 경기 정보를 완전히 삭제하시겠습니까? 경기 관리 목록에서도 삭제됩니다." : "이 일정을 삭제하시겠습니까?")) return;
    const table = isMatch ? "matches" : "rise_fc_calendar_events";
    const id = isMatch ? matchId : eventId;
    const { error } = await supabaseClient.from(table).delete().eq("id", id);
    if (error) return alert("삭제 실패: " + error.message);
    closeModal();
    await loadCalendarData();
  });

  // Admin state is resolved by the existing rise_fc_admins check.
  setAdminState();
  loadCalendarData();
  supabaseClient.channel("rise-calendar-live-updates")
    .on("postgres_changes", {event:"*", schema:"public", table:"rise_fc_calendar_events"}, loadCalendarData)
    .on("postgres_changes", {event:"*", schema:"public", table:"matches"}, loadCalendarData)
    .subscribe();

})();
