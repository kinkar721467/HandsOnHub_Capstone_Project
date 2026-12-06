import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import Card from "../../../shared/components/Card";
import { getPublicProfileApi } from "../api/profile.api";
import { buildPublicOverviewMetrics } from "../../dashboard/hooks/useOverviewMetrics";
import OverviewHeroSection from "../../dashboard/components/OverviewHeroSection";
import OverviewPlatformsSection from "../../dashboard/components/OverviewPlatformsSection";
import OverviewActivitySection from "../../dashboard/components/OverviewActivitySection";
import OverviewPortfolioSection from "../../dashboard/components/OverviewPortfolioSection";
import "../../dashboard/pages/OverviewPage.css";

export default function PublicProfilePage() {
  const { username } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isAdminView = location.pathname.startsWith("/admin");
  const isDashboardView = location.pathname.startsWith("/dashboard");
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    getPublicProfileApi(username)
      .then(({ data }) => {
        if (cancelled) return;
        const p = data?.data || null;
        setProfile(p);
        if (p) {
          document.title = `${p.basic?.fullName || p.username} (@${p.username})`;
        }
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [username]);

  const metrics = useMemo(() => buildPublicOverviewMetrics(profile), [profile]);
  const skillKeys = Object.keys(metrics.D.skills);
  const [activeSkillTab, setActiveSkillTab] = useState(skillKeys[0]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050506] text-white flex items-center justify-center p-6">
        <p className="text-sm text-white/50">Loading profile…</p>
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="min-h-screen bg-[#050506] text-white flex items-center justify-center p-6">
        <Card className="max-w-md w-full text-center flex flex-col items-center gap-3 py-10">
          <h1 className="text-xl font-bold text-white">Profile Unavailable</h1>
          <p className="text-sm text-white/55">
            @{username} does not exist or has set their profile to private.
          </p>
          <Link
            to={isAdminView ? "/admin/users" : isDashboardView ? "/dashboard" : "/auth"}
            className="mt-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white text-[#09090b] hover:opacity-90"
          >
            {isAdminView ? "Back to Users" : "Go to Home"}
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="hoh-dash">
      <div className="wrap">
        {(isAdminView || isDashboardView) && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button
              type="button"
              className="ghost"
              onClick={() => (isAdminView ? navigate("/admin/users") : navigate(-1))}
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              ← {isAdminView ? "Back to Users" : "Back"}
            </button>
          </div>
        )}

        <OverviewHeroSection
          user={null}
          D={metrics.D}
          pctStrength={metrics.pctStrength}
          statCards={metrics.statCards}
          readOnly
          viewCount={profile.viewCount ?? 0}
        />

        {profile.bio && (
          <section className="card">
            <h2 className="h2i">About</h2>
            <p className="sub" style={{ margin: "6px 0 0", whiteSpace: "pre-line", color: "rgba(255,255,255,0.78)" }}>
              {profile.bio}
            </p>
          </section>
        )}

        <OverviewPlatformsSection
          sortedPlatforms={metrics.sortedPlatforms}
          maxPlatformSolved={metrics.maxPlatformSolved}
          totalFor={metrics.totalFor}
          E={metrics.E}
          M={metrics.M}
          H={metrics.H}
          ALL={metrics.ALL}
          easyPct={metrics.easyPct}
          medPct={metrics.medPct}
          topics={metrics.D.topics}
          maxTopic={metrics.maxTopic}
          readOnly
        />

        <OverviewActivitySection
          subs={metrics.D.subs}
          active={metrics.D.active}
          heatCells={metrics.heatCells}
          readOnly
        />

        <OverviewPortfolioSection
          D={metrics.D}
          skillKeys={skillKeys}
          activeSkillTab={activeSkillTab}
          setActiveSkillTab={setActiveSkillTab}
          readOnly
        />
      </div>
    </div>
  );
}
