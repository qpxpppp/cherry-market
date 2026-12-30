
const SUPABASE_URL = "https://aljwtofejtgpgpapkqpo.supabase.co";
const SUPABASE_KEY = "sb_publishable_8uvmVdY6qICfiXyF9vN7ew_l9BKcdz3";
const ADMIN_UID = "e614a8f3-9ee8-4673-9935-8321b063b2ba";

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const ADMIN_PAGES = [
  { name: "관리자 홈", url: "admin.html" },
  { name: "상품 등록", url: "product.html" },
  { name: "재고 등록", url: "inventory-add.html" },
  { name: "재고 목록", url: "inventory-list.html" },
  { name: "충전 신청", url: "topup-admin.html" },
  { name: "주문 내역", url: "orders.html" }
];

function el(id) {
  return document.getElementById(id);
}

function showMessage(message, type = "error") {
  const box = el("message");
  if (!box) {
    alert(message);
    return;
  }

  box.textContent = message;
  box.style.color = type === "success" ? "#16834a" : "#d33";
}

function renderAdminNav() {
  const nav = el("adminNav");
  if (!nav) return;

  nav.innerHTML = `
    <div class="admin-nav">
      ${ADMIN_PAGES.map(page => `
        <a href="${page.url}">${page.name}</a>
      `).join("")}
      <button type="button" id="logoutBtn">로그아웃</button>
    </div>
  `;

  const style = document.createElement("style");
  style.textContent = `
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 20px;
      background: #fff7fa;
      color: #49343e;
      font-family: Arial, "Noto Sans KR", sans-serif;
    }
    .hidden { display: none !important; }
    .admin-nav {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 18px 0 25px;
    }
    .admin-nav a,
    .admin-nav button {
      display: inline-block;
      padding: 10px 14px;
      border: 1px solid #f0cbd9;
      border-radius: 10px;
      background: white;
      color: #75495b;
      text-decoration: none;
      font-size: 14px;
      cursor: pointer;
    }
    .admin-nav a:hover,
    .admin-nav button:hover {
      background: #ffeaf2;
    }
    .admin-nav button {
      background: #f8e1e9;
    }
    input, select, textarea, button {
      font: inherit;
    }
    input, select, textarea {
      max-width: 100%;
    }
    button {
      cursor: pointer;
    }
    .panel {
      padding: 20px;
      margin: 15px 0;
      border: 1px solid #f0dce4;
      border-radius: 14px;
      background: white;
    }
    #message {
      margin: 12px 0;
      font-size: 14px;
    }
  `;
  document.head.appendChild(style);

  const logoutBtn = el("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      await db.auth.signOut();
      location.href = "admin.html";
    });
  }
}

async function checkAdmin() {
  renderAdminNav();

  const loginBox = el("loginBox");
  const adminArea = el("adminArea");

  const { data: { session }, error } = await db.auth.getSession();

  if (error || !session || session.user.id !== ADMIN_UID) {
    if (session) await db.auth.signOut();

    if (loginBox) loginBox.classList.remove("hidden");
    if (adminArea) adminArea.classList.add("hidden");

    return false;
  }

  if (loginBox) loginBox.classList.add("hidden");
  if (adminArea) adminArea.classList.remove("hidden");

  return true;
}

async function adminLogin() {
  const email = el("adminEmail")?.value.trim();
  const password = el("adminPassword")?.value;

  if (!email || !password) {
    showMessage("이메일과 비밀번호를 입력해 주세요.");
    return;
  }

  const { data, error } = await db.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    showMessage("로그인 실패: " + error.message);
    return;
  }

  if (data.user.id !== ADMIN_UID) {
    await db.auth.signOut();
    showMessage("관리자 계정만 로그인할 수 있습니다.");
    return;
  }

  location.reload();
}

document.addEventListener("DOMContentLoaded", () => {
  const loginBtn = el("loginBtn");
  if (loginBtn) {
    loginBtn.addEventListener("click", adminLogin);
  }

  const passwordInput = el("adminPassword");
  if (passwordInput) {
    passwordInput.addEventListener("keydown", event => {
      if (event.key === "Enter") adminLogin();
    });
  }
});
