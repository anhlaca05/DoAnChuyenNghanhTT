import { useState } from "react";
import { money } from "../../dung-chung/du-lieu";

function BaoCao({ onReport = async () => null }) {
  const today = new Date();
  const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  const [from, setFrom] = useState(`${month}-01`);
  const [to, setTo] = useState(
    `${month}-${String(new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()).padStart(2, "0")}`,
  );
  const [report, setReport] = useState(null);
  async function load(event) {
    event.preventDefault();
    setReport(await onReport(from, to));
  }
  const summary = report?.summary || {};
  return (
    <>
      <form className="report-filter-card" onSubmit={load}>
        <div className="field">
          <label>Từ ngày</label>
          <input
            className="input"
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
          />
        </div>
        <div className="field">
          <label>Đến ngày</label>
          <input
            className="input"
            type="date"
            value={to}
            onChange={(event) => setTo(event.target.value)}
          />
        </div>
        <button className="btn btn-primary" type="submit">
          Xem báo cáo
        </button>
        <button
          className="btn btn-ghost"
          type="button"
          onClick={() => window.print()}
        >
          Xuất báo cáo
        </button>
      </form>
      <div className="grid stat-grid">
        <div className="stat-card">
          <div className="stat-label">Doanh thu</div>
          <div className="stat-value">
            {money(Number(summary.revenue || 0))}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Lượt đặt sân</div>
          <div className="stat-value">{summary.bookings ?? 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Tỷ lệ lấp đầy</div>
          <div className="stat-value">{summary.occupancyRate ?? 0}%</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Đơn bị ảnh hưởng bảo trì</div>
          <div className="stat-value">{summary.maintenanceAffected ?? 0}</div>
        </div>
      </div>
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Báo cáo theo sân</h2>
            <p className="panel-sub">
              Doanh thu là tiền thu thành công trừ tiền hoàn thành công.
            </p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Sân</th>
                <th>Lượt đặt</th>
                <th>Doanh thu</th>
                <th>Tỷ lệ lấp đầy</th>
              </tr>
            </thead>
            <tbody>
              {(report?.byCourt || []).map((court) => (
                <tr key={court.court_id || court.court_name}>
                  <td className="cell-title">{court.court_name}</td>
                  <td>{court.bookings || 0}</td>
                  <td className="cell-title">
                    {money(Number(court.revenue || 0))}
                  </td>
                  <td>{court.occupancyRate ?? 0}%</td>
                </tr>
              ))}
              {!report && (
                <tr>
                  <td colSpan="4" className="empty-state">
                    Chọn khoảng thời gian để xem báo cáo.
                  </td>
                </tr>
              )}
              {report && !report.byCourt?.length && (
                <tr>
                  <td colSpan="4" className="empty-state">
                    Chưa có dữ liệu trong khoảng thời gian này.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export default BaoCao;
