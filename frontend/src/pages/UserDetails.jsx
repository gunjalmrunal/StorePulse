
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    User,
    Mail,
    MapPin,
    ShieldCheck,
    Store,
    Star,
    CalendarDays
} from "lucide-react";
import api from "../services/api";

function UserDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchUserDetails = async () => {
            try {
                setLoading(true);
                setError("");

                const token = localStorage.getItem("storepulse_token");

                const response = await api.get(`/admin/users/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                setUser(response.data.user || response.data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to fetch user details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchUserDetails();
    }, [id]);

    const handleLogout = () => {
        localStorage.removeItem("storepulse_token");
        localStorage.removeItem("storepulse_user");
        navigate("/");
    };

    if (loading) {
        return <p style={styles.message}>Loading user details...</p>;
    }

    if (error) {
        return (
            <div style={styles.message}>
                <p style={{ color: "#dc2626" }}>{error}</p>
                <button
                    style={styles.backButton}
                    onClick={() => navigate("/admin/users")}
                >
                    Back to Users
                </button>
            </div>
        );
    }

    if (!user) {
        return <p style={styles.message}>User not found.</p>;
    }

    const ownedStores = user.stores || [];
    const submittedRatings = user.ratings || [];

    return (
        <div style={styles.page}>
            <header style={styles.header}>
                <button
                    style={styles.backButton}
                    onClick={() => navigate("/admin/users")}
                >
                    <ArrowLeft size={18} />
                    Back to Users
                </button>

                <button
                    style={styles.logoutButton}
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </header>

            <main style={styles.container}>
                <div style={styles.titleSection}>
                    <div>
                        <h1 style={styles.heading}>User Profile</h1>
                        <p style={styles.subtitle}>
                            Complete account information and activity
                        </p>
                    </div>

                    <span style={styles.idBadge}>
                        User ID: #{user.id}
                    </span>
                </div>

                <section style={styles.profileCard}>
                    <div style={styles.avatar}>
                        <User size={36} />
                    </div>

                    <div style={styles.profileInfo}>
                        <h2>{user.name}</h2>
                        <span style={styles.roleBadge}>
                            <ShieldCheck size={15} />
                            {user.role}
                        </span>
                    </div>
                </section>

                <section style={styles.section}>
                    <h3 style={styles.sectionTitle}>
                        Account Information
                    </h3>

                    <div style={styles.infoGrid}>
                        <InfoItem
                            icon={<User size={19} />}
                            label="Full Name"
                            value={user.name}
                        />

                        <InfoItem
                            icon={<Mail size={19} />}
                            label="Email Address"
                            value={user.email}
                        />

                        <InfoItem
                            icon={<MapPin size={19} />}
                            label="Address"
                            value={user.address}
                        />

                        <InfoItem
                            icon={<ShieldCheck size={19} />}
                            label="Account Role"
                            value={user.role}
                        />

                        <InfoItem
                            icon={<CalendarDays size={19} />}
                            label="Registered On"
                            value={
                                user.createdAt
                                    ? new Date(user.createdAt).toLocaleDateString()
                                    : "Not available"
                            }
                        />
                    </div>
                </section>

                <section style={styles.section}>
                    <div style={styles.sectionHeading}>
                        <Store size={21} color="#059669" />
                        <h3 style={styles.sectionTitle}>
                            Owned Stores ({ownedStores.length})
                        </h3>
                    </div>

                    {ownedStores.length === 0 ? (
                        <p style={styles.empty}>
                            This user does not own any stores.
                        </p>
                    ) : (
                        <div style={styles.storeGrid}>
                            {ownedStores.map((store) => (
                                <div key={store.id} style={styles.storeCard}>
                                    <h4>{store.name}</h4>

                                    <p>{store.address}</p>

                                    <div style={styles.ratingInfo}>
                                        <span>
                                            <Star
                                                size={16}
                                                color="#d97706"
                                            />
                                            {Number(
                                                store.averageRating || 0
                                            ).toFixed(1)} / 5
                                        </span>

                                        <span>
                                            {store.totalRatings || 0} Ratings
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section style={styles.section}>
                    <div style={styles.sectionHeading}>
                        <Star size={21} color="#d97706" />
                        <h3 style={styles.sectionTitle}>
                            Submitted Ratings ({submittedRatings.length})
                        </h3>
                    </div>

                    {submittedRatings.length === 0 ? (
                        <p style={styles.empty}>
                            This user has not submitted any ratings.
                        </p>
                    ) : (
                        <div style={styles.ratingList}>
                            {submittedRatings.map((rating) => (
                                <div
                                    key={rating.id}
                                    style={styles.ratingCard}
                                >
                                    <div>
                                        <strong>
                                            {rating.store?.name ||
                                                "Store information unavailable"}
                                        </strong>

                                        <p style={styles.ratingDate}>
                                            {rating.createdAt
                                                ? new Date(
                                                    rating.createdAt
                                                ).toLocaleDateString()
                                                : "Date unavailable"}
                                        </p>
                                    </div>

                                    <span style={styles.score}>
                                        <Star size={16} />
                                        {rating.score}/5
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

function InfoItem({ icon, label, value }) {
    return (
        <div style={styles.infoItem}>
            <div style={styles.infoIcon}>{icon}</div>

            <div>
                <p style={styles.infoLabel}>{label}</p>
                <strong style={styles.infoValue}>
                    {value || "Not available"}
                </strong>
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        background: "#f4f7fb",
        fontFamily: "Arial, sans-serif",
        color: "#172033"
    },
    header: {
        background: "#14213d",
        padding: "16px 5%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
    },
    backButton: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        background: "transparent",
        border: "none",
        color: "white",
        cursor: "pointer",
        fontSize: "14px"
    },
    logoutButton: {
        background: "#dc2626",
        border: "none",
        borderRadius: "7px",
        color: "white",
        padding: "9px 17px",
        cursor: "pointer"
    },
    container: {
        maxWidth: "1150px",
        margin: "0 auto",
        padding: "35px 25px"
    },
    titleSection: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px",
        marginBottom: "25px"
    },
    heading: {
        margin: 0,
        fontSize: "28px"
    },
    subtitle: {
        color: "#64748b"
    },
    idBadge: {
        background: "#dbeafe",
        color: "#1d4ed8",
        padding: "10px 15px",
        borderRadius: "8px",
        fontWeight: "bold"
    },
    profileCard: {
        background: "white",
        border: "1px solid #e5eaf2",
        borderRadius: "13px",
        padding: "25px",
        display: "flex",
        alignItems: "center",
        gap: "20px",
        marginBottom: "25px"
    },
    avatar: {
        width: "75px",
        height: "75px",
        borderRadius: "50%",
        background: "#dbeafe",
        color: "#2563eb",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
    },
    profileInfo: {
        display: "flex",
        flexDirection: "column",
        gap: "10px"
    },
    roleBadge: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        background: "#ede9fe",
        color: "#6d28d9",
        padding: "6px 10px",
        borderRadius: "20px",
        width: "fit-content",
        fontSize: "12px",
        fontWeight: "bold"
    },
    section: {
        background: "white",
        padding: "24px",
        border: "1px solid #e5eaf2",
        borderRadius: "13px",
        marginBottom: "22px"
    },
    sectionTitle: {
        margin: 0,
        fontSize: "18px"
    },
    infoGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "22px",
        marginTop: "25px"
    },
    infoItem: {
        display: "flex",
        alignItems: "center",
        gap: "13px",
        minWidth: 0
    },
    infoIcon: {
        color: "#2563eb",
        background: "#eff6ff",
        padding: "12px",
        borderRadius: "10px"
    },
    infoLabel: {
        color: "#64748b",
        fontSize: "12px",
        margin: "0 0 6px"
    },
    infoValue: {
        fontSize: "14px",
        overflowWrap: "anywhere"
    },
    sectionHeading: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        marginBottom: "20px"
    },
    storeGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "15px"
    },
    storeCard: {
        padding: "18px",
        background: "#f8fafc",
        border: "1px solid #e5eaf2",
        borderRadius: "10px"
    },
    ratingInfo: {
        display: "flex",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "10px",
        marginTop: "15px",
        fontSize: "13px",
        color: "#475569"
    },
    empty: {
        color: "#94a3b8",
        fontSize: "14px"
    },
    ratingList: {
        display: "flex",
        flexDirection: "column",
        gap: "12px"
    },
    ratingCard: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "15px",
        flexWrap: "wrap",
        padding: "16px",
        background: "#f8fafc",
        borderRadius: "9px"
    },
    ratingDate: {
        fontSize: "12px",
        color: "#94a3b8",
        margin: "6px 0 0"
    },
    score: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        color: "#b45309",
        fontWeight: "bold"
    },
    message: {
        padding: "40px",
        textAlign: "center"
    }
};

export default UserDetails;
