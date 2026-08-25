"use client";

import { useEffect, useState } from "react";
import {
  X,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  ShieldCheck,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Phone,
} from "lucide-react";

import { useLogin } from "@/services/user/hooks/useLogin";
import { useRegister } from "@/services/user/hooks/useRegister";

type AuthMode = "login" | "register";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: AuthMode;
  onSuccess?: () => void;
}

export default function AuthModal({
  isOpen,
  onClose,
  initialMode = "login",
  onSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const loginMutation = useLogin();
  const registerMutation = useRegister();

  const isLogin = mode === "login";

  const isPending =
    loginMutation.isPending || registerMutation.isPending;

  useEffect(() => {
    if (!isOpen) {
      setSuccess(false);
      setErrorMessage("");
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
    }
  }, [initialMode, isOpen]);

  if (!isOpen) {
    return null;
  }

  const updateField = (
    field: keyof typeof form,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrorMessage("");
  };

  const handleLogin = () => {
    loginMutation.mutate(
      {
        email: form.email,
        password: form.password,
      },
      {
        onSuccess: () => {
          setSuccess(true);

          setTimeout(() => {
            onSuccess?.();
            onClose();
            setSuccess(false);
          }, 1500);
        },

        onError: (error) => {
          setErrorMessage(
            error.message ||
              "Login failed. Please check your credentials."
          );
        },
      }
    );
  };

  const handleRegister = () => {
    if (form.password.length < 8) {
      setErrorMessage(
        "Password must be at least 8 characters."
      );
      return;
    }

    if (form.password !== form.confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    registerMutation.mutate(
      {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password,
      },
      {
        onSuccess: () => {
          setSuccess(true);

          setTimeout(() => {
            onSuccess?.();
            onClose();
            setSuccess(false);
          }, 1500);
        },

        onError: (error) => {
          setErrorMessage(
            error.message ||
              "Registration failed. Please try again."
          );
        },
      }
    );
  };

  const handleSubmit = (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setErrorMessage("");

    if (isLogin) {
      handleLogin();
    } else {
      handleRegister();
    }
  };

  const switchMode = () => {
    setMode(isLogin ? "register" : "login");
    setErrorMessage("");
    setSuccess(false);

    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isPending) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl">

        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          aria-label="Close authentication modal"
          className="absolute right-5 top-5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X size={19} />
        </button>

        {/* Header */}
        <div className="border-b border-slate-100 px-7 pb-6 pt-8">

          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600 shadow-lg shadow-teal-600/20">
              <ShieldCheck
                size={26}
                className="text-white"
              />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                GovPortal
              </h2>

              <p className="text-xs text-slate-500">
                Secure government services
              </p>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            {isLogin
              ? "Welcome back"
              : "Create your account"}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {isLogin
              ? "Sign in to access your government services."
              : "Create an account to access digital services."}
          </p>
        </div>

        {/* Content */}
        <div className="px-7 py-6">

          {success ? (
            /* Success State */
            <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
              <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
                <CheckCircle2
                  size={48}
                  className="text-emerald-600"
                />
              </div>

              <h2 className="text-xl font-bold text-slate-900">
                {isLogin
                  ? "Login successful!"
                  : "Account created!"}
              </h2>

              <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                {isLogin
                  ? "Welcome back. Redirecting you to your dashboard..."
                  : "Your account has been created successfully."}
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {/* Register fields */}
              {!isLogin && (
                <>
                  <Input
                    icon={<User size={18} />}
                    label="Full name"
                    placeholder="Hana Tesfaye"
                    value={form.fullName}
                    onChange={(value) =>
                      updateField("fullName", value)
                    }
                  />

                  <Input
                    icon={<Phone size={18} />}
                    label="Phone number"
                    type="tel"
                    placeholder="0922334455"
                    value={form.phone}
                    onChange={(value) =>
                      updateField("phone", value)
                    }
                  />
                </>
              )}

              {/* Email */}
              <Input
                icon={<Mail size={18} />}
                label="Email address"
                type="email"
                placeholder="hana@example.com"
                value={form.email}
                onChange={(value) =>
                  updateField("email", value)
                }
              />

              {/* Password */}
              <PasswordInput
                label="Password"
                placeholder="Enter your password"
                value={form.password}
                show={showPassword}
                onToggle={() =>
                  setShowPassword((previous) => !previous)
                }
                onChange={(value) =>
                  updateField("password", value)
                }
              />

              {/* Confirm password */}
              {!isLogin && (
                <PasswordInput
                  label="Confirm password"
                  placeholder="Confirm your password"
                  value={form.confirmPassword}
                  show={showConfirmPassword}
                  onToggle={() =>
                    setShowConfirmPassword(
                      (previous) => !previous
                    )
                  }
                  onChange={(value) =>
                    updateField(
                      "confirmPassword",
                      value
                    )
                  }
                />
              )}

              {/* Error */}
              {errorMessage && (
                <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <AlertCircle
                    size={18}
                    className="mt-0.5 shrink-0"
                  />

                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Login options */}
              {isLogin && (
                <div className="flex items-center justify-between text-sm">
                  <label className="flex cursor-pointer items-center gap-2 text-slate-600">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300 accent-teal-600"
                    />

                    Remember me
                  </label>

                  <button
                    type="button"
                    className="font-medium text-teal-700 hover:text-teal-800"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isPending}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 font-semibold text-white shadow-lg shadow-teal-700/20 transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isPending ? (
                  <>
                    <Loader2
                      size={19}
                      className="animate-spin"
                    />

                    {isLogin
                      ? "Signing you in..."
                      : "Creating account..."}
                  </>
                ) : (
                  <>
                    {isLogin ? (
                      <>
                        <Lock size={18} />
                        Sign in
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={18} />
                        Create account
                      </>
                    )}
                  </>
                )}
              </button>
            </form>
          )}

          {/* Switch mode */}
          {!success && (
            <div className="mt-6 text-center text-sm text-slate-500">
              {isLogin
                ? "Don't have a GovPortal account?"
                : "Already have a GovPortal account?"}

              <button
                type="button"
                onClick={switchMode}
                disabled={isPending}
                className="ml-1 font-semibold text-teal-700 hover:text-teal-800 disabled:opacity-50"
              >
                {isLogin
                  ? "Create account"
                  : "Sign in"}
              </button>
            </div>
          )}
        </div>

        {/* Security footer */}
        <div className="flex items-center justify-center gap-2 border-t border-slate-100 bg-slate-50 px-6 py-4 text-xs text-slate-500">
          <ShieldCheck
            size={15}
            className="text-emerald-600"
          />

          Your information is securely protected
        </div>
      </div>
    </div>
  );
}

/* ---------------- Input ---------------- */

function Input({
  icon,
  label,
  placeholder,
  value,
  onChange,
  type = "text",
}: {
  icon: React.ReactNode;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <div className="relative">
        <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
          {icon}
        </div>

        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required
          className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
        />
      </div>
    </div>
  );
}

/* ---------------- Password ---------------- */

function PasswordInput({
  label,
  placeholder,
  value,
  show,
  onToggle,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  show: boolean;
  onToggle: () => void;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <div className="relative">
        <Lock
          size={18}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required
          minLength={8}
          className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
        />

        <button
          type="button"
          onClick={onToggle}
          aria-label={
            show
              ? "Hide password"
              : "Show password"
          }
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
        >
          {show ? (
            <EyeOff size={18} />
          ) : (
            <Eye size={18} />
          )}
        </button>
      </div>
    </div>
  );
}