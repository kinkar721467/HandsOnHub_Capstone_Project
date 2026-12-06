import { useState } from "react";
import { Link } from "react-router-dom";
import { BASE_USER, Icon, PATHS } from "../data/homeData";
import { useHomeState } from "../hooks/useHomeState";
import HomeHeroCard from "../components/HomeHeroCard";
import HomePlanCard from "../components/HomePlanCard";
import HomeCvBanner from "../components/HomeCvBanner";
import HomeLeaderboardCard from "../components/HomeLeaderboardCard";
import HomeRecentCourses from "../components/HomeRecentCourses";
import "./HomePage.css";

export default function HomePage() {
  const {
    currentUserId,
    displayName,
    userCollege,
    userCountry,
    globalRank,
    totalSolved,
    streak,
    coursesCount,
    jobsCount,
    tasks,
    newTask,
    setNewTask,
    toggleTask,
    addTask,
    removeTask,
    lbTab,
    selectLbTab,
    lbRows,
    myRank,
    lbLoading,
    msgIdx,
    fading,
    messages,
    triggerNextMsg,
    cvStatus,
    cvBannerDismissed,
    dismissCvBanner,
  } = useHomeState();

  const [{ greeting, dateLabel }] = useState(() => {
    const now = new Date();
    const hr = now.getHours();
    return {
      greeting: hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening",
      dateLabel: now.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
    };
  });

  const doneCount = tasks.filter((t) => t[1]).length;
  const planPct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  const lbSubtitle =
    lbTab === "college"
      ? `College rankings · ${userCollege || "Not set"}`
      : lbTab === "country"
        ? `Country rankings · ${userCountry || "Not set"}`
        : "Global rankings · Worldwide";

  const statItems = [
    [globalRank ? `#${globalRank}` : "—", "Global rank", "rank", "var(--m)"],
    [totalSolved, "Problems solved", "code", "var(--e)"],
    [`${streak} days`, "Current streak", "flame", "#fb923c"],
    [coursesCount, "Courses in progress", "cap", "var(--b)"],
    [jobsCount, "Strong job matches", "brief", "var(--acc)"],
  ];

  return (
    <div className="hoh-home">
      <div className="wrap">
        <section className="row1">
          <HomeHeroCard
            dateLabel={dateLabel}
            greeting={greeting}
            displayName={displayName}
            doneCount={doneCount}
            totalTasks={tasks.length}
            message={messages[msgIdx]}
            fading={fading}
            onTriggerMsg={triggerNextMsg}
          />
          <HomePlanCard
            tasks={tasks}
            doneCount={doneCount}
            planPct={planPct}
            newTask={newTask}
            setNewTask={setNewTask}
            toggleTask={toggleTask}
            addTask={addTask}
            removeTask={removeTask}
          />
        </section>

        {!cvBannerDismissed && (!cvStatus.hasCv || cvStatus.missing > 0) && (
          <HomeCvBanner cvStatus={cvStatus} onDismiss={dismissCvBanner} />
        )}

        <section className="stats">
          {statItems.map(([val, label, ic, color]) => (
            <div key={label} className="card stat" style={{ "--c": color }}>
              <div className="sic">
                <Icon>{PATHS[ic]}</Icon>
              </div>
              <div>
                <b>{val}</b>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </section>

        <section className="row3">
          <HomeLeaderboardCard
            lbTab={lbTab}
            selectLbTab={selectLbTab}
            lbSubtitle={lbSubtitle}
            lbRows={lbRows}
            myRank={myRank}
            lbLoading={lbLoading}
            currentUserId={currentUserId}
            userCollege={userCollege}
            userCountry={userCountry}
          />

          <div className="card">
            <div className="hd">
              <h3>
                <Icon>{PATHS.brief}</Icon>
                Top job matches
              </h3>
            </div>
            <div>
              {BASE_USER.jobs.map(([role, co, abbr, bg, match]) => (
                <div key={`${co}-${role}`} className="job">
                  <div className="lg" style={{ background: bg }}>
                    {abbr}
                  </div>
                  <div className="t">
                    <b>{role}</b>
                    <small>{co}</small>
                  </div>
                  <span className="pct" style={{ color: "var(--e)" }}>
                    {match}%
                  </span>
                </div>
              ))}
            </div>
            <Link className="link" to="/dashboard/job-profiles">
              See all job matches
            </Link>
          </div>
        </section>

        <HomeRecentCourses />
      </div>
    </div>
  );
}
