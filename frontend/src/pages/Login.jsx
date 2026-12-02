
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Store, Mail, Lock, Eye, EyeOff } from "lucide-react";
import api from "../services/api";
import "./Login.css";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await api.post("/auth/login", formData);

            const { token, user } = response.data;

            localStorage.setItem("storepulse_token", token);
            localStorage.setItem("storepulse_user", JSON.stringify(user));

            if (user.role === "ADMIN") {
                navigate("/admin");
            } else if (user.role === "STORE_OWNER") {
                navigate("/store-owner");
            } else {
                navigate("/user");
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to login. Please check your credentials."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-left">
                <div className="brand">
                    <div className="brand-icon">
                        <Store size={25} />
                    </div>
                    <span>StorePulse</span>
                </div>

                <div className="welcome-content">
                    <span className="welcome-tag">
                        SMART STORE MANAGEMENT
                    </span>

                    <h1>
                        Every rating tells
                        <br />
                        <span>a better story.</span>
                    </h1>

                    <p>
                        Manage stores, understand customer experiences,
                        and turn valuable feedback into better business decisions.
                    </p>

                    <div className="feature-list">
                        <div>✓ Intelligent store management</div>
                        <div>✓ Real-time customer feedback</div>
                        <div>✓ Role-based dashboards</div>
                    </div>
                </div>

                <div className="left-footer">
                    © 2026 StorePulse. All rights reserved.
                </div>
            </div>

            <div className="login-right">
                <div className="login-card">
                    <div className="mobile-brand">
                        <Store size={25} />
                        <span>StorePulse</span>
                    </div>

                    <span className="form-tag">WELCOME BACK</span>

                    <h2>Sign in to your account</h2>

                    <p className="form-description">
                        Enter your credentials to continue.
                    </p>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <label>Email address</label>

                        <div className="input-wrapper">
                            <Mail size={19} />
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <label>Password</label>

                        <div className="input-wrapper">
                            <Lock size={19} />
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label="Toggle password visibility"
                            >
                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }
                            </button>
                        </div>

                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign In"}
                        </button>
                    </form>

                    <p className="login-note">
                        Secure access for administrators, store owners
                        and customers.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;
