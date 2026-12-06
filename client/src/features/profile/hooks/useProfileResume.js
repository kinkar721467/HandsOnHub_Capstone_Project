import { useCallback, useMemo, useState } from "react";
import { parseResumeFile } from "../utils/resumeParser";
import {
  computeLocalProfileAudit,
  mergeParsedResumeIntoProfile,
} from "../utils/profileCompleteness";
import {
  deleteCvFileApi,
  getCvFileApi,
  uploadCvFileApi,
} from "../api/profile.api";

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read PDF file"));
    reader.readAsDataURL(file);
  });
}

export function useProfileResume({
  profile,
  setProfile,
  toast,
}) {
  const [parsingResume, setParsingResume] = useState(false);
  const [hasParsedOnce, setHasParsedOnce] = useState(false);

  const audit = useMemo(() => computeLocalProfileAudit(profile), [profile]);

  const handleResumeUpload = useCallback(
    async (file) => {
      if (!file) return;
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        toast.error("Only PDF resumes (.pdf) are supported");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Resume must be under 5 MB");
        return;
      }

      setParsingResume(true);
      try {
        const [parsed, fileData] = await Promise.all([
          parseResumeFile(file),
          fileToDataUrl(file),
        ]);

        let cvStored = true;
        try {
          await uploadCvFileApi({ fileName: file.name, fileData });
        } catch {
          cvStored = false;
        }

        const nextProfile = mergeParsedResumeIntoProfile(profile, parsed);
        nextProfile.res = {
          ...(nextProfile.res || {}),
          file: cvStored ? file.name : nextProfile.res?.file || "",
          hasCvFile: cvStored ? true : Boolean(nextProfile.res?.hasCvFile),
        };

        // Draft only: update local state for user review; do not overwrite DB until user clicks Save
        setProfile(nextProfile);
        setHasParsedOnce(true);

        if (cvStored) {
          toast.success(
            "CV parsed into a draft! Review the tabs and click Save to store changes."
          );
        } else {
          toast.error(
            "CV parsed into a draft, but saving the PDF file failed. Please re-upload."
          );
        }
      } catch (err) {
        toast.error(err?.message || "Failed to parse resume");
      } finally {
        setParsingResume(false);
      }
    },
    [profile, setProfile, toast]
  );

  const handleViewCv = useCallback(async () => {
    try {
      const { data } = await getCvFileApi();
      const url = URL.createObjectURL(data);
      window.open(url, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      toast.error("Saved CV PDF not found. Please re-upload your PDF.");
    }
  }, [toast]);

  const handleClearResume = useCallback(async () => {
    try {
      await deleteCvFileApi();
      setProfile((prev) => ({
        ...prev,
        res: { ...prev.res, file: "", hasCvFile: false },
      }));
      setHasParsedOnce(false);
      toast.success("CV removed");
    } catch {
      toast.error("Failed to remove CV");
    }
  }, [setProfile, toast]);

  return {
    parsingResume,
    hasParsedOnce,
    audit,
    handleResumeUpload,
    handleViewCv,
    handleClearResume,
  };
}
