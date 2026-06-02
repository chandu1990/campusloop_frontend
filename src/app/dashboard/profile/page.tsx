"use client";

import { useState, useRef, useEffect } from "react";
import { Camera, Upload } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { WHO_CAN_MESSAGE_OPTIONS, whoCanMessageLabel } from "@/lib/messaging";
import { formatUserRole } from "@/lib/userDisplay";
import type { User, WhoCanMessage } from "@/lib/types";

export default function ProfilePage() {
  const { user, token, updateUser } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [whoCanMessage, setWhoCanMessage] = useState<WhoCanMessage>("everyone");
  const [alumniOfInstitution, setAlumniOfInstitution] = useState(false);
  const [batchYear, setBatchYear] = useState("");
  const [saving, setSaving] = useState(false);
  const [graduating, setGraduating] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [selectedPhotoName, setSelectedPhotoName] = useState<string | null>(null);
  const photoRef = useRef<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayUser = profile || user;

  const syncFormFromUser = (source: User) => {
    setBio(source.bio || "");
    setCompany(source.current_company || "");
    setPosition(source.current_position || "");
    setWhoCanMessage(source.contact_preferences?.who_can_message || "everyone");
    setAlumniOfInstitution(Boolean(source.alumni_of_institution));
    setBatchYear(source.batch_year ? String(source.batch_year) : "");
  };

  useEffect(() => {
    if (!token || !user) return;

    api.getUser(token, user.id).then(({ user: fullUser }) => {
      setProfile(fullUser);
      syncFormFromUser(fullUser);
    });
  }, [token, user?.id]);

  if (!user || !token || !displayUser) return null;

  const canEditAlumnusStatus = displayUser.role !== "alumni" && displayUser.role !== "admin";
  const showMemberProfileFields = displayUser.role !== "admin";

  const resetPhotoSelection = () => {
    photoRef.current = null;
    setPhotoPreview(null);
    setSelectedPhotoName(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const resetForm = () => {
    syncFormFromUser(displayUser);
    resetPhotoSelection();
    setEditing(false);
  };

  const startEditing = () => {
    syncFormFromUser(displayUser);
    resetPhotoSelection();
    setEditing(true);
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    photoRef.current = file;
    setPhotoPreview(URL.createObjectURL(file));
    setSelectedPhotoName(file.name);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { user: updated } = await api.updateProfile(
        token,
        user.id,
        {
          bio,
          current_company: showMemberProfileFields ? company : displayUser.current_company ?? "",
          current_position: showMemberProfileFields ? position : displayUser.current_position ?? "",
          contact_preferences: { who_can_message: whoCanMessage },
          alumni_of_institution: displayUser.role === "alumni"
            ? true
            : canEditAlumnusStatus
              ? alumniOfInstitution
              : Boolean(displayUser.alumni_of_institution),
          batch_year:
            displayUser.role === "alumni" || canEditAlumnusStatus
              ? batchYear
                ? parseInt(batchYear, 10)
                : null
              : displayUser.batch_year ?? null,
        },
        photoRef.current || undefined
      );
      updateUser(updated);
      setProfile(updated);
      syncFormFromUser(updated);
      resetPhotoSelection();
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleGraduate = async () => {
    if (!token || !user || !confirm("Mark yourself as graduated? Your role will change to Alumni.")) return;
    setGraduating(true);
    try {
      const { user: updated } = await api.graduate(token, user.id);
      updateUser(updated);
      setProfile(updated);
      syncFormFromUser(updated);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not update status");
    } finally {
      setGraduating(false);
    }
  };

  const showGraduateAction = displayUser.role === "student";

  return (
    <DashboardLayout>
      <DashboardPageShell title="Profile" subtitle="Manage your photo, bio, and account preferences.">
        <Card className="p-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-6">
              <div className="flex flex-col items-center gap-3">
                <div className="relative group">
                  <Avatar
                    name={displayUser.full_name}
                    src={photoPreview || displayUser.profile_photo_url}
                    size="lg"
                  />
                  {editing && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Change profile photo"
                    >
                      <Camera className="w-6 h-6 text-white" />
                    </button>
                  )}
                </div>

                {editing && (
                  <div className="text-center space-y-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {displayUser.profile_photo_url || photoPreview ? "Change photo" : "Upload photo"}
                    </Button>
                    {selectedPhotoName && (
                      <p className="text-xs text-slate-500 max-w-[140px] truncate">{selectedPhotoName}</p>
                    )}
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoSelect}
                />
              </div>

              <div>
                <h1 className="text-2xl font-bold">{displayUser.full_name}</h1>
                <p className="text-slate-500">{formatUserRole(displayUser)}</p>
                {displayUser.alumni_of_institution && displayUser.role !== "alumni" && (
                  <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-brand-primary/10 text-brand-primary text-xs font-medium">
                    Gautami Alumnus
                  </span>
                )}
                {displayUser.branch && <p className="text-sm text-slate-500 mt-1">{displayUser.branch.name}</p>}
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => (editing ? resetForm() : startEditing())}>
              {editing ? "Cancel" : "Edit Profile"}
            </Button>
          </div>

          {editing ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                Upload a profile photo to replace your initials avatar. It will appear across the feed, chat, and sidebar.
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent min-h-[100px] focus:outline-none focus:ring-2 focus:ring-brand-primary/50"
                />
              </div>
              {showMemberProfileFields && (
                <>
                  <Input label="Current Company" value={company} onChange={(e) => setCompany(e.target.value)} />
                  <Input label="Current Position" value={position} onChange={(e) => setPosition(e.target.value)} />
                </>
              )}
              {canEditAlumnusStatus && (
                <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={alumniOfInstitution}
                      onChange={(e) => setAlumniOfInstitution(e.target.checked)}
                      className="mt-1"
                    />
                    <span>
                      <span className="block text-sm font-medium">I studied at this school (alumnus)</span>
                      <span className="block text-xs text-slate-500 mt-0.5">
                        Check this if you graduated or previously attended, including faculty who were students here.
                      </span>
                    </span>
                  </label>
                  {alumniOfInstitution && (
                    <Input
                      label="Graduation year (class of)"
                      type="number"
                      value={batchYear}
                      onChange={(e) => setBatchYear(e.target.value)}
                      placeholder="e.g. 2015"
                    />
                  )}
                </div>
              )}
              {displayUser.role === "alumni" && (
                <Input
                  label="Graduation year (class of)"
                  type="number"
                  value={batchYear}
                  onChange={(e) => setBatchYear(e.target.value)}
                />
              )}
              <div>
                <label className="block text-sm font-medium mb-1.5">Who can message you</label>
                <select
                  value={whoCanMessage}
                  onChange={(e) => setWhoCanMessage(e.target.value as WhoCanMessage)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  {WHO_CAN_MESSAGE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-xs text-slate-500">
                  {WHO_CAN_MESSAGE_OPTIONS.find((option) => option.value === whoCanMessage)?.description}
                </p>
              </div>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          ) : (
            <>
              {showGraduateAction && (
                <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/30 p-4">
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    Finished school or moved on? Update your account to Alumni so classmates can find you.
                  </p>
                  <Button className="mt-3" variant="outline" size="sm" onClick={handleGraduate} disabled={graduating}>
                    {graduating ? "Updating..." : "Mark as graduated (Alumni)"}
                  </Button>
                </div>
              )}
              {displayUser.bio && <p className="text-slate-700 dark:text-slate-300">{displayUser.bio}</p>}
              {showMemberProfileFields &&
                (displayUser.current_company || displayUser.current_position) && (
                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Current</h3>
                  <p className="mt-1">
                    {displayUser.current_position}
                    {displayUser.current_company ? ` at ${displayUser.current_company}` : ""}
                  </p>
                </div>
              )}
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Messaging</h3>
                <p className="mt-1 text-slate-700 dark:text-slate-300">
                  {whoCanMessageLabel(displayUser.contact_preferences?.who_can_message)}
                </p>
              </div>
              {displayUser.skills && displayUser.skills.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {displayUser.skills.map((skill) => (
                      <span key={skill} className="px-3 py-1 rounded-full bg-brand-primary/10 text-brand-primary text-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </Card>
      </DashboardPageShell>
    </DashboardLayout>
  );
}
