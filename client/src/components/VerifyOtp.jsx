
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    verifyEmailOtp,
    resendEmailOtp
} from "../services/authService";

function VerifyOtp({ onLogin, onMessage }) {
    const navigate = useNavigate();
    const location = useLocation();

    const email = location.state?.email || "";

    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [countdown, setCountdown] = useState(60);

    useEffect(() => {
        if (!email) {
            navigate("/signup", { replace: true });
        }
    }, [email, navigate]);

    useEffect(() => {
        if (countdown <= 0) return;

        const timer = setTimeout(() => {
            setCountdown((prev) => prev - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [countdown]);

    const handleOtpChange = (e) => {
        const value = e.target.value.replace(/\D/g, "").slice(0, 6);
        setOtp(value);
    };

    const handleVerify = async (e) => {
        e.preventDefault();

        if (otp.length !== 6) {
            onMessage("Please enter a valid 6-digit OTP.", "error");
            return;
        }

        try {
            setLoading(true);

            const data = await verifyEmailOtp(email, otp);

            onLogin(data.user);

            onMessage(
                data.message || "Email verified successfully!",
                "success"
            );

            navigate("/dashboard", { replace: true });

        } catch (error) {
            onMessage(error.message, "error");
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        try {
            setResending(true);

            const data = await resendEmailOtp(email);

            setCountdown(60);
            setOtp("");

            onMessage(
                data.message || "A new OTP has been sent.",
                "success"
            );

        } catch (error) {
            onMessage(error.message, "error");
        } finally {
            setResending(false);
        }
    };

    if (!email) return null;

    return (
        <div>
            <div className="text-center mb-6">
                <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-xl font-bold mx-auto mb-4 shadow-md">
                    R
                </div>

                <h2 className="text-2xl font-bold text-gray-900">
                    Verify your email
                </h2>

                <p className="text-sm text-gray-500 mt-2">
                    We've sent a 6-digit verification code to
                </p>

                <p className="text-sm font-semibold text-gray-800 mt-1">
                    {email}
                </p>
            </div>

            <form onSubmit={handleVerify} className="space-y-5">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Verification code
                    </label>

                    <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        value={otp}
                        onChange={handleOtpChange}
                        placeholder="Enter 6-digit OTP"
                        maxLength={6}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-center text-xl tracking-[0.5em] font-semibold outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading || otp.length !== 6}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {loading ? "Verifying..." : "Verify email"}
                </button>
            </form>

            <div className="text-center mt-5">
                <p className="text-sm text-gray-600">
                    Didn't receive the code?
                </p>

                {countdown > 0 ? (
                    <p className="text-sm text-gray-500 mt-2">
                        Resend OTP in {countdown}s
                    </p>
                ) : (
                    <button
                        type="button"
                        onClick={handleResend}
                        disabled={resending}
                        className="text-sm text-blue-600 font-semibold hover:underline mt-2 disabled:opacity-60"
                    >
                        {resending ? "Sending..." : "Resend OTP"}
                    </button>
                )}
            </div>

            <div className="text-center mt-5 text-sm">
                <Link
                    to="/signup"
                    className="text-gray-600 hover:text-blue-600"
                >
                    Back to signup
                </Link>
            </div>
        </div>
    );
}

export default VerifyOtp;
