
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import {
    validateInvitation,
    acceptInvitation
} from "../services/authService";

function AcceptInvitation({ onMessage }) {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const token = searchParams.get("token");

    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [validating, setValidating] = useState(true);
    const [loading, setLoading] = useState(false);
    const [valid, setValid] = useState(false);

    useEffect(() => {
        let active = true;

        const checkInvitation = async () => {
            if (!token) {
                setValidating(false);
                return;
            }

            try {
                const data = await validateInvitation(token);

                if (!active) return;

                setEmail(data.invitation.email);
                setValid(true);
            } catch (error) {
                if (active) {
                    onMessage(error.message, "error");
                }
            } finally {
                if (active) {
                    setValidating(false);
                }
            }
        };

        checkInvitation();

        return () => {
            active = false;
        };
    }, [token, onMessage]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim()) {
            onMessage("Please enter your name.", "error");
            return;
        }

        if (password.length < 8) {
            onMessage(
                "Password must contain at least 8 characters.",
                "error"
            );
            return;
        }

        if (password !== confirmPassword) {
            onMessage("Passwords do not match.", "error");
            return;
        }

        try {
            setLoading(true);

            const data = await acceptInvitation(
                token,
                name,
                password
            );

            onMessage(
                data.message || "Invitation accepted successfully.",
                "success"
            );

            navigate("/verify-otp", {
                replace: true,
                state: { email: data.email }
            });
        } catch (error) {
            onMessage(error.message, "error");
        } finally {
            setLoading(false);
        }
    };

    if (validating) {
        return (
            <div className="text-center py-8">
                <p className="text-gray-600">
                    Validating your invitation...
                </p>
            </div>
        );
    }

    if (!valid) {
        return (
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900">
                    Invalid Invitation
                </h2>

                <p className="mt-3 text-sm text-gray-500">
                    This invitation link is invalid, expired,
                    or has already been used.
                </p>

                <Link
                    to="/login"
                    className="inline-block mt-6 text-blue-600 font-semibold hover:underline"
                >
                    Go to Login
                </Link>
            </div>
        );
    }

    return (
        <div>
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                    Accept Invitation
                </h2>

                <p className="text-sm text-gray-500 mt-2">
                    Create your ResolveAI Agent account.
                </p>

                <p className="text-sm font-semibold text-gray-800 mt-2">
                    {email}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Full Name
                    </label>

                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Password
                    </label>

                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 8 characters"
                        minLength={8}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Confirm Password
                    </label>

                    <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm your password"
                        minLength={8}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-60"
                >
                    {loading ? "Creating Account..." : "Accept Invitation"}
                </button>
            </form>
        </div>
    );
}

export default AcceptInvitation;
