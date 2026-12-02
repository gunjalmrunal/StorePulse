
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    Store,
    Search,
    RefreshCw,
    LogOut,
    Eye,
    Plus,
    X,
    UserPlus,
    ShieldCheck,
    SlidersHorizontal,
    Mail,
    MapPin
} from "lucide-react";

import api from "../services/api";
import "./ManageUsers.css";

function ManageUsers() {
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [role, setRole] = useState("");
    const [sortBy, setSortBy] = useState("name");
    const [order, setOrder] = useState("asc");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        address: "",
        password: "",
        confirmPassword: "",
        role: "USER"
    });

    const token = localStorage.getItem("storepulse_token");

    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/admin/users", {
                ...config,
                params: {
                    search,
                    role,
                    sortBy,
                    order
                }
            });

            setUsers(response.data.users || response.data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to fetch users."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [search, role, sortBy, order]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const resetForm = () => {
        setFormData({
            name: "",
            email: "",
            address: "",
            password: "",
            confirmPassword: "",
            role: "USER"
        });
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (
            formData.name.trim().length < 20 ||
            formData.name.trim().length > 60
        ) {
            setError("Name must contain 20 to 60 characters.");
            return;
        }

        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
        ) {
            setError("Please enter a valid email address.");
            return;
        }

        if (
            formData.address.trim().length === 0 ||
            formData.address.trim().length > 400
        ) {
            setError("Address is required and must not exceed 400 characters.");
            return;
        }

        if (
            !/^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/.test(formData.password)
        ) {
            setError(
                "Password must be 8–16 characters with at least one uppercase letter and one special character."
            );
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Password and confirm password do not match.");
            return;
        }

        try {
            setSubmitting(true);

            const payload = {
                name: formData.name.trim(),
                email: formData.email.trim(),
                address: formData.address.trim(),
                password: formData.password,
                role: formData.role
            };

            const response = await api.post(
                "/admin/users",
                payload,
                config
            );

            setSuccess(
                response.data.message || "User created successfully!"
            );

            resetForm();
            setShowForm(false);

            setRole("");
            setSearch("");
            setSortBy("name");
            setOrder("asc");

            await fetchUsers();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create user."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("storepulse_token");
        localStorage.removeItem("storepulse_user");
        navigate("/");
    };

    const getRoleLabel = (userRole) => {
        if (userRole === "ADMIN") return "Admin";
        if (userRole === "STORE_OWNER") return "Store Owner";
        return "Normal User";
    };

    const getInitials = (name) => {
        return name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word[0].toUpperCase())
            .join("");
    };

    return (
        <div className="users-layout">

            {/* SIDEBAR */}
            <aside className="users-sidebar">

                <div className="sidebar-brand">
                    <div className="brand-icon">
                        <ShieldCheck size={25} />
                    </div>

                    <div>
                        <h2>StorePulse</h2>
                        <span>ADMIN PANEL</span>
                    </div>
                </div>

                <div className="sidebar-section-label">
                    MAIN MENU
                </div>

                <nav className="sidebar-navigation">

                    <button
                        className="sidebar-link"
                        onClick={() => navigate("/admin")}
                    >
                        <LayoutDashboard size={19} />
                        Dashboard
                    </button>

                    <button
                        className="sidebar-link active"
                        onClick={() => navigate("/admin/users")}
                    >
                        <Users size={19} />
                        Manage Users
                    </button>

                    <button
                        className="sidebar-link"
                        onClick={() => navigate("/admin/stores")}
                    >
                        <Store size={19} />
                        Manage Stores
                    </button>

                </nav>

                <div className="sidebar-bottom">
                    <div className="admin-profile">
                        <div className="admin-avatar">A</div>

                        <div className="admin-profile-info">
                            <strong>Administrator</strong>
                            <span>Platform Admin</span>
                        </div>
                    </div>

                    <button
                        className="sidebar-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>

            </aside>

            {/* MAIN CONTENT */}
            <main className="users-main">

                <header className="users-topbar">
                    <div>
                        <span className="breadcrumb">
                            Admin Panel / Users
                        </span>
                        <h1>User Management</h1>
                    </div>

                    <div className="topbar-status">
                        <span className="status-dot"></span>
                        System Active
                    </div>
                </header>

                <section className="users-content">

                    {/* PAGE HEADING */}
                    <div className="users-page-heading">

                        <div>
                            <h2>Manage Users</h2>
                            <p>
                                Manage accounts, roles and platform users
                                from one place.
                            </p>
                        </div>

                        <div className="total-users-card">
                            <div className="total-users-icon">
                                <Users size={22} />
                            </div>

                            <div>
                                <strong>{users.length}</strong>
                                <span>Total Users</span>
                            </div>
                        </div>

                    </div>

                    {/* ALERTS */}
                    {error && (
                        <div className="users-alert error-alert">
                            <span>{error}</span>

                            <button onClick={() => setError("")}>
                                <X size={18} />
                            </button>
                        </div>
                    )}

                    {success && (
                        <div className="users-alert success-alert">
                            <span>{success}</span>

                            <button onClick={() => setSuccess("")}>
                                <X size={18} />
                            </button>
                        </div>
                    )}

                    {/* FILTER SECTION */}
                    <section className="users-filter-card">

                        <div className="filter-heading">
                            <SlidersHorizontal size={19} />
                            <span>Search and Filters</span>
                        </div>

                        <div className="users-toolbar">

                            <div className="users-search">
                                <Search size={19} />

                                <input
                                    type="text"
                                    placeholder="Search by name or email..."
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                />
                            </div>

                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="users-select"
                            >
                                <option value="">All Roles</option>
                                <option value="ADMIN">Admin</option>
                                <option value="USER">Normal User</option>
                                <option value="STORE_OWNER">Store Owner</option>
                            </select>

                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="users-select"
                            >
                                <option value="name">Sort by Name</option>
                                <option value="email">Sort by Email</option>
                                <option value="role">Sort by Role</option>
                            </select>

                            <select
                                value={order}
                                onChange={(e) => setOrder(e.target.value)}
                                className="users-select"
                            >
                                <option value="asc">Ascending</option>
                                <option value="desc">Descending</option>
                            </select>

                            <button
                                className="refresh-users-button"
                                onClick={fetchUsers}
                                title="Refresh users"
                            >
                                <RefreshCw size={19} />
                            </button>

                        </div>
                    </section>

                    {/* USERS TABLE */}
                    <section className="users-table-card">

                        <div className="users-table-heading">

                            <div>
                                <h3>Registered Users</h3>
                                <p>
                                    View and manage all registered accounts.
                                </p>
                            </div>

                            <button
                                className="create-user-button"
                                onClick={() => {
                                    setError("");
                                    setSuccess("");
                                    setShowForm(true);
                                }}
                            >
                                <Plus size={19} />
                                Add New User
                            </button>

                        </div>

                        {loading ? (
                            <div className="users-loading">
                                <RefreshCw size={23} className="loading-icon" />
                                Loading users...
                            </div>
                        ) : users.length === 0 ? (
                            <div className="users-empty">
                                <Users size={38} />
                                <h3>No users found</h3>
                                <p>Try changing your search or filters.</p>
                            </div>
                        ) : (

                            <div className="users-table-wrapper">

                                <table className="users-table">

                                    <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>USER</th>
                                        <th>EMAIL ADDRESS</th>
                                        <th>ADDRESS</th>
                                        <th>ROLE</th>
                                        <th>ACTION</th>
                                    </tr>
                                    </thead>

                                    <tbody>

                                    {users.map((user) => (
                                        <tr key={user.id}>

                                            <td className="user-id">
                                                #{user.id}
                                            </td>

                                            <td>
                                                <div className="user-name-cell">

                                                    <div className={`user-avatar role-avatar-${user.role.toLowerCase()}`}>
                                                        {getInitials(user.name)}
                                                    </div>

                                                    <strong>{user.name}</strong>

                                                </div>
                                            </td>

                                            <td>
                                                <div className="user-detail-cell">
                                                    <Mail size={15} />
                                                    {user.email}
                                                </div>
                                            </td>

                                            <td>
                                                <div className="user-detail-cell address-cell">
                                                    <MapPin size={15} />
                                                    <span>{user.address}</span>
                                                </div>
                                            </td>

                                            <td>
                                                    <span className={`user-role-badge role-${user.role.toLowerCase()}`}>
                                                        {getRoleLabel(user.role)}
                                                    </span>
                                            </td>

                                            <td>
                                                <button
                                                    className="view-user-button"
                                                    onClick={() =>
                                                        navigate(`/admin/users/${user.id}`)
                                                    }
                                                >
                                                    <Eye size={16} />
                                                    View
                                                </button>
                                            </td>

                                        </tr>
                                    ))}

                                    </tbody>

                                </table>

                            </div>
                        )}

                        <div className="users-table-footer">
                            Showing {users.length} user records
                        </div>

                    </section>

                </section>
            </main>

            {/* CREATE USER MODAL */}
            {showForm && (

                <div
                    className="users-modal-overlay"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setShowForm(false);
                        }
                    }}
                >

                    <div className="users-modal">

                        <div className="users-modal-header">

                            <div className="modal-title-icon">
                                <UserPlus size={23} />
                            </div>

                            <div className="modal-title-text">
                                <h2>Create New User</h2>
                                <p>
                                    Add a new account to the StorePulse platform.
                                </p>
                            </div>

                            <button
                                className="modal-close-button"
                                onClick={() => setShowForm(false)}
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <form onSubmit={handleCreateUser}>

                            <div className="users-form-grid">

                                <div className="users-form-group full-width">
                                    <label>Full Name</label>

                                    <input
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        placeholder="Enter full name"
                                        minLength={20}
                                        maxLength={60}
                                        required
                                    />

                                    <small>20–60 characters</small>
                                </div>

                                <div className="users-form-group full-width">
                                    <label>Email Address</label>

                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        placeholder="example@email.com"
                                        required
                                    />
                                </div>

                                <div className="users-form-group full-width">
                                    <label>Address</label>

                                    <textarea
                                        name="address"
                                        value={formData.address}
                                        onChange={handleInputChange}
                                        placeholder="Enter complete address"
                                        maxLength={400}
                                        required
                                    />
                                </div>

                                <div className="users-form-group full-width">
                                    <label>Account Role</label>

                                    <select
                                        name="role"
                                        value={formData.role}
                                        onChange={handleInputChange}
                                    >
                                        <option value="USER">Normal User</option>
                                        <option value="ADMIN">Admin</option>
                                        <option value="STORE_OWNER">Store Owner</option>
                                    </select>
                                </div>

                                <div className="users-form-group">
                                    <label>Password</label>

                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        placeholder="Enter password"
                                        minLength={8}
                                        maxLength={16}
                                        required
                                    />
                                </div>

                                <div className="users-form-group">
                                    <label>Confirm Password</label>

                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleInputChange}
                                        placeholder="Confirm password"
                                        required
                                    />
                                </div>

                            </div>

                            <div className="users-password-note">
                                Password must be 8–16 characters and contain
                                an uppercase letter and a special character.
                            </div>

                            <div className="users-modal-actions">

                                <button
                                    type="button"
                                    className="modal-cancel-button"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="modal-submit-button"
                                    disabled={submitting}
                                >
                                    <UserPlus size={17} />
                                    {submitting ? "Creating..." : "Create User"}
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            )}

        </div>
    );
}

export default ManageUsers;
