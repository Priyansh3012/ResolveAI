import API_URL from "./api";

// Parse API responses and handle HTTP errors consistently.
const parseResponse = async (response, fallbackMessage) => {
    let data = {};

    try {
        const text = await response.text();

        if (text) {
            try {
                data = JSON.parse(text);
            } catch {
                data = {};
            }
        }
    } catch {
        data = {};
    }

    if (!response.ok) {
        throw new Error(
            data.message ||
                data.error?.message ||
                fallbackMessage
        );
    }

    return data;
};

// Send an API request and provide a clear network error if it fails.
const request = async (url, options, fallbackMessage) => {
    let response;

    try {
        response = await fetch(url, options);
    } catch {
        throw new Error(
            "Unable to connect to the server. Please check your connection and try again."
        );
    }

    return parseResponse(response, fallbackMessage);
};

// Signup user.
export const signupUser = async (
    name,
    email,
    password,
    organizationName
) => {
    return request(
        `${API_URL}/auth/signup`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                name,
                email,
                password,
                organizationName
            })
        },
        "Signup failed. Please try again."
    );
};

// Verify email OTP.
export const verifyEmailOtp = async (email, otp) => {
    return request(
        `${API_URL}/auth/verify-otp`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                email,
                otp
            })
        },
        "OTP verification failed. Please try again."
    );
};

// Resend email OTP.
export const resendEmailOtp = async (email) => {
    return request(
        `${API_URL}/auth/resend-otp`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                email
            })
        },
        "Unable to resend OTP. Please try again."
    );
};

// Login user.
export const loginUser = async (email, password) => {
    return request(
        `${API_URL}/auth/login`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                email,
                password
            })
        },
        "Login failed. Please check your credentials."
    );
};

// Get currently authenticated user.
export const getMe = async () => {
    return request(
        `${API_URL}/auth/me`,
        {
            credentials: "include"
        },
        "Not authenticated"
    );
};

// Logout user.
export const logoutUser = async () => {
    return request(
        `${API_URL}/auth/logout`,
        {
            method: "POST",
            credentials: "include"
        },
        "Logout failed. Please try again."
    );
};

// Validate Agent invitation
export const validateInvitation = async (token) => {
    return request(
        `${API_URL}/invitations/validate`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({ token })
        },
        "Invalid or expired invitation."
    );
};

// Accept Agent invitation
export const acceptInvitation = async (token, name, password) => {
    return request(
        `${API_URL}/invitations/accept`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                token,
                name,
                password
            })
        },
        "Unable to accept invitation."
    );
};
