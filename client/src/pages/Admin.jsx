// Admin page - a placeholder for the MVP.
// Admins are accounts with an @campusjai.org email.
// Reviewing reports (hide events, fix exam dates) is planned for a later release.
import { LuShield, LuFlag } from "react-icons/lu";
import { useFetch } from "../lib/useFetch.js";

export default function Admin() {
  const { data: reports } = useFetch("/admin/reports");

  return (
    <div className="page" style={{ maxWidth: 820 }}>
      <div className="page-head">
        <div>
          <div className="eyebrow">CampusJai admin</div>
          <h1>Admin tools</h1>
          <p>Coming in the next release.</p>
        </div>
      </div>
      <div className="glass panel">
        <div className="empty">
          <LuShield />
          <h2 style={{ margin: "6px 0" }}>Nothing to manage here yet</h2>
          <p>
            Reports from students are being collected. Reviewing them here
            (hiding fake events, fixing exam dates) is planned for a later release.
          </p>
          <span className="chip">
            <LuFlag /> {reports ? reports.length : 0} open reports waiting
          </span>
        </div>
      </div>
    </div>
  );
}
