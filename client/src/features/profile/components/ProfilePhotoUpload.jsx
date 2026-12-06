import { useRef } from "react";
import { resolveMediaUrl } from "../../../shared/utils/mediaUrl";

function compressAvatarImage(file, maxSize = 320) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read photo"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export default function ProfilePhotoUpload({
  avatarSrc,
  displayName,
  initials,
  email,
  onPhotoChange,
  toast,
}) {
  const fileRef = useRef(null);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Photo must be under 5 MB");
      return;
    }
    try {
      const compressed = await compressAvatarImage(file);
      onPhotoChange(compressed);
    } catch (err) {
      toast.error(err?.message || "Could not process photo");
    }
  };

  const resolvedAvatar = resolveMediaUrl(avatarSrc);

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handlePhotoChange}
      />

      <div
        className="flex items-center gap-4 pb-6"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        {resolvedAvatar ? (
          <img
            src={resolvedAvatar}
            alt={displayName}
            className="w-16 h-16 rounded-full object-cover flex-shrink-0"
            style={{ border: "2px solid rgba(255,255,255,0.14)" }}
          />
        ) : (
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
            style={{
              background: "linear-gradient(135deg,#2d2d2d,#1a1a1a)",
              border: "2px solid rgba(255,255,255,0.14)",
            }}
          >
            {initials}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="text-white font-bold text-[16px] truncate">{displayName}</p>
          <p className="text-[12px] mt-0.5 truncate" style={{ color: "rgba(255,255,255,0.45)" }}>
            {email}
          </p>
        </div>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium flex-shrink-0
                     transition-all duration-200 hover:bg-white/15"
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "#fff",
          }}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
          Edit photo
        </button>
      </div>
    </>
  );
}
