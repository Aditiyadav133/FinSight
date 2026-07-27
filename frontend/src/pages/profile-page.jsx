"use client";

import {
  CheckCircle2,
  KeyRound,
  LockKeyhole,
  Mail,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { http } from "../lib/api";
import { initials } from "../lib/format";
import { useAuth } from "../state/auth-context";
import { useToast } from "../state/toast-context";
import { Field, PageHeader, SubmitButton } from "../components/ui";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const { notify } = useToast();
  const [profileBusy, setProfileBusy] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [profile, setProfile] = useState({
    fullName: user.fullName,
    preferredCurrency: user.preferredCurrency,
  });
  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileBusy(true);
    try {
      const updated = await http.put("/profile", profile);
      setUser(updated);
      notify("Profile preferences saved.");
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setProfileBusy(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    if (password.newPassword !== password.confirmPassword) {
      notify("New passwords do not match.", "error");
      return;
    }
    setPasswordBusy(true);
    try {
      await http.put("/profile/password", {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      });
      setPassword({ currentPassword: "", newPassword: "", confirmPassword: "" });
      notify("Password changed successfully.");
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setPasswordBusy(false);
    }
  };

  return (
    <section>
      <PageHeader
        eyebrow="Your workspace"
        title="Profile & settings"
        description="Manage identity, currency display and account security."
      />

      <div className="settings-layout">
        <aside className="profile-summary">
          <span className="profile-avatar">{initials(user.fullName)}</span>
          <h2>{user.fullName}</h2>
          <p>{user.email}</p>
          <span className="role-chip">
            <ShieldCheck size={14} /> {user.role}
          </span>
          <div className="profile-facts">
            <span>
              <Mail size={16} />
              <small>Email</small>
              <strong>Verified identity</strong>
            </span>
            <span>
              <CheckCircle2 size={16} />
              <small>Status</small>
              <strong>{user.status}</strong>
            </span>
          </div>
        </aside>

        <div className="settings-content">
          <article className="content-card settings-card">
            <div className="settings-heading">
              <span>
                <UserRound size={20} />
              </span>
              <div>
                <h2>Personal details</h2>
                <p>Used for your dashboard greeting and currency formatting.</p>
              </div>
            </div>
            <form onSubmit={saveProfile}>
              <Field
                label="Full name"
                value={profile.fullName}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    fullName: event.target.value,
                  }))
                }
                required
              />
              <Field label="Email address" hint="Contact support to update your sign-in email.">
                <input value={user.email} disabled />
              </Field>
              <Field label="Preferred currency">
                <select
                  value={profile.preferredCurrency}
                  onChange={(event) =>
                    setProfile((current) => ({
                      ...current,
                      preferredCurrency: event.target.value,
                    }))
                  }
                >
                  {["INR", "USD", "EUR", "GBP"].map((currency) => (
                    <option value={currency} key={currency}>
                      {currency}
                    </option>
                  ))}
                </select>
              </Field>
              <SubmitButton busy={profileBusy}>
                <Save size={16} /> Save profile
              </SubmitButton>
            </form>
          </article>

          <article className="content-card settings-card">
            <div className="settings-heading">
              <span>
                <KeyRound size={20} />
              </span>
              <div>
                <h2>Change password</h2>
                <p>Use at least 8 characters with uppercase, lowercase and a number.</p>
              </div>
            </div>
            <form onSubmit={changePassword}>
              <Field
                label="Current password"
                type="password"
                value={password.currentPassword}
                onChange={(event) =>
                  setPassword((current) => ({
                    ...current,
                    currentPassword: event.target.value,
                  }))
                }
                required
              />
              <div className="form-grid two">
                <Field
                  label="New password"
                  type="password"
                  value={password.newPassword}
                  onChange={(event) =>
                    setPassword((current) => ({
                      ...current,
                      newPassword: event.target.value,
                    }))
                  }
                  required
                />
                <Field
                  label="Confirm password"
                  type="password"
                  value={password.confirmPassword}
                  onChange={(event) =>
                    setPassword((current) => ({
                      ...current,
                      confirmPassword: event.target.value,
                    }))
                  }
                  required
                />
              </div>
              <SubmitButton busy={passwordBusy}>
                <LockKeyhole size={16} /> Update password
              </SubmitButton>
            </form>
          </article>

          <aside className="security-note">
            <LockKeyhole size={18} />
            <p>
              Your session is limited to this browser tab and expires
              automatically. Always sign out before leaving a shared device.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
