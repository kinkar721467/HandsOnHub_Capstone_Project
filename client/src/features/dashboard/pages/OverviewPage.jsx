import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import { useOverviewMetrics } from "../hooks/useOverviewMetrics";
import OverviewHeroSection from "../components/OverviewHeroSection";
import OverviewPlatformsSection from "../components/OverviewPlatformsSection";
import OverviewActivitySection from "../components/OverviewActivitySection";
import OverviewPortfolioSection from "../components/OverviewPortfolioSection";
import "./OverviewPage.css";

export default function OverviewPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    D,
    loading,
    syncing,
    error,
    reload,
    syncAll,
    year,
    setYear,
    setMonth,
    availableYears,
    E,
    M,
    H,
    ALL,
    pctStrength,
    sortedPlatforms,
    maxPlatformSolved,
    easyPct,
    medPct,
    maxTopic,
    heatCells,
    statCards,
    totalFor,
  } = useOverviewMetrics(user);

  const skillKeys = Object.keys(D.skills);
  const [activeSkillTab, setActiveSkillTab] = useState(skillKeys[0]);
  const goProfile = () => navigate("/dashboard/profile");
  const goPlatformTab = () => navigate("/dashboard/profile?tab=platform");
  const goUploadCv = () => navigate("/dashboard/profile?uploadCv=1");

  return (
    <div className="hoh-dash">
      <div className="wrap">
        {error && (
          <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <span className="sub" style={{ margin: 0, color: "#f87171" }}>{error}</span>
            <button type="button" className="ghost" onClick={reload}>
              Retry
            </button>
          </div>
        )}

        {loading && !error && (
          <div className="sub" style={{ margin: 0 }}>
            Loading dashboard overview…
          </div>
        )}

        <OverviewHeroSection
          user={user}
          D={D}
          pctStrength={pctStrength}
          statCards={statCards}
          syncing={syncing}
          onSync={syncAll}
          onEditProfile={goProfile}
          onUploadCv={goUploadCv}
        />

        <OverviewPlatformsSection
          sortedPlatforms={sortedPlatforms}
          maxPlatformSolved={maxPlatformSolved}
          totalFor={totalFor}
          E={E}
          M={M}
          H={H}
          ALL={ALL}
          easyPct={easyPct}
          medPct={medPct}
          topics={D.topics}
          maxTopic={maxTopic}
          onManage={goPlatformTab}
        />

        <OverviewActivitySection
          subs={D.subs}
          active={D.active}
          heatCells={heatCells}
          year={year}
          setYear={setYear}
          setMonth={setMonth}
          availableYears={availableYears}
        />

        <OverviewPortfolioSection
          D={D}
          skillKeys={skillKeys}
          activeSkillTab={activeSkillTab}
          setActiveSkillTab={setActiveSkillTab}
          onAddProject={goProfile}
        />
      </div>
    </div>
  );
}
