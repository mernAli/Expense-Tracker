import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import useSubmit from "../hooks/useSubmit.js";
import { normalizeEmail } from "../utils/normalize.js";
import AuthLayout from "../components/AuthLayout.jsx";
import Input from "../components/Input.jsx";
import Button from "../components/Button.jsx";
import Alert from "../components/Alert.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { submit, loading, error } = useSubmit(async () => {
    const cleanEmail = normalizeEmail(email);
    try {
      await login({ email: cleanEmail, password });
      navigate("/", { replace: true });
    } catch (err) {
      if (err.code === "NOT_VERIFIED") {
        navigate("/verify-otp", { state: { email: cleanEmail, resend: true } });
        return;
      }
      throw err;
    }
  });

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to track your expenses"
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="font-semibold text-teal-700">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Alert type="success">{location.state?.message}</Alert>
        <Alert>{error}</Alert>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <div className="text-right">
          <Link to="/forgot-password" className="text-sm font-medium text-teal-700">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" loading={loading}>
          Log in
        </Button>
      </form>
    </AuthLayout>
  );
}
