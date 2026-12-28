import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { forgotPasswordRequest, resetPasswordRequest } from "../api/auth.js";
import useSubmit from "../hooks/useSubmit.js";
import useCountdown from "../hooks/useCountdown.js";
import { digitsOnly } from "../utils/normalize.js";
import AuthLayout from "../components/AuthLayout.jsx";
import Input from "../components/Input.jsx";
import Button from "../components/Button.jsx";
import Alert from "../components/Alert.jsx";

const RESEND_SECONDS = 60;

export default function ResetPassword() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const email = state?.email;
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [seconds, setSeconds] = useCountdown(RESEND_SECONDS);

  const { submit, loading, error, setError } = useSubmit(async () => {
    await resetPasswordRequest({ email, otp, newPassword });
    navigate("/login", { replace: true, state: { message: "Password updated. Please log in" } });
  });

  if (!email) return <Navigate to="/forgot-password" replace />;

  const handleResend = async () => {
    setError("");
    setNotice("");
    try {
      await forgotPasswordRequest({ email });
      setNotice("A new code has been sent");
    } catch (err) {
      setError(err.message);
    }
    setSeconds(RESEND_SECONDS);
  };

  return (
    <AuthLayout
      title="Reset password"
      subtitle={`Enter the 6-digit code sent to ${email} and choose a new password`}
      footer={
        <Link to="/login" className="font-semibold text-teal-700">
          Back to login
        </Link>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>
        <Input
          label="Reset code"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="123456"
          value={otp}
          onChange={(e) => setOtp(digitsOnly(e.target.value))}
          maxLength={6}
          pattern="\d{6}"
          title="Enter the 6-digit code"
          autoFocus
          required
        />
        <Input
          label="New password (min 8 characters)"
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          minLength={8}
          maxLength={72}
          required
        />
        <Button type="submit" loading={loading} disabled={otp.length !== 6}>
          Update password
        </Button>
        <Button type="button" variant="ghost" onClick={handleResend} disabled={seconds > 0}>
          {seconds > 0 ? `Resend code in ${seconds}s` : "Resend code"}
        </Button>
      </form>
    </AuthLayout>
  );
}
