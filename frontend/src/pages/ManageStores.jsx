
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    Store,
    LogOut,
    Search,
    Plus,
    RefreshCw,
    Star,
    MapPin,
    X,
    ShieldCheck
} from "lucide-react";
import api from "../services/api";
import "./ManageStores.css";

function ManageStores() {
    const navigate = useNavigate();

    const [stores, setStores] = useState([]);
    const [owners, setOwners] = useState([]);
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("name");
    const [order, setOrder] = useState("asc");

    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        address: "",
        ownerId: ""
    });

    const token = localStorage.getItem("storepulse_token");
    const user = JSON.parse(
        localStorage.getItem("storepulse_user") || "{}"
    );

    const authConfig = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    const fetchStores = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/admin/stores", {
                ...authConfig,
                params: {
                    search,
                    sortBy,
                    order
                }
            });

            const data = response.data.stores || response.data;

            setStores(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to fetch stores."
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchOwners = async () => {
        try {
            const response = await api.get("/admin/users", {
                ...authConfig,
                params: {
                    role: "STORE_OWNER",
                    sortBy: "name",
                    order: "asc"
                }
            });

            const data = response.data.users || response.data;
            setOwners(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to fetch store owners."
            );
        }
    };

    useEffect(() => {
        fetchStores();
    }, [search, sortBy, order]);

    useEffect(() => {
        fetchOwners();
    }, []);

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleCreateStore = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await api.post(
                "/admin/stores",
                {
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    address: formData.address.trim(),
                    ownerId: Number(formData.ownerId)
                },
                authConfig
            );

            setSuccess("Store created successfully!");

            setFormData({
                name: "",
                email: "",
                address: "",
                ownerId: ""
            });

            setShowForm(false);
            fetchStores();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create store."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("storepulse_token");
        localStorage.removeItem("storepulse_user");
        navigate("/");
    };

    return (
        <div className="stores-layout">

            {/* Sidebar */}
            <aside className="stores-sidebar">

                <div className="stores-brand">
                    <div className="stores-brand-icon">
                        <ShieldCheck size={25} />
                    </div>

                    <div>
                        <h2>StorePulse</h2>
                        <span>ADMIN PANEL</span>
                    </div>
                </div>

                <div className="stores-menu-label">
                    MAIN MENU
                </div>

                <nav className="stores-navigation">

                    <button
                        className="stores-nav-link"
                        onClick={() => navigate("/admin")}
                    >
                        <LayoutDashboard size={19} />
                        Dashboard
                    </button>

                    <button
                        className="stores-nav-link"
                        onClick={() => navigate("/admin/users")}
                    >
                        <Users size={19} />
                        Manage Users
                    </button>

                    <button className="stores-nav-link active">
                        <Store size={19} />
                        Manage Stores
                    </button>

                </nav>

                <div className="stores-sidebar-bottom">

                    <div className="stores-admin-profile">
                        <div className="stores-avatar">
                            {user.name?.charAt(0)?.toUpperCase() || "A"}
                        </div>

                        <div className="stores-admin-info">
                            <strong>
                                {user.name || "Administrator"}
                            </strong>
                            <span>Platform Admin</span>
                        </div>
                    </div>

                    <button
                        className="stores-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={18} />
                        Logout
                    </button>

                </div>
            </aside>

            {/* Main Content */}
            <main className="stores-main">

                {/* Top Header */}
                <header className="stores-topbar">

                    <div>
                        <p className="stores-breadcrumb">
                            Admin Panel / Stores
                        </p>

                        <h2>Store Management</h2>
                    </div>

                    <div className="stores-system-status">
                        <span></span>
                        System Active
                    </div>

                </header>

                <div className="stores-content">

                    {/* Page Title */}
                    <section className="stores-page-heading">

                        <div>
                            <h1>Manage Stores</h1>
                            <p>
                                Manage registered stores, store owners
                                and customer ratings from one place.
                            </p>
                        </div>

                        <button
                            className="stores-primary-button"
                            onClick={() => {
                                setError("");
                                setSuccess("");
                                setShowForm(true);
                            }}
                        >
                            <Plus size={18} />
                            Add New Store
                        </button>

                    </section>

                    {/* Messages */}
                    {error && (
                        <div className="stores-alert stores-alert-error">
                            <span>{error}</span>

                            <button onClick={() => setError("")}>
                                <X size={17} />
                            </button>
                        </div>
                    )}

                    {success && (
                        <div className="stores-alert stores-alert-success">
                            {success}
                        </div>
                    )}

                    {/* Add Store Form */}
                    {showForm && (
                        <section className="stores-panel stores-form-panel">

                            <div className="stores-panel-heading">
                                <div>
                                    <h2>Add New Store</h2>
                                    <p>
                                        Enter the store details and assign
                                        a store owner.
                                    </p>
                                </div>

                                <button
                                    className="stores-icon-button"
                                    onClick={() => setShowForm(false)}
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form
                                onSubmit={handleCreateStore}
                                className="stores-form"
                            >

                                <div className="stores-form-grid">

                                    <div className="stores-field">
                                        <label>Store Name</label>
                                        <input
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            placeholder="Enter store name"
                                            required
                                            maxLength={100}
                                        />
                                    </div>

                                    <div className="stores-field">
                                        <label>Store Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            placeholder="Enter store email"
                                            required
                                        />
                                    </div>

                                    <div className="stores-field stores-full-width">
                                        <label>Store Address</label>
                                        <textarea
                                            name="address"
                                            value={formData.address}
                                            onChange={handleInputChange}
                                            placeholder="Enter complete store address"
                                            required
                                            maxLength={400}
                                            rows={3}
                                        />
                                    </div>

                                    <div className="stores-field stores-full-width">
                                        <label>Select Store Owner</label>

                                        <select
                                            name="ownerId"
                                            value={formData.ownerId}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="">
                                                Choose a store owner
                                            </option>

                                            {owners.map((owner) => (
                                                <option
                                                    key={owner.id}
                                                    value={owner.id}
                                                >
                                                    {owner.name} ({owner.email})
                                                </option>
                                            ))}
                                        </select>

                                        {owners.length === 0 && (
                                            <p className="stores-owner-warning">
                                                No Store Owner accounts found.
                                                Create a STORE_OWNER user first.
                                            </p>
                                        )}
                                    </div>

                                </div>

                                <div className="stores-form-actions">

                                    <button
                                        type="button"
                                        className="stores-cancel-button"
                                        onClick={() => setShowForm(false)}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="stores-primary-button"
                                        disabled={saving || owners.length === 0}
                                    >
                                        {saving ? "Creating..." : "Create Store"}
                                    </button>

                                </div>

                            </form>
                        </section>
                    )}

                    {/* Search and Filters */}
                    <section className="stores-panel stores-filter-panel">

                        <div className="stores-section-label">
                            <Search size={18} />
                            Search and Filters
                        </div>

                        <div className="stores-filter-controls">

                            <div className="stores-search-box">
                                <Search size={18} />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by store name or address..."
                                />
                            </div>

                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                            >
                                <option value="name">Sort by Name</option>
                                <option value="rating">Sort by Average Rating</option>
                                <option value="email">Sort by Email</option>
                                <option value="address">Sort by Address</option>
                            </select>

                            <select
                                value={order}
                                onChange={(e) => setOrder(e.target.value)}
                            >
                                <option value="asc">Ascending</option>
                                <option value="desc">Descending</option>
                            </select>

                            <button
                                className="stores-refresh-button"
                                onClick={fetchStores}
                                title="Refresh stores"
                            >
                                <RefreshCw size={17} />
                            </button>

                        </div>
                    </section>

                    {/* Store Table */}
                    <section className="stores-panel stores-table-panel">

                        <div className="stores-table-heading">

                            <div>
                                <h2>Registered Stores</h2>
                                <p>
                                    {stores.length} stores found
                                </p>
                            </div>

                            <div className="stores-count-badge">
                                <Store size={18} />
                                {stores.length} Stores
                            </div>

                        </div>

                        {loading ? (
                            <div className="stores-empty-state">
                                Loading stores...
                            </div>
                        ) : stores.length === 0 ? (
                            <div className="stores-empty-state">
                                No stores found.
                            </div>
                        ) : (

                            <div className="stores-table-wrapper">

                                <table className="stores-table">

                                    <thead>
                                    <tr>
                                        <th>STORE</th>
                                        <th>EMAIL</th>
                                        <th>ADDRESS</th>
                                        <th>STORE OWNER</th>
                                        <th>AVERAGE RATING</th>
                                        <th>TOTAL RATINGS</th>
                                    </tr>
                                    </thead>

                                    <tbody>
                                    {stores.map((store) => (

                                        <tr key={store.id}>

                                            <td>
                                                <strong>{store.name}</strong>
                                                <span className="stores-id">
                                                        ID: #{store.id}
                                                    </span>
                                            </td>

                                            <td>{store.email}</td>

                                            <td>
                                                    <span className="stores-address">
                                                        <MapPin size={15} />
                                                        {store.address}
                                                    </span>
                                            </td>

                                            <td>
                                                {store.owner?.name || "Not available"}
                                            </td>

                                            <td>
                                                    <span className="stores-rating">
                                                        <Star size={16} />
                                                        {Number(
                                                            store.averageRating || 0
                                                        ).toFixed(1)}
                                                    </span>
                                            </td>

                                            <td>
                                                {store.totalRatings || 0}
                                            </td>

                                        </tr>

                                    ))}
                                    </tbody>

                                </table>

                            </div>
                        )}

                    </section>

                    <footer className="stores-footer">
                        © 2026 StorePulse. Store Rating Management System.
                    </footer>

                </div>
            </main>
        </div>
    );
}

export default ManageStores;
