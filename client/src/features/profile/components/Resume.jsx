import { Divider, SaveButton } from "./ProfileFields";
import { useProfileSection } from "../hooks/useProfileSection";
import ResumeWorkSection from "./ResumeWorkSection";
import ResumeProjectsSection from "./ResumeProjectsSection";

export default function Resume({
  profile,
  setProfile,
  saveSections,
  toast,
}) {
  const {
    errors,
    saving,
    updateListItem,
    addListItem,
    removeListItem,
    validateAndSave,
  } = useProfileSection({ setProfile, saveSections, toast });

  const isPro = profile.type !== "Student";
  const workList = profile.work?.length ? profile.work : [{}];
  const trainList = profile.train?.length ? profile.train : [{}];
  const projList = profile.proj?.length ? profile.proj : [{}];
  const achList = profile.ach?.length ? profile.ach : [{}];
  const res = profile.res ?? {};

  const setRes = (field) => (e) => {
    const val = e.target.value;
    setProfile((prev) => ({
      ...prev,
      res: { ...prev.res, [field]: val },
    }));
  };

  const pickFields = (obj = {}, keys = []) => {
    const out = {};
    for (const k of keys) {
      if (obj[k] !== undefined) out[k] = obj[k];
    }
    return out;
  };

  const hasAnyValue = (obj = {}) =>
    Object.values(obj).some((v) => v !== "" && v !== false && v != null);

  const handleSave = () => {
    const cleanRes = {
      linkedin: res.linkedin || "",
      portfolio: res.portfolio || "",
    };
    const cleanWork = workList
      .map((item) =>
        pickFields(item, ["company", "title", "type", "loc", "start", "end", "now", "desc", "tech"])
      )
      .filter(hasAnyValue);
    const cleanTrain = trainList
      .map((item) =>
        pickFields(item, ["org", "role", "start", "end", "desc"])
      )
      .filter(hasAnyValue);
    const cleanProj = projList
      .map((item) =>
        pickFields(item, ["title", "start", "end", "desc", "tech", "link"])
      )
      .filter(hasAnyValue);
    const cleanAch = achList
      .map((item) =>
        pickFields(item, ["title", "date", "link"])
      )
      .filter(hasAnyValue);

    return validateAndSave(
      profile,
      () => {
        const nextErrors = {};
        if (isPro) {
          workList.forEach((item, i) => {
            if (!hasAnyValue(item)) return;
            if (!String(item.company ?? "").trim()) nextErrors[`work.${i}.company`] = true;
            if (!String(item.title ?? "").trim()) nextErrors[`work.${i}.title`] = true;
          });
        } else {
          trainList.forEach((item, i) => {
            if (!hasAnyValue(item)) return;
            if (!String(item.org ?? "").trim()) nextErrors[`train.${i}.org`] = true;
          });
        }
        projList.forEach((item, i) => {
          if (!hasAnyValue(item)) return;
          if (!String(item.title ?? "").trim()) nextErrors[`proj.${i}.title`] = true;
        });
        achList.forEach((item, i) => {
          if (!hasAnyValue(item)) return;
          if (!String(item.title ?? "").trim()) nextErrors[`ach.${i}.title`] = true;
        });
        return nextErrors;
      },
      [
        isPro ? ["work", { work: cleanWork }] : ["trainings", { train: cleanTrain }],
        ["projects", { proj: cleanProj }],
        ["achievements", { ach: cleanAch }],
        ["links", { res: cleanRes }],
      ]
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <Divider />

      <ResumeWorkSection
        isPro={isPro}
        workList={workList}
        trainList={trainList}
        errors={errors}
        updateListItem={updateListItem}
        addListItem={addListItem}
        removeListItem={removeListItem}
      />

      <Divider />

      <ResumeProjectsSection
        projList={projList}
        achList={achList}
        res={res}
        errors={errors}
        updateListItem={updateListItem}
        addListItem={addListItem}
        removeListItem={removeListItem}
        setRes={setRes}
      />

      <SaveButton onClick={handleSave} loading={saving} />
    </div>
  );
}
