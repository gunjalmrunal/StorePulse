
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Store,
    Star,
    Users,
    LogOut,
    RefreshCw,
    Search,
    MapPin,
    CalendarDays
} from "lucide-react";
import api from "../services/api";

function StoreOwnerDashboard() {
    const navigate = useNavigate();

    const [dashboard, setDashboard] = useState(null);
    const [ratings, setRatings] = useState([]);
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("date");
    const [order, setOrder] = useState("desc");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const token = localStorage.getItem("storepulse_token");
    const user = JSON.parse(
        localStorage.getItem("storepulse_user") || "{}"
    );

    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                "/store-owner/dashboard",
                config
            );

            setDashboard(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchRatings = async () => {
        try {
            const response = await api.get(
                "/store-owner/ratings",
                {
                    ...config,
                    params: {
                        search,
                        sortBy,
                        order
                    }
                }
            );

            const data = response.data.ratings || response.data;
            setRatings(data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load ratings."
            );
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    useEffect(() => {
        fetchRatings();
    }, [search, sortBy, order]);

    const refreshData = () => {
        fetchDashboard();
        fetchRatings();
    };

    const handleLogout = () => {
        localStorage.removeItem("storepulse_token");
        localStorage.removeItem("storepulse_user");
        navigate("/");
    };

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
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
                        <Users size={24} />
                    </div>

                    <h3>{user.name || "Store Owner"}</h3>
                    <p>Store Owner Account</p>
                </div>

                <div style={styles.sideInfo}>
                    <Store size={17} />
                    My Store Dashboard
                </div>

                <button
                    style={styles.logoutButton}
                    onClick={handleLogout}
                >
                    <LogOut size={17} />
                    Logout
                </button>
            </aside>

            <main style={styles.main}>
                <header style={styles.header}>
                    <div>
                        <h1>Store Owner Dashboard</h1>
                        <p>
                            Monitor your store performance and customer feedback.
                        </p>
                    </div>

                    <button
                        style={styles.refreshButton}
                        onClick={refreshData}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </header>

                {error && (
                    <div style={styles.error}>
                        {error}
                    </div>
                )}

                {loading ? (
                    <p>Loading dashboard...</p>
                ) : dashboard ? (
                    <>
                        <section style={styles.statsGrid}>
                            <div style={styles.statCard}>
                                <div style={styles.statIcon}>
                                    <Store size={24} />
                                </div>
                                <p>Total Stores</p>
                                <h2>
                                    {dashboard.totalStores ?? 0}
                                </h2>
                            </div>

                            <div style={styles.statCard}>
                                <div style={styles.statIcon}>
                                    <Users size={24} />
                                </div>
                                <p>Total Ratings</p>
                                <h2>
                                    {dashboard.totalRatings ?? 0}
                                </h2>
                            </div>

                            <div style={styles.statCard}>
                                <div style={styles.statIcon}>
                                    <Star size={24} />
                                </div>
                                <p>Average Store Rating</p>
                                <h2>
                                    {dashboard.stores?.length
                                        ? (
                                            dashboard.stores.reduce(
                                                (sum, store) =>
                                                    sum + Number(store.averageRating || 0),
                                                0
                                            ) / dashboard.stores.length
                                        ).toFixed(1)
                                        : "0.0"}
                                    <span style={styles.outOf}>
                                        / 5
                                    </span>
                                </h2>
                            </div>
                        </section>

                        <section style={styles.section}>
                            <div style={styles.sectionHeader}>
                                <div>
                                    <h2>My Stores</h2>
                                    <p>Your registered stores and performance</p>
                                </div>
                            </div>

                            {dashboard.stores?.length ? (
                                <div style={styles.storeGrid}>
                                    {dashboard.stores.map((store) => (
                                        <article
                                            key={store.id}
                                            style={styles.storeCard}
                                        >
                                            <div style={styles.storeIcon}>
                                                <Store size={25} />
                                            </div>

                                            <h3>{store.name}</h3>

                                            <p style={styles.storeEmail}>
                                                {store.email}
                                            </p>

                                            <p style={styles.address}>
                                                <MapPin size={15} />
                                                {store.address}
                                            </p>

                                            <div style={styles.storeMetrics}>
                                                <div>
                                                    <Star
                                                        size={17}
                                                        fill="#f5b82e"
                                                        color="#f5b82e"
                                                    />
                                                    <strong>
                                                        {Number(
                                                            store.averageRating || 0
                                                        ).toFixed(1)}
                                                    </strong>
                                                </div>

                                                <span>
                                                    {store.totalRatings || 0} ratings
                                                </span>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            ) : (
                                <div style={styles.empty}>
                                    No stores assigned to your account.
                                </div>
                            )}
                        </section>
                    </>
                ) : null}

                <section style={styles.section}>
                    <div style={styles.sectionHeader}>
                        <div>
                            <h2>Customer Ratings</h2>
                            <p>See what customers think about your stores.</p>
                        </div>
                    </div>

                    <div style={styles.toolbar}>
                        <div style={styles.searchBox}>
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Search customer name or email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <select
                            style={styles.select}
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="date">Sort by Date</option>
                            <option value="rating">Sort by Rating</option>
                        </select>

                        <select
                            style={styles.select}
                            value={order}
                            onChange={(e) => setOrder(e.target.value)}
                        >
                            <option value="desc">Descending</option>
                            <option value="asc">Ascending</option>
                        </select>
                    </div>

                    {ratings.length === 0 ? (
                        <div style={styles.empty}>
                            No customer ratings found.
                        </div>
                    ) : (
                        <div style={styles.tableContainer}>
                            <table style={styles.table}>
                                <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Email</th>
                                    <th>Store</th>
                                    <th>Rating</th>
                                    <th>Date</th>
                                </tr>
                                </thead>

                                <tbody>
                                {ratings.map((rating) => (
                                   <tr key={rating.ratingId}>
                                        <td>
                                            <strong>
                                                {rating.user?.name || "Customer"}
                                            </strong>
                                        </td>

                                        <td>
                                            {rating.user?.email || "N/A"}
                                        </td>

                                        <td>
                                            {rating.store?.name || "N/A"}
                                        </td>

                                        <td>
                                                <span style={styles.ratingBadge}>
                                                    <Star
                                                        size={14}
                                                        fill="#f5b82e"
                                                        color="#f5b82e"
                                                    />
                                                    {rating.score}/5
                                                </span>
                                        </td>

                                        <td>
                                                <span style={styles.dateCell}>
                                                    <CalendarDays size={14} />
                                                 {formatDate(rating.submittedAt)})
                                                </span>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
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
    sideInfo: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "13px",
        borderRadius: "8px",
        background: "#24516e"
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
        marginBottom: "30px"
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
    statsGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: "18px",
        marginBottom: "35px"
    },
    statCard: {
        padding: "23px",
        background: "white",
        borderRadius: "13px",
        boxShadow: "0 4px 18px rgba(15, 40, 70, 0.05)"
    },
    statIcon: {
        width: "45px",
        height: "45px",
        borderRadius: "11px",
        display: "grid",
        placeItems: "center",
        background: "#e4f7f4",
        color: "#119b8a"
    },
    outOf: {
        fontSize: "14px",
        color: "#64748b"
    },
    section: {
        marginBottom: "35px"
    },
    sectionHeader: {
        marginBottom: "18px"
    },
    storeGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))",
        gap: "18px"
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
        fontSize: "14px",
        color: "#64748b"
    },
    address: {
        display: "flex",
        alignItems: "flex-start",
        gap: "7px",
        fontSize: "14px",
        color: "#64748b"
    },
    storeMetrics: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: "20px",
        paddingTop: "15px",
        borderTop: "1px solid #e5eaf1"
    },
    toolbar: {
        display: "flex",
        gap: "12px",
        flexWrap: "wrap",
        marginBottom: "20px"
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
    tableContainer: {
        overflowX: "auto",
        background: "white",
        borderRadius: "12px"
    },
    table: {
        width: "100%",
        borderCollapse: "collapse",
        textAlign: "left",
        minWidth: "650px"
    },
    ratingBadge: {
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        padding: "6px 10px",
        background: "#fff7df",
        borderRadius: "20px",
        fontWeight: "bold"
    },
    dateCell: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px"
    },
    empty: {
        padding: "35px",
        textAlign: "center",
        background: "white",
        borderRadius: "12px",
        color: "#64748b"
    },
    error: {
        padding: "12px",
        background: "#fee2e2",
        color: "#b91c1c",
        borderRadius: "8px",
        marginBottom: "15px"
    }
};

export default StoreOwnerDashboard;
