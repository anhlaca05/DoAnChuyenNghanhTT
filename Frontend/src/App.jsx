import { useEffect, useState } from "react";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3001";

const services = [
  {
    number: "01",
    icon: "✳",
    title: "Thiết kế sáng tạo",
    description:
      "Ý tưởng hình ảnh nhất quán, tạo dấu ấn riêng cho thương hiệu của bạn.",
  },
  {
    number: "02",
    icon: "⌘",
    title: "Website hiện đại",
    description:
      "Trải nghiệm trực quan, dễ sử dụng trên máy tính, máy tính bảng và điện thoại.",
  },
  {
    number: "03",
    icon: "↗",
    title: "Nội dung thương hiệu",
    description:
      "Truyền tải câu chuyện thương hiệu rõ ràng, gần gũi và đáng nhớ.",
  },
];

const projects = [
  { category: "NHẬN DIỆN THƯƠNG HIỆU", name: "Chạm Ceramics", className: "project-clay", mark: "chạm" },
  { category: "THIẾT KẾ WEBSITE", name: "Mộc Nhiên", className: "project-green", mark: "mộc\nnhiên" },
  { category: "NHIẾP ẢNH & SÁNG TẠO", name: "Sunday Market", className: "project-sun", mark: "sunday" },
];

function App() {
  const [apiStatus, setApiStatus] = useState("checking");
  const [menuOpen, setMenuOpen] = useState(false);
  const [formMessage, setFormMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${apiUrl}/api/health`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Backend trả về HTTP ${response.status}`);
        }
        return response.json();
      })
      .then(() => setApiStatus("online"))
      .catch((error) => {
        if (error.name !== "AbortError") {
          setApiStatus("offline");
        }
      });

    return () => controller.abort();
  }, []);

  function handleContactSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = data.get("name").trim();

    setFormMessage(
      `Cảm ơn ${name}! Đây là form giao diện mẫu, dữ liệu chưa được gửi hoặc lưu.`,
    );
    event.currentTarget.reset();
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#trang-chu" onClick={closeMenu} aria-label="Mộc Studio trang chủ">
          <span className="brand-symbol">M</span>
          <span className="brand-name">mộc<span>.</span></span>
          <span className="brand-caption">CREATIVE STUDIO</span>
        </a>

        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span />
          <span />
        </button>

        <nav className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Điều hướng chính">
          <a href="#trang-chu" onClick={closeMenu}>Trang chủ</a>
          <a href="#ve-chung-toi" onClick={closeMenu}>Về chúng tôi</a>
          <a href="#dich-vu" onClick={closeMenu}>Dịch vụ</a>
          <a href="#du-an" onClick={closeMenu}>Dự án</a>
          <a className="nav-contact" href="#lien-he" onClick={closeMenu}>
            Bắt đầu dự án <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>

      <section className="hero" id="trang-chu">
        <div className="hero-copy">
          <p className="eyebrow"><span /> STUDIO SÁNG TẠO ĐỘC LẬP · THÀNH PHỐ HỒ CHÍ MINH</p>
          <h1>
            Tạo nên điều
            <br />
            <span>đáng nhớ.</span>
          </h1>
          <p className="hero-description">
            Mộc đồng hành cùng những thương hiệu có câu chuyện riêng — từ ý
            tưởng đầu tiên đến trải nghiệm số chỉn chu.
          </p>
          <div className="hero-actions">
            <a className="button button-dark" href="#du-an">
              Khám phá dự án <span aria-hidden="true">↗</span>
            </a>
            <a className="text-link" href="#ve-chung-toi">
              Tìm hiểu về Mộc <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="hero-note">
            <span className="note-line" />
            <span>Ý tưởng tốt bắt đầu bằng sự thấu hiểu.</span>
          </div>
        </div>

        <div className="hero-visual" aria-label="Minh họa nhận diện Mộc Studio">
          <div className="visual-orbit orbit-a" />
          <div className="visual-orbit orbit-b" />
          <div className="visual-sun" />
          <div className="visual-card">
            <span className="visual-card-top">MỘC STUDIO · EST. 2024</span>
            <span className="visual-card-word">mộc<span>.</span></span>
            <span className="visual-card-bottom">THIẾT KẾ CÓ CHỦ ĐÍCH</span>
          </div>
          <span className="visual-star star-a">✳</span>
          <span className="visual-star star-b">✳</span>
          <span className="visual-index">01 — 04</span>
        </div>
        <div className="hero-bottom">
          <span>THIẾT KẾ · CHIẾN LƯỢC · TRẢI NGHIỆM</span>
          <a href="#ve-chung-toi">CUỘN ĐỂ KHÁM PHÁ <span aria-hidden="true">↓</span></a>
        </div>
      </section>

      <section className="intro-section section-wrap" id="ve-chung-toi">
        <div className="section-label">
          <span className="section-number">01</span>
          <span>VỀ CHÚNG TÔI</span>
        </div>
        <div className="intro-content">
          <h2>
            Chúng tôi tin rằng
            <br />
            <span>đơn giản là tinh tế.</span>
          </h2>
          <div className="intro-bottom">
            <p>
              Mộc là một studio sáng tạo nhỏ với tình yêu dành cho thiết kế
              chân thành. Chúng tôi giúp ý tưởng trở thành thương hiệu và
              website có cá tính, rõ ràng, dễ nhớ.
            </p>
            <a className="round-link" href="#dich-vu" aria-label="Xem dịch vụ">↘</a>
          </div>
          <div className="stats">
            <div><strong>12<span>+</span></strong><span>Dự án hoàn thành</span></div>
            <div><strong>08</strong><span>Đối tác tin tưởng</span></div>
            <div><strong>03</strong><span>Năm sáng tạo</span></div>
          </div>
        </div>
      </section>

      <section className="services-section" id="dich-vu">
        <div className="section-wrap">
          <div className="section-heading">
            <div className="section-label">
              <span className="section-number">02</span>
              <span>CHÚNG TÔI LÀM GÌ</span>
            </div>
            <h2>Mọi thứ bạn cần<br />để bắt đầu <em>tốt hơn.</em></h2>
          </div>
          <div className="service-grid">
            {services.map((service) => (
              <article className="service-card" key={service.number}>
                <div className="service-top">
                  <span className="service-number">{service.number}</span>
                  <span className="service-icon" aria-hidden="true">{service.icon}</span>
                </div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <a href="#lien-he" aria-label={`Liên hệ về ${service.title}`}>↗</a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="projects-section section-wrap" id="du-an">
        <div className="projects-heading">
          <div>
            <div className="section-label">
              <span className="section-number">03</span>
              <span>MỘT VÀI CÂU CHUYỆN</span>
            </div>
            <h2>Dự án <em>đã thực hiện.</em></h2>
          </div>
          <a className="text-link" href="#lien-he">Cùng tạo câu chuyện mới <span>↗</span></a>
        </div>
        <div className="project-grid">
          {projects.map((project, index) => (
            <article className="project-card" key={project.name}>
              <div className={`project-art ${project.className}`}>
                <span className="project-index">0{index + 1} / 03</span>
                <span className="project-mark">{project.mark.split("\n").map((line) => (
                  <span key={line}>{line}</span>
                ))}</span>
                <span className="project-art-caption">A MOOD FOR SOMETHING GOOD</span>
              </div>
              <div className="project-info">
                <div><span>{project.category}</span><h3>{project.name}</h3></div>
                <span className="project-arrow" aria-hidden="true">↗</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="contact-section" id="lien-he">
        <div className="contact-wrap">
          <div className="contact-copy">
            <div className="section-label section-label-light">
              <span className="section-number">04</span>
              <span>BẮT ĐẦU MỘT ĐIỀU MỚI</span>
            </div>
            <h2>
              Bạn có ý tưởng?
              <br />
              <em>Chúng tôi lắng nghe.</em>
            </h2>
            <p>Để lại lời nhắn, chúng ta cùng tìm cách biến nó thành hiện thực.</p>
            <a className="contact-email" href="mailto:hello@moc.studio">hello@moc.studio <span>↗</span></a>
          </div>

          <form className="contact-form" onSubmit={handleContactSubmit}>
            <label>
              Tên của bạn
              <input name="name" type="text" placeholder="Nguyễn An" autoComplete="name" required />
            </label>
            <label>
              Email
              <input name="email" type="email" placeholder="ban@email.com" autoComplete="email" required />
            </label>
            <label>
              Bạn muốn chia sẻ điều gì?
              <textarea name="message" rows="3" placeholder="Kể cho chúng tôi nghe một chút nhé..." required />
            </label>
            <button type="submit">Gửi lời nhắn <span aria-hidden="true">↗</span></button>
            <p className="form-note" role="status" aria-live="polite">
              {formMessage || "Form mẫu giao diện — chưa gửi hoặc lưu dữ liệu."}
            </p>
          </form>
        </div>
      </section>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#trang-chu">
          <span className="brand-symbol">M</span>
          <span className="brand-name">mộc<span>.</span></span>
        </a>
        <span>© 2026 MỘC CREATIVE STUDIO · MADE WITH CARE</span>
        <div className={`api-status ${apiStatus}`} role="status" title="Kết nối API backend">
          <i />
          {apiStatus === "checking"
            ? "Đang kết nối"
            : apiStatus === "online"
              ? "Backend hoạt động"
              : "Backend ngoại tuyến"}
        </div>
      </footer>
    </main>
  );
}

export default App;
