import { money } from "../../shared/data";
import { Icon, Status } from "../../shared/ui";

function Payments({ notify }) {
  return (
    <>
      <div className="grid metric-cards">
        <div className="metric-card">
          <span>Tổng thu thành công</span>
          <b>{money(517500)}</b>
          <div className="progress">
            <i style={{ width: "72%" }} />
          </div>
        </div>
        <div className="metric-card">
          <span>Tổng hoàn tiền</span>
          <b style={{ color: "var(--red)" }}>{money(112500)}</b>
          <div className="progress">
            <i style={{ width: "24%", background: "var(--red)" }} />
          </div>
        </div>
        <div className="metric-card">
          <span>Tỷ lệ tiền cọc</span>
          <b style={{ color: "var(--blue)" }}>30%</b>
          <button
            className="link-btn"
            onClick={() =>
              notify("Cấu hình tiền cọc", "Tỷ lệ cọc hiện tại là 30%.")
            }
          >
            Cập nhật cấu hình →
          </button>
        </div>
      </div>
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Giao dịch gần đây</h2>
            <p className="panel-sub">
              Đối soát tiền cọc, thanh toán và hoàn tiền
            </p>
          </div>
          <button
            className="btn btn-soft"
            onClick={() =>
              notify(
                "Đối soát hoàn tất",
                "Không phát hiện giao dịch chênh lệch.",
              )
            }
          >
            Đối soát
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã giao dịch</th>
                <th>Loại</th>
                <th>Số tiền</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["PAY-89142", "Thu tiền cọc", 202500, "Thành công"],
                ["PAY-89105", "Thanh toán phần còn lại", 315000, "Thành công"],
                ["PAY-89094", "Hoàn tiền cọc", -112500, "Đã hoàn"],
              ].map((row) => (
                <tr key={row[0]}>
                  <td>
                    <b>{row[0]}</b>
                  </td>
                  <td>{row[1]}</td>
                  <td className="cell-title">{money(Math.abs(row[2]))}</td>
                  <td>
                    <Status tone={row[2] < 0 ? "info" : "success"}>
                      {row[3]}
                    </Status>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export default Payments;
