"use client";
import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  Upload,
  CheckCircle,
  Clock,
  XCircle,
  Camera,
  FileText,
  User,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";

type VerificationStep =
  | "identity"
  | "documents"
  | "selfie"
  | "review"
  | "submitted";
type DocType = "nin" | "bvn" | "passport" | "drivers_license" | "voters_card";

export default function VerificationPage() {
  const router = useRouter();
  const [step, setStep] = useState<VerificationStep>("identity");
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [identity, setIdentity] = useState({
    firstName: "",
    lastName: "",
    dob: "",
    phone: "",
    address: "",
  });
  const [docType, setDocType] = useState<DocType>("nin");
  const [docNumber, setDocNumber] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);

  const steps = [
    { id: "identity", label: "Personal Info", icon: User },
    { id: "documents", label: "Documents", icon: FileText },
    { id: "selfie", label: "Selfie", icon: Camera },
    { id: "review", label: "Review", icon: Shield },
  ];

  const stepIndex = steps.findIndex((s) => s.id === step);

  const handleIdentityNext = () => {
    if (
      !identity.firstName ||
      !identity.lastName ||
      !identity.dob ||
      !identity.phone
    ) {
      toast.error("Please fill all required fields");
      return;
    }
    setStep("documents");
  };

  const handleDocNext = () => {
    if (!docNumber) {
      toast.error("Please enter document number");
      return;
    }
    setStep("selfie");
  };

  const handleSelfieNext = () => {
    setStep("review");
  };

  const handleSubmit = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 2000));
    setLoading(false);
    setStep("submitted");
    toast.success("KYC submitted successfully!");
  };

  if (step === "submitted") {
    return (
      <div className="min-h-screen bg-primary-deep flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock size={40} className="text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-surface mb-3">
            Verification Submitted
          </h1>
          <p className="text-text-soft mb-6">
            Your KYC documents are under review. This usually takes 24–48 hours.
          </p>
          <div className="bg-primary border border-[rgba(255,186,0,0.1)] rounded-[1.5rem] p-4 mb-8 text-left space-y-3">
            {[
              { label: "Personal Info", status: "done" },
              { label: "Document", status: "done" },
              { label: "Selfie", status: "done" },
              { label: "Admin Review", status: "pending" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-text">{item.label}</span>
                {item.status === "done" ? (
                  <CheckCircle size={16} className="text-green-400" />
                ) : (
                  <Clock size={16} className="text-accent" />
                )}
              </div>
            ))}
          </div>
          <button
            onClick={() => router.push("/dashboard/guest")}
            className="px-6 py-2.5 bg-accent hover:bg-accent-dark text-primary-dark rounded-[1.5rem] font-semibold transition-colors shadow-card"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-deep text-surface">
      <div className="max-w-2xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-accent/20 rounded-[1.5rem] flex items-center justify-center mx-auto mb-3">
            <Shield size={28} className="text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-surface">
            Identity Verification
          </h1>
          <p className="text-text-soft text-sm mt-1">
            Complete KYC to unlock all features
          </p>
        </div>

        {/* Progress */}
        <div className="flex items-center mb-8">
          {steps.map((s, i) => {
            const Icon = s.icon;
            const isActive = s.id === step;
            const isDone = i < stepIndex;
            return (
              <React.Fragment key={s.id}>
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                      isDone
                        ? "bg-green-600"
                        : isActive
                          ? "bg-amber-600"
                          : "bg-gray-700"
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle size={18} className="text-white" />
                    ) : (
                      <Icon size={18} className="text-white" />
                    )}
                  </div>
                  <span
                    className={`text-xs ${isActive ? "text-amber-400" : isDone ? "text-green-400" : "text-gray-500"}`}
                  >
                    {s.label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 mb-4 transition-colors ${isDone ? "bg-green-600" : "bg-gray-700"}`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Card */}
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 sm:p-8">
          {/* Step 1: Identity */}
          {step === "identity" && (
            <div>
              <h2 className="text-lg font-semibold text-white mb-5">
                Personal Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    label: "First Name",
                    key: "firstName",
                    placeholder: "John",
                    required: true,
                  },
                  {
                    label: "Last Name",
                    key: "lastName",
                    placeholder: "Doe",
                    required: true,
                  },
                  {
                    label: "Date of Birth",
                    key: "dob",
                    placeholder: "",
                    type: "date",
                    required: true,
                  },
                  {
                    label: "Phone Number",
                    key: "phone",
                    placeholder: "+234 800 000 0000",
                    required: true,
                  },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="text-sm text-gray-400 mb-1.5 block">
                      {field.label}{" "}
                      {field.required && (
                        <span className="text-red-400">*</span>
                      )}
                    </label>
                    <input
                      type={field.type || "text"}
                      placeholder={field.placeholder}
                      value={(identity as any)[field.key]}
                      onChange={(e) =>
                        setIdentity((id) => ({
                          ...id,
                          [field.key]: e.target.value,
                        }))
                      }
                      className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <label className="text-sm text-gray-400 mb-1.5 block">
                    Address
                  </label>
                  <textarea
                    rows={2}
                    placeholder="123 Example Street, Lagos"
                    value={identity.address}
                    onChange={(e) =>
                      setIdentity((id) => ({ ...id, address: e.target.value }))
                    }
                    className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                  />
                </div>
              </div>
              <button
                onClick={handleIdentityNext}
                className="w-full mt-6 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
              >
                Continue <ArrowRight size={16} />
              </button>
            </div>
          )}

          {/* Step 2: Documents */}
          {step === "documents" && (
            <div>
              <h2 className="text-lg font-semibold text-white mb-5">
                Government ID
              </h2>
              <div className="mb-4">
                <label className="text-sm text-gray-400 mb-2 block">
                  Document Type
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { value: "nin", label: "NIN Slip" },
                      { value: "bvn", label: "BVN" },
                      { value: "passport", label: "Passport" },
                      { value: "drivers_license", label: "Driver's License" },
                      { value: "voters_card", label: "Voter's Card" },
                    ] as { value: DocType; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setDocType(opt.value)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium border transition-colors ${
                        docType === opt.value
                          ? "bg-amber-600 border-amber-600 text-white"
                          : "border-gray-600 text-gray-400 hover:border-gray-500"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <label
                  htmlFor="document-number"
                  className="text-sm text-gray-400 mb-1.5 block"
                >
                  Document Number <span className="text-red-400">*</span>
                </label>
                <input
                  id="document-number"
                  title="Document number"
                  placeholder={
                    docType === "nin"
                      ? "12345678901"
                      : docType === "bvn"
                        ? "22345678901"
                        : "Enter number"
                  }
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div
                onClick={() => fileRef.current?.click()}
                className="border-2 border-dashed border-gray-600 hover:border-amber-600 rounded-xl p-8 text-center cursor-pointer transition-colors"
              >
                <Upload size={32} className="text-gray-400 mx-auto mb-3" />
                {docFile ? (
                  <p className="text-green-400 font-medium">{docFile.name}</p>
                ) : (
                  <>
                    <p className="text-gray-300 font-medium">Upload Document</p>
                    <p className="text-gray-500 text-sm mt-1">
                      JPG, PNG or PDF — max 5MB
                    </p>
                  </>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  title="Upload document"
                  aria-label="Upload government document"
                  onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                />
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setStep("identity")}
                  className="flex-1 py-3 border border-gray-600 text-gray-300 rounded-lg text-sm hover:border-gray-500 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleDocNext}
                  className="flex-1 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  Continue <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Selfie */}
          {step === "selfie" && (
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">
                Take a Selfie
              </h2>
              <p className="text-gray-400 text-sm mb-5">
                Hold your ID next to your face in good lighting
              </p>
              <div className="bg-gray-800 rounded-xl p-6 text-center mb-4 space-y-4">
                <div className="w-32 h-32 bg-gray-700 rounded-full flex items-center justify-center mx-auto">
                  {selfieFile ? (
                    <CheckCircle size={48} className="text-green-400" />
                  ) : (
                    <Camera size={48} className="text-gray-400" />
                  )}
                </div>
                <p className="text-gray-300 text-sm">
                  {selfieFile ? selfieFile.name : "No selfie taken yet"}
                </p>
                <button
                  onClick={() => {
                    const input = document.createElement("input");
                    input.type = "file";
                    input.accept = "image/*";
                    input.capture = "user";
                    input.onchange = (e) =>
                      setSelfieFile(
                        (e.target as HTMLInputElement).files?.[0] || null,
                      );
                    input.click();
                  }}
                  className="px-5 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-medium transition-colors inline-flex items-center gap-2"
                >
                  <Camera size={16} />{" "}
                  {selfieFile ? "Retake Selfie" : "Take Selfie"}
                </button>
              </div>
              <div className="bg-amber-900/20 border border-amber-700/30 rounded-lg p-3 text-xs text-amber-300 space-y-1 mb-6">
                <p>• Ensure your face is clearly visible</p>
                <p>• Hold your ID document next to your face</p>
                <p>• Use good lighting — avoid shadows</p>
                <p>• Remove glasses or hats</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep("documents")}
                  className="flex-1 py-3 border border-gray-600 text-gray-300 rounded-lg text-sm hover:border-gray-500 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleSelfieNext}
                  className="flex-1 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  Continue <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Review */}
          {step === "review" && (
            <div>
              <h2 className="text-lg font-semibold text-white mb-5">
                Review & Submit
              </h2>
              <div className="space-y-4 mb-6">
                <div className="bg-gray-800 rounded-xl p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">
                    Personal Info
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-400">Name: </span>
                      <span className="text-white">
                        {identity.firstName} {identity.lastName}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">DOB: </span>
                      <span className="text-white">{identity.dob}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Phone: </span>
                      <span className="text-white">{identity.phone}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-800 rounded-xl p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">
                    Documents
                  </p>
                  <div className="text-sm space-y-1">
                    <div>
                      <span className="text-gray-400">Type: </span>
                      <span className="text-white capitalize">
                        {docType.replace("_", " ")}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">Number: </span>
                      <span className="text-white">{docNumber}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-gray-400">File: </span>
                      {docFile ? (
                        <span className="text-green-400 flex items-center gap-1">
                          <CheckCircle size={13} /> {docFile.name}
                        </span>
                      ) : (
                        <span className="text-yellow-400">Not uploaded</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-gray-400">Selfie: </span>
                      {selfieFile ? (
                        <span className="text-green-400 flex items-center gap-1">
                          <CheckCircle size={13} /> {selfieFile.name}
                        </span>
                      ) : (
                        <span className="text-yellow-400">Not taken</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-500 mb-5">
                By submitting, you confirm all information is accurate and agree
                to our verification terms.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep("selfie")}
                  className="flex-1 py-3 border border-gray-600 text-gray-300 rounded-lg text-sm hover:border-gray-500 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />{" "}
                      Submitting…
                    </>
                  ) : (
                    <>
                      <Shield size={16} /> Submit KYC
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
