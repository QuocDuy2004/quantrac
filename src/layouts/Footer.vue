<template>
  <footer class="footer">
    <div class="wrap">
      <!-- Cột 1: Thương hiệu + mô tả -->
      <div class="col">
        <div class="brand">
          <img class="logo" :src="logoSrc" alt="logo" v-if="logoSrc" />
          <div class="brand-texts">
            <div class="brand-name">{{ orgName }}</div>
            <div class="brand-sub">{{ orgSubtitle }}</div>
          </div>
        </div>
        <p class="about">
          Hệ thống quan trắc môi trường thời gian thực: chất lượng không khí, nhiệt độ, độ ẩm,
          mưa, PM2.5, áp suất… Dữ liệu từ các trạm phân bố theo khu vực, hỗ trợ giám sát & cảnh báo sớm.
        </p>
        <div class="badges">
          <span class="chip">Realtime</span>
          <span class="chip">GIS</span>
          <span class="chip">Analytics</span>
          <span class="chip">Alerts</span>
        </div>
      </div>

      <!-- Cột 2: Liên hệ -->
      <div class="col">
        <h4 class="h4">Liên hệ</h4>
        <ul class="list">
          <li><span class="icon">📞</span> <a :href="`tel:${phone}`">{{ phone }}</a> (Hotline)</li>
          <li><span class="icon">☎️</span> <a :href="`tel:${landline}`">{{ landline }}</a> (Trực tổng đài)</li>
          <li><span class="icon">✉️</span> <a :href="`mailto:${email}`">{{ email }}</a></li>
          <li><span class="icon">🕘</span> Giờ làm việc: {{ hours }}</li>
          <li><span class="icon">📍</span> {{ address }}</li>
        </ul>
        <div class="socials">
          <a :href="links.facebook" target="_blank" rel="noreferrer" aria-label="Facebook">𝔣</a>
          <a :href="links.youtube"  target="_blank" rel="noreferrer" aria-label="YouTube">▶︎</a>
          <a :href="links.twitter"  target="_blank" rel="noreferrer" aria-label="X/Twitter">𝕏</a>
          <a :href="links.github"   target="_blank" rel="noreferrer" aria-label="GitHub">⑂</a>
        </div>
      </div>

      <!-- Cột 3: Liên kết nhanh -->
      <div class="col">
        <h4 class="h4">Liên kết nhanh</h4>
        <nav class="links">
          <RouterLink class="lnk" to="/dashboard">Bản đồ</RouterLink>
          <RouterLink class="lnk" to="/charts">Biểu đồ tổng</RouterLink>
          <RouterLink class="lnk" to="/about">Giới thiệu</RouterLink>
          <RouterLink class="lnk" to="/docs">Tài liệu</RouterLink>
          <RouterLink class="lnk" to="/support">Hỗ trợ</RouterLink>
        </nav>
      </div>

      <!-- Cột 4: Pháp lý -->
      <div class="col">
        <h4 class="h4">Pháp lý</h4>
        <ul class="list">
          <li><RouterLink class="lnk" to="/terms">Điều khoản sử dụng</RouterLink></li>
          <li><RouterLink class="lnk" to="/privacy">Chính sách bảo mật</RouterLink></li>
          <li><RouterLink class="lnk" to="/sla">Cam kết dịch vụ (SLA)</RouterLink></li>
          <li><RouterLink class="lnk" to="/compliance">Tuân thủ & Quy chuẩn</RouterLink></li>
        </ul>
        <div class="subscribe">
          <input
            v-model.trim="subEmail"
            type="email"
            class="in"
            placeholder="Nhập email để nhận bản tin"
            @keyup.enter="emitSubscribe"
          />
          <button class="btn" @click="emitSubscribe">Đăng ký</button>
        </div>
      </div>

      <!-- Cột 5: Thành viên -->
      <div class="col">
        <h4 class="h4">Thành viên</h4>
        <ul class="list members">
          <li v-for="(m, i) in teamMembers" :key="i">
            <span class="avatar">{{ initials(m) }}</span>
            <span class="member-name">{{ m }}</span>
          </li>
        </ul>
      </div>
    </div>

    <div class="bar">
      <div>© {{ year }} {{ orgName }} — All rights reserved.</div>
      <div class="mini">
        <span>Phiên bản: {{ version }}</span>
        <span class="dot">•</span>
        <RouterLink to="/status" class="lnk">Trạng thái hệ thống</RouterLink>
      </div>
    </div>
  </footer>
</template>

