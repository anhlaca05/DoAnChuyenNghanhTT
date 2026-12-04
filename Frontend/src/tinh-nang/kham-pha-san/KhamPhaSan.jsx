import { money, sports } from "../../dung-chung/du-lieu";
import { Icon } from "../../dung-chung/giao-dien";

function KhamPhaSan({ sport, setSport, courts: visible, onBook }) {
  return (
    <div className="customer-home">
      <section
        className="home-hero"
        style={{
          backgroundImage:
            "linear-gradient(90deg,rgba(39,55,43,.94),rgba(39,55,43,.55) 48%,rgba(39,55,43,.08)),url('https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1600&q=88')",
        }}
      >
        <div className="home-hero-copy">
          <div className="home-kicker">
            <span />
            NƠI MỌI TRẬN ĐẤU BẮT ĐẦU
          </div>
          <h1>
            Tìm sân dễ dàng.
            <br />
            <em>Ra sân hết mình.</em>
          </h1>
          <p>
            Sân tốt, giờ đẹp, đồng đội sẵn sàng. Đặt sân yêu thích chỉ trong vài
            chạm.
          </p>
        </div>
      </section>
      <section className="home-section home-sports">
        <div className="home-section-title">Hôm nay, bạn muốn chơi gì?</div>
        <div className="home-sport-tabs">
          {sports.map((item) => (
            <button
              key={item}
              className={"home-sport " + (sport === item ? "active" : "")}
              onClick={() => setSport(item)}
            >
              <Icon name={item === "Tất cả" ? "grid" : "star"} />
              {item}
            </button>
          ))}
        </div>
      </section>
      <section className="home-section home-featured">
        <div className="home-heading-row">
          <div>
            <h2>
              Sân nổi bật gần bạn{" "}
              <span className="home-count">{visible.length} sân</span>
            </h2>
            <p>Chọn một điểm hẹn, bắt đầu một trận đấu đáng nhớ.</p>
          </div>
          <div className="home-heading-actions">
            <button className="home-filter-button">☷ Bộ lọc</button>
            <button className="home-filter-button">
              Sắp xếp: Đề xuất cho bạn⌄
            </button>
          </div>
        </div>
        <div className="home-court-grid">
          {visible.map((court) => (
            <article className="home-court-card" key={court.id}>
              <div
                className="home-court-photo"
                style={{
                  backgroundImage:
                    "linear-gradient(180deg,rgba(39,55,43,.05),rgba(39,55,43,.62)),url('" +
                    court.image +
                    "')",
                }}
              >
                <span className="home-court-type">{court.sport}</span>
                <span className="home-court-rating">★ {court.rating}</span>
                <span className="home-court-tag">
                  {court.status.includes("Bảo trì")
                    ? "Tạm ngưng nhận đặt"
                    : "Sân sẵn sàng"}
                </span>
              </div>
              <div className="home-court-body">
                <h3>{court.name}</h3>
                <p>Trung tâm TDTT Thống Nhất</p>
                <div className="home-court-foot">
                  <strong>
                    {money(court.price)}
                    <small>/giờ</small>
                  </strong>
                  <button onClick={() => onBook(court.id)}>Đặt sân →</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default KhamPhaSan;
