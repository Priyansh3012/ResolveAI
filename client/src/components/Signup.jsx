
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../services/authService";

function Signup({ onMessage }) {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        organizationName: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const {
            name,
            organizationName,
            email,
            password,
            confirmPassword
        } = form;

        if (
            !name.trim() ||
            !organizationName.trim() ||
            !email.trim() ||
            !password ||
            !confirmPassword
        ) {
            onMessage("Please fill in all fields.", "error");
            return;
        }

        if (password !== confirmPassword) {
            onMessage("Passwords do not match.", "error");
            return;
        }

        if (password.length < 6) {
            onMessage("Password must be at least 6 characters.", "error");
            return;
        }

        try {
            setLoading(true);

            const data = await signupUser(
                name.trim(),
                email.trim(),
                password,
                organizationName.trim()
            );

            onMessage(
                data.message || "OTP sent successfully.",
                "success"
            );

            navigate("/verify-otp", {
                state: { email: email.trim().toLowerCase() }
            });

        } catch (error) {
            onMessage(error.message, "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="text-center mb-6">
                <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-xl font-bold mx-auto mb-4 shadow-md">
                    R
                </div>

                <h2 className="text-2xl font-bold text-gray-900">
                    Create your account
                </h2>

                <p className="text-sm text-gray-500 mt-2">
                    Sign up to manage your IT service requests.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Full name
                    </label>

                    <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        required
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Organization name
                    </label>

                    <input
                        type="text"
                        name="organizationName"
                        value={form.organizationName}
                        onChange={handleChange}
                        placeholder="Enter organization name"
                        required
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email address
                    </label>

                    <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        required
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Password
                    </label>

                    <input
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        placeholder="Create a password"
                        minLength={6}
                        required
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Confirm password
                    </label>

                    <input
                        type="password"
                        name="confirmPassword"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        placeholder="Confirm your password"
                        required
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {loading ? "Creating account..." : "Create account"}
                </button>
            </form>

            <div className="text-center mt-5 text-sm text-gray-600">
                Already have an account?{" "}
                <Link
                    to="/login"
                    className="text-blue-600 font-semibold hover:underline"
                >
                    Sign in
                </Link>
            </div>
        </div>
    );
}

export default Signup;
