import { useAuth } from "../context/AuthContext.jsx";
import Button from "../components/Button.jsx";

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-4 px-5 py-8 text-center">
      <h1 className="text-2xl font-bold text-teal-700">Hi, {user.name}</h1>
      <p className="text-sm text-slate-600">
        You are logged in as {user.email}. Your expense dashboard will appear here soon.
      </p>
      <Button variant="ghost" onClick={logout}>
        Log out
      </Button>
    </main>
  );
}
