import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { resendOtpRequest } from "../api/auth.js";
import useSubmit from "../hooks/useSubmit.js";
import useCountdown from "../hooks/useCountdown.js";
import { digitsOnly } from "../utils/normalize.js";
import AuthLayout from "../components/AuthLayout.jsx";
import Input from "../components/Input.jsx";
import Button from "../components/Button.jsx";
import Alert from "../components/Alert.jsx";

const RESEND_SECONDS = 60;

export default function VerifyOtp() {
  const { verifyOtp } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const email = state?.email;
  const [otp, setOtp] = useState("");
  const [notice, setNotice] = useState("");
  const [seconds, setSeconds] = useCountdown(RESEND_SECONDS);
  const resendOnMount = useRef(state?.resend);

  useEffect(() => {
    if (resendOnMount.current && email) {
      resendOnMount.current = false;
      resendOtpRequest({ email }).catch(() => {});
    }
  }, [email]);

  const { submit, loading, error, setError } = useSubmit(async () => {
    await verifyOtp({ email, otp });
    navigate("/", { replace: true });
  });

  if (!email) return <Navigate to="/register" replace />;

  const handleResend = async () => {
    setError("");
    setNotice("");
    try {
      await resendOtpRequest({ email });
      setNotice("A new code has been sent");
    } catch (err) {
      setError(err.message);
    }
    setSeconds(RESEND_SECONDS);
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle={`Enter the 6-digit code sent to ${email}`}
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
          label="Verification code"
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
        <Button type="submit" loading={loading} disabled={otp.length !== 6}>
          Verify
        </Button>
        <Button type="button" variant="ghost" onClick={handleResend} disabled={seconds > 0}>
          {seconds > 0 ? `Resend code in ${seconds}s` : "Resend code"}
        </Button>
      </form>
    </AuthLayout>
  );
}