<script>
export default {
  name: 'AppFooter',
  props: {
    orgName: { type: String, default: 'Quan trắc Cao Đẳng Công Thương' },
    orgSubtitle: { type: String, default: 'Sở TN&MT — Hệ thống giám sát trực tuyến' },
    address: { type: String, default: 'Số 20, đường Tăng Nhơn Phú, phường Phước Long B, Quận 9, TP.HCM' },
    phone: { type: String, default: '033 4713 016' },
    landline: { type: String, default: '033 4713 016' },
    email: { type: String, default: 'duybuntv@gmail.com' },
    hours: { type: String, default: 'T2–T6: 08:00–17:30' },
    links: {
      type: Object,
      default: () => ({ facebook: '#', youtube: '#', twitter: '#', github: '#' }),
    },
    logoSrc: { type: String, default: '' },
    version: { type: String, default: 'v1.0.0' },
    /* ✅ danh sách 5 thành viên */
    teamMembers: {
      type: Array,
      default: () => ['Quốc Duy', 'Thành Trung', 'Hoàng Phong', 'Thu Thảo', 'Văn Phi'],
    },
  },
  emits: ['subscribe'],
  data() { return { subEmail: '' } },
  computed: { year() { return new Date().getFullYear() } },
  methods: {
    emitSubscribe() {
      if (!this.subEmail) return
      this.$emit('subscribe', this.subEmail)
      this.subEmail = ''
    },
    initials(name) {
      return String(name)
        .split(/\s+/)
        .slice(0, 2)
        .map(s => s.charAt(0).toUpperCase())
        .join('');
    },
  },
}
</script>

<style scoped>
/* ✅ tạo khoảng hở phía trên footer */
.footer { margin-top: 12px; border-top: 1px solid #1f2a44; background: #0e1737; color: #e8efff; }

/* auto-fit để thêm cột thành viên không phải sửa số cột */
.wrap { 
  display: grid; 
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); 
  gap: 20px; 
  padding: 20px 16px; 
}
.col { display: grid; gap: 12px; }

.brand { display: flex; gap: 10px; align-items: center; }
.logo { width: 36px; height: 36px; border-radius: 8px; object-fit: cover; background: #0b122b; }
.brand-name { font-weight: 900; }
.brand-sub { opacity: .85; font-size: 12px; }
.about { margin: 0; opacity: .95; line-height: 1.5; }

.badges { display: flex; gap: 6px; flex-wrap: wrap; }
.chip { font-size: 12px; padding: 4px 8px; border-radius: 999px; background: rgba(59,130,246,.12); color: #93c5fd; border: 1px solid rgba(59,130,246,.35); }

.h4 { margin: 0; font-size: 14px; letter-spacing: .2px; text-transform: uppercase; opacity: .9; }
.list { margin: 0; padding-left: 0; display: grid; gap: 6px; list-style: none; }
.icon { width: 18px; display: inline-block; text-align: center; }

.socials { display: flex; gap: 10px; }
.socials a { width: 32px; height: 32px; border-radius: 8px; background: #111b3b; display: grid; place-items: center; text-decoration: none; color: #e8efff; border: 1px solid #2b3a63; }
.socials a:hover { filter: brightness(1.1); }

.links, .links .lnk { display: grid; gap: 8px; }
.lnk { color: #93c5fd; text-decoration: none; }
.lnk:hover { text-decoration: underline; }

.subscribe { display: flex; gap: 8px; }
.in { flex: 1; min-width: 160px; padding: 8px 10px; border-radius: 10px; border: 1px solid #2b3a63; background: #121a36; color: #e8efff; outline: none; }
.in:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,.25); }
.btn { padding: 8px 12px; border-radius: 10px; border: 1px solid #2b3a63; background: #1e2a52; color: #e8efff; cursor: pointer; }
.btn:hover { filter: brightness(1.1); }

/* ✅ style cột thành viên */
.members li { display:flex; align-items:center; gap:8px; }
.avatar{
  width: 28px; height: 28px; border-radius: 8px;
  display:grid; place-items:center; font-weight:700; font-size:12px;
  color:#e8efff; background:#111b3b; border:1px solid #2b3a63;
}
.member-name{ opacity:.95 }

.bar { padding: 10px 16px; border-top: 1px solid #1f2a44; display: flex; gap: 8px; justify-content: space-between; align-items: center; background: #0b122b; }
.mini { display: flex; gap: 8px; align-items: center; opacity: .9; }
.dot { opacity: .5; }
</style>
