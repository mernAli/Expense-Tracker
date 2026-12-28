import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { forgotPasswordRequest } from "../api/auth.js";
import useSubmit from "../hooks/useSubmit.js";
import { normalizeEmail } from "../utils/normalize.js";
import AuthLayout from "../components/AuthLayout.jsx";
import Input from "../components/Input.jsx";
import Button from "../components/Button.jsx";
import Alert from "../components/Alert.jsx";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");

  const { submit, loading, error } = useSubmit(async () => {
    const cleanEmail = normalizeEmail(email);
    await forgotPasswordRequest({ email: cleanEmail });
    navigate("/reset-password", { state: { email: cleanEmail } });
  });

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="Enter your email and we'll send a reset code"
      footer={
        <Link to="/login" className="font-semibold text-teal-700">
          Back to login
        </Link>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Alert>{error}</Alert>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoFocus
          required
        />
        <Button type="submit" loading={loading}>
          Send reset code
        </Button>
      </form>
    </AuthLayout>
  );
}
