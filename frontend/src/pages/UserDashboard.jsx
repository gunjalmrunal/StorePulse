
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Store,
    Search,
    Star,
    LogOut,
    RefreshCw,
    Lock,
    User,
    MapPin
} from "lucide-react";
import api from "../services/api";

function UserDashboard() {
    const navigate = useNavigate();

    const [stores, setStores] = useState([]);
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("name");
    const [order, setOrder] = useState("asc");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [ratings, setRatings] = useState({});

    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");

    const token = localStorage.getItem("storepulse_token");
    const user = JSON.parse(localStorage.getItem("storepulse_user") || "{}");

    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    const fetchStores = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/user/stores", {
                ...config,
                params: { search, sortBy, order }
            });

            const data = response.data.stores || response.data;
            setStores(data);

            const initialRatings = {};
            data.forEach((store) => {
                initialRatings[store.id] = store.myRating || 0;
            });
            setRatings(initialRatings);

        } catch (err) {
            setError(err.response?.data?.message || "Unable to load stores.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStores();
    }, [search, sortBy, order]);

    const handleRating = async (storeId) => {
        try {
            setError("");
            setSuccess("");

            const score = ratings[storeId];

            if (!score || score < 1 || score > 5) {
                setError("Please select a rating between 1 and 5.");
                return;
            }

            const response = await api.post(
                `/user/stores/${storeId}/rating`,
                { score },
                config
            );

            setSuccess(response.data.message || "Rating submitted successfully!");
            fetchStores();

        } catch (err) {
            setError(err.response?.data?.message || "Unable to submit rating.");
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();

        try {
            setError("");
            setSuccess("");

            const response = await api.put(
                "/user/change-password",
                { currentPassword, newPassword },
                config
            );

            // setSuccess(response.data.message || "Password changed successfully!");
            // setCurrentPassword("");
            // setNewPassword("");
            // setShowPasswordForm(false);

            alert("Password changed successfully! Please log in again.");

            localStorage.removeItem("storepulse_token");
            localStorage.removeItem("storepulse_user");

            navigate("/");


        } catch (err) {
            setError(err.response?.data?.message || "Unable to change password.");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("storepulse_token");
        localStorage.removeItem("storepulse_user");
        navigate("/");
    };

    return (
        <div style={styles.page}>
            <aside style={styles.sidebar}>
                <div style={styles.brand}>
                    <Store size={27} />
                    <span>StorePulse</span>
                </div>

                <div style={styles.profile}>
                    <div style={styles.avatar}>
                        <User size={23} />
                    </div>
                    <h3>{user.name || "Normal User"}</h3>
                    <p>Customer Account</p>
                </div>

                <button
                    style={styles.sidebarButton}
                    onClick={() => setShowPasswordForm(!showPasswordForm)}
                >
                    <Lock size={17} />
                    Change Password
                </button>

                <button style={styles.logoutButton} onClick={handleLogout}>
                    <LogOut size={17} />
                    Logout
                </button>
            </aside>

            <main style={styles.main}>
                <header style={styles.header}>
                    <div>
                        <h1>Explore Stores</h1>
                        <p>Discover stores and share your experience.</p>
                    </div>

                    <button style={styles.refreshButton} onClick={fetchStores}>
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </header>

                {error && <div style={styles.error}>{error}</div>}
                {success && <div style={styles.success}>{success}</div>}

                {showPasswordForm && (
                    <form onSubmit={handleChangePassword} style={styles.passwordForm}>
                        <h2>Change Password</h2>

                        <input
                            type="password"
                            placeholder="Current password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                        />

                        <input
                            type="password"
                            placeholder="New password (8–16 characters)"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                        />

                        <button type="submit" style={styles.primaryButton}>
                            Update Password
                        </button>
                    </form>
                )}

                <section style={styles.toolbar}>
                    <div style={styles.searchBox}>
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search by store name or address..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        style={styles.select}
                    >
                        <option value="name">Sort by Name</option>
                        <option value="rating">Sort by Rating</option>
                    </select>

                    <select
                        value={order}
                        onChange={(e) => setOrder(e.target.value)}
                        style={styles.select}
                    >
                        <option value="asc">Ascending</option>
                        <option value="desc">Descending</option>
                    </select>
                </section>

                <div style={styles.resultCount}>
                    {stores.length} stores available
                </div>

                {loading ? (
                    <p>Loading stores...</p>
                ) : stores.length === 0 ? (
                    <div style={styles.empty}>
                        <Store size={38} />
                        <h3>No stores found</h3>
                        <p>Try changing your search.</p>
                    </div>
                ) : (
                    <section style={styles.storeGrid}>
                        {stores.map((store) => (
                            <article key={store.id} style={styles.storeCard}>
                                <div style={styles.storeIcon}>
                                    <Store size={25} />
                                </div>

                                <h2>{store.name}</h2>

                                <p style={styles.storeEmail}>{store.email}</p>

                                <p style={styles.address}>
                                    <MapPin size={15} />
                                    {store.address}
                                </p>

                                <div style={styles.ratingSummary}>
                                    <span>
                                        <Star size={17} fill="#f5b82e" color="#f5b82e" />
                                        {Number(store.averageRating || 0).toFixed(1)}
                                    </span>
                                    <small>
                                        {store.totalRatings || 0} ratings
                                    </small>
                                </div>

                                <div style={styles.divider} />

                                <p style={styles.ratingTitle}>Your Rating</p>

                                <div style={styles.stars}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() =>
                                                setRatings((previous) => ({
                                                    ...previous,
                                                    [store.id]: star
                                                }))
                                            }
                                            style={{
                                                ...styles.starButton,
                                                color:
                                                    star <= (ratings[store.id] || 0)
                                                        ? "#f5b82e"
                                                        : "#cbd5e1"
                                            }}
                                        >
                                            <Star
                                                size={27}
                                                fill={
                                                    star <= (ratings[store.id] || 0)
                                                        ? "#f5b82e"
                                                        : "none"
                                                }
                                            />
                                        </button>
                                    ))}
                                </div>

                                <button
                                    style={styles.primaryButton}
                                    onClick={() => handleRating(store.id)}
                                >
                                    Submit / Update Rating
                                </button>
                            </article>
                        ))}
                    </section>
                )}
            </main>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        display: "flex",
        background: "#f3f6fb",
        fontFamily: "Arial, sans-serif",
        color: "#172b4d"
    },
    sidebar: {
        width: "245px",
        flexShrink: 0,
        background: "#102a43",
        color: "white",
        padding: "28px 20px",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box"
    },
    brand: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        fontSize: "23px",
        fontWeight: "bold",
        color: "#54d6c5"
    },
    profile: {
        textAlign: "center",
        margin: "55px 0 35px"
    },
    avatar: {
        width: "58px",
        height: "58px",
        borderRadius: "50%",
        background: "#24516e",
        display: "grid",
        placeItems: "center",
        margin: "auto"
    },
    sidebarButton: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "13px",
        border: "none",
        borderRadius: "8px",
        background: "#24516e",
        color: "white",
        cursor: "pointer",
        textAlign: "left"
    },
    logoutButton: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "13px",
        marginTop: "auto",
        border: "none",
        borderRadius: "8px",
        background: "#b83b4b",
        color: "white",
        cursor: "pointer"
    },
    main: {
        flex: 1,
        minWidth: 0,
        padding: "35px",
        overflowX: "hidden"
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "15px",
        flexWrap: "wrap",
        marginBottom: "28px"
    },
    refreshButton: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "11px 16px",
        border: "1px solid #d8e0eb",
        borderRadius: "8px",
        background: "white",
        cursor: "pointer"
    },
    toolbar: {
        display: "flex",
        gap: "12px",
        flexWrap: "wrap",
        marginBottom: "18px"
    },
    searchBox: {
        flex: 1,
        minWidth: "220px",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "0 13px",
        background: "white",
        border: "1px solid #d8e0eb",
        borderRadius: "8px"
    },
    select: {
        padding: "12px",
        border: "1px solid #d8e0eb",
        borderRadius: "8px",
        background: "white"
    },
    resultCount: {
        marginBottom: "18px",
        color: "#64748b"
    },
    storeGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))",
        gap: "20px"
    },
    storeCard: {
        background: "white",
        borderRadius: "13px",
        padding: "23px",
        boxShadow: "0 4px 18px rgba(15, 40, 70, 0.05)"
    },
    storeIcon: {
        width: "48px",
        height: "48px",
        borderRadius: "12px",
        display: "grid",
        placeItems: "center",
        background: "#e4f7f4",
        color: "#119b8a"
    },
    storeEmail: {
        color: "#64748b",
        fontSize: "14px"
    },
    address: {
        display: "flex",
        alignItems: "flex-start",
        gap: "7px",
        color: "#64748b",
        fontSize: "14px",
        lineHeight: 1.5
    },
    ratingSummary: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: "20px"
    },
    stars: {
        display: "flex",
        gap: "5px",
        margin: "10px 0 18px"
    },
    starButton: {
        border: "none",
        background: "transparent",
        padding: "2px",
        cursor: "pointer"
    },
    ratingTitle: {
        fontSize: "14px",
        fontWeight: "bold"
    },
    divider: {
        height: "1px",
        background: "#e5eaf1",
        margin: "18px 0"
    },
    primaryButton: {
        width: "100%",
        padding: "12px",
        border: "none",
        borderRadius: "8px",
        background: "#087f8c",
        color: "white",
        fontWeight: "bold",
        cursor: "pointer"
    },
    passwordForm: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        maxWidth: "420px",
        background: "white",
        padding: "22px",
        borderRadius: "12px",
        marginBottom: "25px"
    },
    error: {
        padding: "12px",
        background: "#fee2e2",
        color: "#b91c1c",
        borderRadius: "8px",
        marginBottom: "15px"
    },
    success: {
        padding: "12px",
        background: "#dcfce7",
        color: "#166534",
        borderRadius: "8px",
        marginBottom: "15px"
    },
    empty: {
        textAlign: "center",
        padding: "60px",
        background: "white",
        borderRadius: "12px",
        color: "#64748b"
    }
};

export default UserDashboard;
