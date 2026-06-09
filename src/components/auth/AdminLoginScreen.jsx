import {
  ArrowRight,
  ChevronLeft,
  Hash,
  Shield,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-react';
import LogoIcon from '../brand/LogoIcon';

const TRUST_POINTS = [
  { icon: ShieldCheck, text: 'Secure OTP authentication' },
  { icon: Users, text: 'Role-based admin access' },
  { icon: Shield, text: 'Protected operations console' },
];

const STEP_LABELS = {
  mobile: { step: 1, label: 'Phone' },
  otp: { step: 2, label: 'Verify' },
};

function StepProgress({ step }) {
  const current = STEP_LABELS[step]?.step ?? 1;

  return (
    <div className="mb-6 flex items-center gap-2" aria-label={`Step ${current} of 2`}>
      {[1, 2].map((n, idx) => {
        const active = current === n;
        const done = current > n;
        return (
          <div key={n} className="flex flex-1 items-center gap-2">
            <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all ${
                  done
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : active
                      ? 'bg-gold text-white shadow-md shadow-gold/25 ring-4 ring-gold/15'
                      : 'border border-slate-200 bg-slate-50 text-slate-400'
                }`}
              >
                {n}
              </div>
              <span
                className={`text-[10px] font-semibold uppercase tracking-wider ${
                  active || done ? 'text-primary' : 'text-slate-400'
                }`}
              >
                {n === 1 ? 'Phone' : 'Verify'}
              </span>
            </div>
            {idx < 1 && (
              <div
                className={`mb-5 h-0.5 flex-1 rounded-full transition-colors ${
                  current > 1 ? 'bg-primary/40' : 'bg-slate-100'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function BrandPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-gradient-to-br from-primary via-[#034432] to-primary-900 p-8 text-white lg:flex lg:w-[42%] lg:max-w-md lg:flex-col lg:justify-between xl:max-w-lg">
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/15 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-white/5 blur-2xl"
        aria-hidden
      />

      <div className="relative z-10">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-sm">
            <LogoIcon className="h-8 w-8 text-white" />
          </span>
          <div>
            <p className="text-lg font-bold leading-tight">Yukthi Properties</p>
            <p className="text-xs font-medium text-white/60">Admin Console</p>
          </div>
        </div>

        <h2 className="text-2xl font-bold leading-snug tracking-tight text-white xl:text-3xl">
          Manage listings, users, and platform operations.
        </h2>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/70">
          Sign in with your registered admin mobile number to access the dashboard.
        </p>
      </div>

      <ul className="relative z-10 mt-10 space-y-3">
        {TRUST_POINTS.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-2.5 text-sm text-white/85">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-gold">
              <Icon className="h-4 w-4" />
            </span>
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white py-3.5 text-slate-900 font-semibold outline-none transition-all placeholder:font-normal placeholder:text-slate-400 focus:border-gold focus:ring-4 focus:ring-gold/15';

export default function AdminLoginScreen({
  step,
  mobile,
  otp,
  setMobile,
  setOtp,
  isLoading,
  error,
  onSendOtp,
  onVerify,
  onBack,
}) {
  return (
    <div className="relative flex min-h-screen w-full items-stretch justify-center overflow-hidden bg-slate-50 font-sans">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(197,168,128,0.12),_transparent_50%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(2,53,38,0.06),_transparent_55%)]" />

      <div className="relative z-10 flex w-full max-w-5xl flex-col overflow-hidden bg-white shadow-2xl shadow-primary/10 lg:m-6 lg:min-h-[calc(100vh-3rem)] lg:flex-row lg:rounded-3xl lg:border lg:border-slate-100">
        <BrandPanel />

        <div className="flex flex-1 flex-col justify-center px-6 py-10 sm:px-10 lg:px-12">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 flex flex-col items-center text-center lg:items-start lg:text-left">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/25 lg:hidden">
                <LogoIcon className="h-8 w-8" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {step === 'mobile' ? 'Welcome back' : 'Verify your code'}
              </h1>
              <p className="mt-1 text-md font-medium text-slate-500">
                {step === 'mobile'
                  ? 'Admin dashboard access'
                  : `OTP sent to +91 ${mobile}`}
              </p>
            </div>

            <StepProgress step={step} />

            {error && (
              <div className="mb-6 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-center text-md font-semibold text-red-600">
                {error}
              </div>
            )}

            {step === 'mobile' ? (
              <form onSubmit={onSendOtp} className="space-y-5">
                <div className="space-y-2">
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
                    Mobile number
                  </label>
                  <div className="relative flex items-center">
                    <div className="absolute left-4 flex items-center gap-2 text-slate-400">
                      <Smartphone size={18} />
                      <span className="border-r border-slate-200 pr-2 text-md font-semibold text-slate-600">
                        +91
                      </span>
                    </div>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                      className={`${inputClass} pl-[5.5rem] pr-4`}
                      placeholder="Enter admin number"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || mobile.length !== 10}
                  className="btn-admin-primary w-full rounded-xl py-3.5 font-bold shadow-lg shadow-primary/25 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
                >
                  {isLoading ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <>
                      Send OTP <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={onVerify} className="space-y-5">
                <div className="space-y-2">
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500">
                    Security code
                  </label>
                  <div className="relative flex items-center">
                    <div className="absolute left-4 flex items-center text-slate-400">
                      <Hash size={18} />
                    </div>
                    <input
                      type="text"
                      required
                      maxLength={4}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      className={`${inputClass} pl-11 pr-4 text-center font-bold tracking-[0.5em] placeholder:tracking-normal`}
                      placeholder="••••"
                      autoComplete="one-time-code"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    type="submit"
                    disabled={isLoading || otp.length !== 4}
                    className="btn-admin-primary w-full rounded-xl py-3.5 font-bold shadow-lg shadow-primary/25 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
                  >
                    {isLoading ? (
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    ) : (
                      <>
                        Verify &amp; access <ArrowRight size={18} />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onBack}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 font-semibold text-slate-600 transition-all hover:bg-slate-50"
                  >
                    <ChevronLeft size={16} /> Back to number
                  </button>
                </div>
              </form>
            )}

            <div className="mt-10 flex items-center justify-center gap-2 text-slate-400 lg:justify-start">
              <Shield size={14} className="text-gold" />
              <p className="text-2xs font-semibold uppercase tracking-wider">
                Secure admin portal
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
