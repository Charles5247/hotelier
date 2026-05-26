"use client";
import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Camera,
  Save,
  Shield,
  Key,
  LogOut,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function GuestProfilePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "security">("profile");

  const [profile, setProfile] = useState({
    firstName: "John",
    lastName: "Doe",
    email: "john@example.com",
    phone: "+234 801 234 5678",
    address: "12 Main Street, Lagos",
    bio: "Frequent business traveler",
  });

  const [passwords, setPasswords] = useState({
    current: "",
    newPass: "",
    confirm: "",
  });

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1000));
    setSaving(false);
    toast.success("Profile updated successfully");
  };

  const handleChangePassword = async () => {
    if (!passwords.current || !passwords.newPass) {
      toast.error("Fill all password fields");
      return;
    }
    if (passwords.newPass !== passwords.confirm) {
      toast.error("Passwords do not match");
      return;
    }
    if (passwords.newPass.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1000));
    setSaving(false);
    setPasswords({ current: "", newPass: "", confirm: "" });
    toast.success("Password changed successfully");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-2xl font-bold text-white">My Profile</h1>
          <p className="text-text-soft text-sm mt-0.5">
            Manage your account information
          </p>
        </div>

        {/* Avatar Card */}
        <div className="bg-gray-900 border border-gray-500 rounded-xl p-6 flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 bg-accent-dark/50 rounded-full flex items-center justify-center text-3xl font-bold text-secondary-mid/90">
              {profile.firstName.charAt(0)}
              {profile.lastName.charAt(0)}
            </div>
            <button
              aria-label="Upload profile photo"
              className="absolute bottom-0 right-0 w-7 h-7 bg-text-soft/30 hover:bg-amber-700 rounded-full flex items-center justify-center transition-colors"
            >
              <Camera size={14} className="text-white" />
            </button>
          </div>
          <div>
            <h2 className="text-white font-bold text-lg">
              {profile.firstName} {profile.lastName}
            </h2>
            <p className="text-text-soft text-sm">{profile.email}</p>
            <div className="flex gap-2 mt-2">
              <span className="text-xs bg-amber-900/30 text-accent/90 border border-amber-700/50 px-2 py-0.5 rounded-full">
                Guest
              </span>
              <span className="text-xs bg-green-900/30 text-green-400 border border-green-700/50 px-2 py-0.5 rounded-full">
                Verified
              </span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-800 p-1 rounded-lg w-fit">
          {(["profile", "security"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${activeTab === t ? "bg-amber-600 text-background/80" : "text-green-400 hover:text-accent"}`}
            >
              {t}
            </button>
          ))}
        </div>

        {activeTab === "profile" && (
          <div className="bg-gray-900 border border-gray-500 rounded-xl p-6 space-y-4">
            <h3 className="text-surface/80 font-semibold">
              Personal Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  label: "First Name",
                  key: "firstName",
                  icon: <User size={15} />,
                },
                {
                  label: "Last Name",
                  key: "lastName",
                  icon: <User size={15} />,
                },
                {
                  label: "Email Address",
                  key: "email",
                  type: "email",
                  icon: <Mail size={15} />,
                },
                {
                  label: "Phone Number",
                  key: "phone",
                  icon: <Phone size={15} />,
                },
              ].map((field) => (
                <div key={field.key}>
                  <label
                    htmlFor={field.key}
                    className="text-sm text-text-soft mb-1.5 block"
                  >
                    {field.label}
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-accent/70">
                      {field.icon}
                    </div>
                    <input
                      id={field.key}
                      type={field.type || "text"}
                      value={(profile as any)[field.key]}
                      onChange={(e) =>
                        setProfile((p) => ({
                          ...p,
                          [field.key]: e.target.value,
                        }))
                      }
                      className="w-full bg-gray-800 border border-gray-500 rounded-lg pl-9 pr-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
              ))}
              <div className="sm:col-span-2">
                <label
                  htmlFor="address"
                  className="text-sm text-text-soft mb-1.5 block"
                >
                  Address
                </label>
                <div className="relative">
                  <MapPin
                    size={15}
                    className="absolute left-3 top-3 text-accent/70"
                  />
                  <input
                    id="address"
                    value={profile.address}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, address: e.target.value }))
                    }
                    className="w-full bg-gray-800 border border-gray-500 rounded-lg pl-9 pr-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="bio"
                  className="text-sm text-text-soft mb-1.5 block"
                >
                  Bio
                </label>
                <textarea
                  id="bio"
                  rows={2}
                  value={profile.bio}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, bio: e.target.value }))
                  }
                  className="w-full bg-gray-800 border border-gray-500 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                />
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 bg-secondary/50 hover:bg-accent-dark/50 text-surface/80 rounded-lg text-sm font-medium transition-colors disabled:opacity-60"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Save size={15} />
              )}
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        )}

        {activeTab === "security" && (
          <div className="space-y-4">
            <div className="bg-accent-dark/10 border border-accent-dark/50 rounded-xl p-6 space-y-4">
              <h3 className="text-white font-semibold flex items-center gap-2">
                <Key size={16} className="text-accent" /> Change Password
              </h3>
              {[
                { label: "Current Password", key: "current" },
                { label: "New Password", key: "newPass" },
                { label: "Confirm New Password", key: "confirm" },
              ].map((field) => (
                <div key={field.key}>
                  <label
                    htmlFor={field.key}
                    className="text-sm text-gray-400 mb-1.5 block"
                  >
                    {field.label}
                  </label>
                  <input
                    id={field.key}
                    type="password"
                    value={(passwords as any)[field.key]}
                    onChange={(e) =>
                      setPasswords((p) => ({
                        ...p,
                        [field.key]: e.target.value,
                      }))
                    }
                    className="w-full bg-gray-800 border border-gray-500 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              ))}
              <button
                onClick={handleChangePassword}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-60"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Shield size={15} />
                )}
                Update Password
              </button>
            </div>
            <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
              <h3 className="text-white font-semibold mb-3">Account Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => {
                    router.push("/verification");
                  }}
                  className="w-full flex items-center gap-3 p-3 bg-amber-900/20 border border-amber-700/30 rounded-xl text-amber-400 hover:bg-amber-900/30 transition-colors text-sm"
                >
                  <Shield size={16} /> Complete KYC Verification
                </button>
                <button
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      localStorage.removeItem("token");
                      localStorage.removeItem("user");
                      router.push("/auth/login");
                    }
                  }}
                  className="w-full flex items-center gap-3 p-3 bg-red-900/20 border border-red-700/30 rounded-xl text-red-400 hover:bg-red-900/30 transition-colors text-sm"
                >
                  <LogOut size={16} /> Sign Out of All Devices
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
