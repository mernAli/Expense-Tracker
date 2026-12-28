export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-700 text-2xl text-white">
          ₹
        </div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-slate-600">{subtitle}</p>}
      </div>

      <div className="space-y-4">{children}</div>

      {footer && <p className="mt-6 text-center text-sm text-slate-600">{footer}</p>}
    </main>
  );
}
