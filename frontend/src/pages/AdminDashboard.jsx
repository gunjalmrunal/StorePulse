
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Users,
    Store,
    Star,
    LayoutDashboard,
    LogOut,
    RefreshCw
} from "lucide-react";
import api from "../services/api";

function AdminDashboard() {
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        totalUsers: 0,
        totalStores: 0,
        totalRatings: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboardStats = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("storepulse_token");

            const response = await api.get("/admin/dashboard", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            // DEBUG: Check the actual dashboard API response
            console.log(
                "Dashboard API Response JSON:",
                JSON.stringify(response.data, null, 2)
            );

            setStats({
                totalUsers: response.data.statistics?.totalUsers ?? 0,
                totalStores: response.data.statistics?.totalStores ?? 0,
                totalRatings: response.data.statistics?.totalRatings ?? 0
            });

        } catch (err) {
            console.error("Dashboard API Error:", err.response?.data || err);

            setError(
                err.response?.data?.message ||
                "Unable to load dashboard statistics."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("storepulse_token");
        localStorage.removeItem("storepulse_user");
        navigate("/");
    };

    const dashboardCards = [
        {
            title: "Total Users",
            value: stats.totalUsers,
            icon: Users,
            color: "#2563eb",
            background: "#dbeafe"
        },
        {
            title: "Total Stores",
            value: stats.totalStores,
            icon: Store,
            color: "#059669",
            background: "#d1fae5"
        },
        {
            title: "Total Ratings",
            value: stats.totalRatings,
            icon: Star,
            color: "#d97706",
            background: "#fef3c7"
        }
    ];

    return (
        <div style={styles.page}>
            <aside style={styles.sidebar}>
                <div style={styles.logo}>
                    <Store size={27} />
                    <span>StorePulse</span>
                </div>

                <div style={styles.menuTitle}>MAIN MENU</div>

                <div style={styles.activeMenu}>
                    <LayoutDashboard size={19} />
                    <span>Dashboard</span>
                </div>

                <div style={styles.sidebarBottom}>
                    <button
                        onClick={handleLogout}
                        style={styles.logoutButton}
                    >
                        <LogOut size={19} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <main style={styles.main}>
                <header style={styles.header}>
                    <div>
                        <h1 style={styles.heading}>Admin Dashboard</h1>
                        <p style={styles.subtitle}>
                            Overview of your StorePulse platform
                        </p>
                    </div>

                    <button
                        onClick={fetchDashboardStats}
                        style={styles.refreshButton}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </header>

                <section style={styles.welcome}>
                    <div>
                        <h2>Welcome back, Administrator!</h2>
                        <p>
                            Monitor users, stores and customer ratings
                            from one place.
                        </p>
                    </div>
                    <LayoutDashboard size={48} color="#ffffff" />
                </section>

                <div style={styles.sectionHeader}>
                    <h2>Platform Overview</h2>
                    <span>Live statistics</span>
                </div>

                {loading ? (
                    <p style={styles.message}>
                        Loading dashboard statistics...
                    </p>
                ) : error ? (
                    <div style={styles.error}>
                        {error}
                        <button onClick={fetchDashboardStats}>
                            Try Again
                        </button>
                    </div>
                ) : (
                    <section style={styles.cardGrid}>
                        {dashboardCards.map((card) => {
                            const Icon = card.icon;

                            return (
                                <div key={card.title} style={styles.card}>
                                    <div
                                        style={{
                                            ...styles.iconBox,
                                            background: card.background,
                                            color: card.color
                                        }}
                                    >
                                        <Icon size={25} />
                                    </div>

                                    <p style={styles.cardTitle}>
                                        {card.title}
                                    </p>

                                    <h2 style={styles.cardValue}>
                                        {card.value}
                                    </h2>

                                    <span style={styles.cardFooter}>
                                        Current platform count
                                    </span>
                                </div>
                            );
                        })}
                    </section>
                )}

                <section style={styles.infoPanel}>
                    <h3>Platform Management</h3>

                    <p>
                        Manage registered users and stores from your administration panel.
                    </p>

                    <div style={{
                        display: "flex",
                        gap: "12px",
                        flexWrap: "wrap",
                        marginTop: "15px"
                    }}>
                        <button
                            onClick={() => navigate("/admin/users")}
                            style={{
                                background: "#2563eb",
                                color: "white",
                                border: "none",
                                padding: "12px 20px",
                                borderRadius: "8px",
                                cursor: "pointer",
                                fontWeight: "bold"
                            }}
                        >
                            Manage Users
                        </button>

                        <button
                            onClick={() => navigate("/admin/stores")}
                            style={{
                                background: "#059669",
                                color: "white",
                                border: "none",
                                padding: "12px 20px",
                                borderRadius: "8px",
                                cursor: "pointer",
                                fontWeight: "bold"
                            }}
                        >
                            Manage Stores
                        </button>
                    </div>
                </section>

                <footer style={styles.footer}>
                    © 2026 StorePulse. Store Rating Management System.
                </footer>
            </main>
        </div>
    );
}

const styles = {
    page: {
        display: "flex",
        minHeight: "100vh",
        background: "#f4f7fb",
        fontFamily: "Arial, sans-serif",
        color: "#172033"
    },
    sidebar: {
        width: "230px",
        background: "#14213d",
        color: "white",
        padding: "28px 18px",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0
    },
    logo: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        fontSize: "23px",
        fontWeight: "bold",
        marginBottom: "55px",
        color: "#5eead4"
    },
    menuTitle: {
        fontSize: "11px",
        color: "#94a3b8",
        letterSpacing: "1.5px",
        marginBottom: "15px"
    },
    activeMenu: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "14px",
        borderRadius: "9px",
        background: "#263b60",
        color: "#5eead4",
        fontWeight: "bold"
    },
    sidebarBottom: {
        marginTop: "auto"
    },
    logoutButton: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        width: "100%",
        padding: "13px",
        border: "none",
        borderRadius: "8px",
        background: "transparent",
        color: "white",
        cursor: "pointer",
        fontSize: "15px"
    },
    main: {
        flex: 1,
        minWidth: 0,
        padding: "35px",
        boxSizing: "border-box"
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "15px",
        flexWrap: "wrap",
        marginBottom: "30px"
    },
    heading: {
        margin: 0,
        fontSize: "28px",
        color: "#172033"
    },
    subtitle: {
        color: "#64748b",
        marginTop: "8px"
    },
    refreshButton: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "11px 17px",
        border: "1px solid #dbe3ef",
        borderRadius: "8px",
        background: "white",
        cursor: "pointer",
        fontWeight: "bold"
    },
    welcome: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "15px",
        padding: "30px",
        borderRadius: "15px",
        background: "linear-gradient(120deg, #1d4ed8, #0f766e)",
        color: "white",
        marginBottom: "35px"
    },
    sectionHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "10px",
        flexWrap: "wrap",
        marginBottom: "18px"
    },
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: "20px"
    },
    card: {
        background: "white",
        padding: "24px",
        borderRadius: "13px",
        border: "1px solid #e5eaf2",
        boxShadow: "0 3px 12px rgba(0,0,0,0.03)"
    },
    iconBox: {
        width: "50px",
        height: "50px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "12px"
    },
    cardTitle: {
        color: "#64748b",
        fontSize: "14px",
        marginTop: "20px"
    },
    cardValue: {
        fontSize: "32px",
        margin: "8px 0",
        color: "#172033"
    },
    cardFooter: {
        fontSize: "12px",
        color: "#94a3b8"
    },
    infoPanel: {
        background: "white",
        border: "1px solid #e5eaf2",
        borderRadius: "12px",
        padding: "24px",
        marginTop: "30px",
        color: "#64748b"
    },
    message: {
        padding: "20px",
        color: "#64748b"
    },
    error: {
        padding: "18px",
        background: "#fee2e2",
        color: "#991b1b",
        borderRadius: "9px"
    },
    footer: {
        marginTop: "50px",
        textAlign: "center",
        color: "#94a3b8",
        fontSize: "12px"
    }
};

export default AdminDashboard;
