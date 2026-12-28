const variants = {
  primary: "bg-teal-700 text-white hover:bg-teal-800 disabled:bg-teal-700/60",
  ghost: "bg-transparent text-teal-700 hover:bg-teal-50 disabled:text-slate-400",
};

export default function Button({ children, loading = false, disabled = false, variant = "primary", className = "", ...props }) {
  return (
    <button
      className={`flex h-12 w-full items-center justify-center rounded-xl px-4 text-base font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      disabled={loading || disabled}
      {...props}
    >
      {loading ? "Please wait..." : children}
    </button>
  );
}
