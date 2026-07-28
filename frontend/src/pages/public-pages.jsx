"use client";

import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  Gauge,
  LockKeyhole,
  PieChart,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  WalletCards,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../state/auth-context";
import { useToast } from "../state/toast-context";
import { Field, SubmitButton } from "../components/ui";

export function LandingPage({ onAuth }) {
  const features = [
    {
      icon: Gauge,
      title: "Know where you stand",
      text: "One clear view of balances, cash flow, budgets and savings progress.",
    },
    {
      icon: PieChart,
      title: "See spending patterns",
      text: "Turn raw transactions into useful category and monthly comparisons.",
    },
    {
      icon: Target,
      title: "Plan without guesswork",
      text: "Set budgets and goals, then measure progress against real activity.",
    },
  ];

  return (
    <div className="landing">
      <nav className="landing-nav">
        <a className="landing-brand" href="#home">
          <span>
            <BarChart3 size={21} />
          </span>
          FinSight
        </a>
        <div className="landing-links">
          <a href="#features">Features</a>
          <a href="#security">Security</a>
          <a href="#insights">Insights</a>
        </div>
        <div className="landing-actions">
          <button className="text-button" onClick={() => onAuth("login")}>
            Sign in
          </button>
          <button className="button dark" onClick={() => onAuth("register")}>
            Start tracking <ArrowRight size={16} />
          </button>
        </div>
      </nav>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="hero-kicker">
              <Sparkles size={15} /> A calmer way to manage money
            </span>
            <h1>
              Your money,
              <br />
              <em>finally in focus.</em>
            </h1>
            <p>
              FinSight turns everyday transactions into a clear financial
              picture—so you can spend deliberately, save consistently, and
              make decisions with context.
            </p>
            <div className="hero-actions">
              <button
                className="button hero-primary"
                onClick={() => onAuth("register")}
              >
                Create your workspace <ArrowRight size={17} />
              </button>
              <button
                className="button hero-secondary"
                onClick={() =>
                  document
                    .querySelector("#features")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Explore the platform
              </button>
            </div>
            <div className="hero-proof">
              <span>
                <Check size={14} /> Private by design
              </span>
              <span>
                <Check size={14} /> Live budget visibility
              </span>
              <span>
                <Check size={14} /> Secure financial workspace
              </span>
            </div>
          </div>

          <div className="hero-visual" aria-label="FinSight dashboard preview">
            <div className="preview-glow" />
            <div className="dashboard-preview">
              <header>
                <div className="preview-brand">
                  <span>
                    <BarChart3 size={15} />
                  </span>
                  FinSight
                </div>
                <span className="preview-avatar">AM</span>
              </header>
              <div className="preview-body">
                <div className="preview-title">
                  <div>
                    <small>JULY OVERVIEW</small>
                    <h3>Good morning, Arjun</h3>
                  </div>
                  <button>+ Add transaction</button>
                </div>
                <div className="preview-metrics">
                  <article className="balance">
                    <span>Total balance</span>
                    <strong>₹2,41,782</strong>
                    <small>
                      <TrendingUp size={12} /> 8.4% this month
                    </small>
                  </article>
                  <article>
                    <span>Income</span>
                    <strong>₹90,500</strong>
                    <i className="metric-line green" />
                  </article>
                  <article>
                    <span>Expenses</span>
                    <strong>₹24,678</strong>
                    <i className="metric-line orange" />
                  </article>
                </div>
                <div className="preview-panels">
                  <article className="mini-chart">
                    <div>
                      <strong>Cash flow</strong>
                      <small>Last 6 months</small>
                    </div>
                    <div className="preview-bars">
                      {[34, 48, 41, 65, 54, 82].map((height, index) => (
                        <span key={index}>
                          <i style={{ height: `${height}%` }} />
                          <b style={{ height: `${height * 0.58}%` }} />
                        </span>
                      ))}
                    </div>
                  </article>
                  <article className="mini-budget">
                    <strong>Budget pulse</strong>
                    <div className="mini-ring">
                      <span>68%</span>
                    </div>
                    <small>₹16,210 left to spend</small>
                  </article>
                </div>
              </div>
            </div>
            <div className="floating-insight">
              <span>
                <Sparkles size={15} />
              </span>
              <div>
                <strong>Smart insight</strong>
                <small>Food spending is down 12% this month.</small>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-features" id="features">
          <div className="section-heading">
            <span>FINANCIAL CLARITY, BUILT IN</span>
            <h2>Less spreadsheet. More signal.</h2>
          </div>
          <div className="feature-grid">
            {features.map(({ icon: Icon, title, text }, index) => (
              <article key={title}>
                <span className={`feature-icon feature-${index}`}>
                  <Icon size={22} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
                <button onClick={() => onAuth("register")}>
                  Get started <ChevronRight size={15} />
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-trust" id="security">
          <div>
            <span className="trust-icon">
              <ShieldCheck size={24} />
            </span>
            <div>
              <strong>Designed with ownership boundaries</strong>
              <p>
                Your accounts, transactions, budgets and goals stay isolated
                inside your authenticated workspace.
              </p>
            </div>
          </div>
          <div className="trust-divider" />
          <div>
            <span className="trust-icon">
              <LockKeyhole size={24} />
            </span>
            <div>
              <strong>Protection built into every session</strong>
              <p>
                Modern password protection, time-limited sessions and strict
                account-level access controls.
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer className="landing-footer">
        <span>FinSight</span>
        <p>Clarity for every financial decision.</p>
        <small>© {new Date().getFullYear()} FinSight. All rights reserved.</small>
      </footer>
    </div>
  );
}

export function AuthPage({ mode, onMode, onBack }) {
  const { login, register } = useAuth();
  const { notify } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [values, setValues] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});

  const isLogin = mode === "login";

  const update = (event) => {
    setValues((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setErrors((current) => ({ ...current, [event.target.name]: "" }));
  };

  const validate = () => {
    const next = {};
    const fullName = values.fullName.trim();
    const email = values.email.trim();

    if (!isLogin && fullName.length < 2) {
      next.fullName = "Enter at least 2 characters.";
    } else if (!isLogin && fullName.length > 120) {
      next.fullName = "Name must be 120 characters or fewer.";
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      next.email = "Enter a valid email address.";
    } else if (email.length > 190) {
      next.email = "Email must be 190 characters or fewer.";
    }
    if (isLogin && !values.password) {
      next.password = "Enter your password.";
    } else if (!isLogin && values.password.length < 8) {
      next.password = "Use at least 8 characters.";
    } else if (!isLogin && values.password.length > 72) {
      next.password = "Password must be 72 characters or fewer.";
    } else if (
      !isLogin &&
      (!/[a-z]/.test(values.password) ||
        !/[A-Z]/.test(values.password) ||
        !/\d/.test(values.password))
    ) {
      next.password = "Include uppercase, lowercase, and a number.";
    }
    if (!isLogin && values.password !== values.confirmPassword) {
      next.confirmPassword = "Passwords do not match.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      if (isLogin) {
        await login({ email: values.email, password: values.password });
        notify("Welcome back. Your dashboard is ready.");
      } else {
        await register({
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          password: values.password,
        });
        notify("Your FinSight workspace has been created.");
      }
    } catch (error) {
      if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        setErrors((current) => ({ ...current, ...error.fieldErrors }));
      }
      notify(error.message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-aside">
        <button className="auth-brand" onClick={onBack}>
          <span>
            <BarChart3 size={20} />
          </span>
          FinSight
        </button>
        <div className="auth-quote">
          <span>
            <WalletCards size={22} />
          </span>
          <blockquote>
            “A budget is not a restriction. It is a decision made before the
            pressure arrives.”
          </blockquote>
          <p>Build a system your future self can trust.</p>
        </div>
        <div className="auth-orbit">
          <i />
          <span>₹</span>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <span className="auth-eyebrow">
            {isLogin ? "WELCOME BACK" : "CREATE YOUR WORKSPACE"}
          </span>
          <h1>{isLogin ? "Sign in to FinSight" : "Start seeing money clearly"}</h1>
          <p>
            {isLogin
              ? "Continue to your financial workspace."
              : "Create a secure account in less than a minute."}
          </p>

          <form onSubmit={submit} noValidate>
            {!isLogin && (
              <Field
                label="Full name"
                name="fullName"
                value={values.fullName}
                onChange={update}
                placeholder="Arjun Mehta"
                autoComplete="name"
                maxLength={120}
                error={errors.fullName}
              />
            )}
            <Field
              label="Email address"
              name="email"
              type="email"
              value={values.email}
              onChange={update}
              placeholder="you@example.com"
              autoComplete="email"
              maxLength={190}
              error={errors.email}
            />
            <Field
              label="Password"
              hint={
                isLogin
                  ? undefined
                  : "8–72 characters with uppercase, lowercase, and a number."
              }
              error={errors.password}
            >
              <div className="password-field">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={values.password}
                  onChange={update}
                  placeholder={isLogin ? "Enter your password" : "Min. 8 characters"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  maxLength={isLogin ? undefined : 72}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </Field>
            {!isLogin && (
              <Field
                label="Confirm password"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                value={values.confirmPassword}
                onChange={update}
                placeholder="Repeat your password"
                autoComplete="new-password"
                maxLength={72}
                error={errors.confirmPassword}
              />
            )}
            <SubmitButton busy={busy}>
              {isLogin ? "Sign in" : "Create account"} <ArrowRight size={17} />
            </SubmitButton>
          </form>

          <p className="auth-switch">
            {isLogin ? "New to FinSight?" : "Already have an account?"}{" "}
            <button onClick={() => onMode(isLogin ? "register" : "login")}>
              {isLogin ? "Create account" : "Sign in"}
            </button>
          </p>
          <small className="auth-security">
            <LockKeyhole size={13} /> Secure sign-in with protected sessions
          </small>
        </div>
      </section>
    </div>
  );
}
