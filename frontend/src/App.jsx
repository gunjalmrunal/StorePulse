
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import ManageUsers from "./pages/ManageUsers";
import UserDetails from "./pages/UserDetails";
import ManageStores from "./pages/ManageStores";
import UserDashboard from "./pages/UserDashboard";
import StoreOwnerDashboard from "./pages/StoreOwnerDashboard";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Public Login Page */}
                <Route path="/" element={<Login />} />

                {/* Admin Routes */}
                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/users"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <ManageUsers />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/users/:id"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <UserDetails />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/stores"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <ManageStores />
                        </ProtectedRoute>
                    }
                />

                {/* Normal User Route */}
                <Route
                    path="/user"
                    element={
                        <ProtectedRoute allowedRoles={["USER"]}>
                            <UserDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Store Owner Route */}
                <Route
                    path="/store-owner"
                    element={
                        <ProtectedRoute allowedRoles={["STORE_OWNER"]}>
                            <StoreOwnerDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Unknown Routes */}
                <Route path="*" element={<Navigate to="/" replace />} />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
