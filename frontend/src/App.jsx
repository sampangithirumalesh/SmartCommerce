import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    useLocation
} from "react-router-dom";

import Navbar from "./component/Navbar";
import Footer from "./component/Footer";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";

import Login from "./pages/Login";
import Register from "./pages/Registration";

import ProtectedRoute from "./component/ProtectedRoute";

import Cart from "./pages/Cart";
import Order from "./pages/Order";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";

import Profile from "./pages/Profile";
import ChangePassword from "./pages/ChangePassword";
import Bill from "./pages/Bill";

import AdminProtectedRoute from "./component/AdminProtectedRoute";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLayout from "./component/AdminLayout";
import AdminProducts from "./pages/AdminProducts";

import "./App.css";
import AdminCategories from "./pages/AdminCategories";
import AdminCustomers from "./pages/AdminCustomers";
import AdminOrders from "./pages/AdminOrders";


function AppRoutes() {

    const location = useLocation();

    const isAdminPage =
        location.pathname.toLowerCase() === "/admin" ||
        location.pathname.toLowerCase().startsWith("/admin/");

    return (

        <>

            {!isAdminPage && <Navbar />}

            <Routes>

                {/* Customer Routes */}

                <Route path="/" element={<Home />} />

                <Route
                    path="/products"
                    element={<Products />}
                />

                <Route
                    path="/products/:id"
                    element={<ProductDetails />}
                />

                <Route
                    path="/cart"
                    element={
                        <ProtectedRoute>
                            <Cart />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/orders"
                    element={
                        <ProtectedRoute>
                            <Order />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/checkout"
                    element={
                        <ProtectedRoute>
                            <Checkout />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/order-success"
                    element={
                        <ProtectedRoute>
                            <OrderSuccess />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/change-password"
                    element={
                        <ProtectedRoute>
                            <ChangePassword />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/orders/:id/bill"
                    element={
                        <ProtectedRoute>
                            <Bill />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />


                {/* Admin Parent Route */}

                <Route
                    path="/admin"
                    element={
                        <AdminProtectedRoute>
                            <AdminLayout />
                        </AdminProtectedRoute>
                    }
                >

                    {/* Admin Child Routes */}

                    <Route
                        index
                        element={
                            <Navigate to="dashboard" replace />
                        }
                    />

                    <Route
                        path="dashboard"
                        element={<AdminDashboard />}
                    />

                    <Route
                        path="products"
                        element={<AdminProducts />}
                    />

                    <Route
                        path="categories"
                        element={<AdminCategories />}
                    />

                    <Route
                        path="customers"
                        element={<AdminCustomers />}
                    />

                    <Route
                        path="orders"
                        element={<AdminOrders />}
                    />

                </Route>

            </Routes>

            {!isAdminPage && <Footer />}

        </>
    );
}


function App() {

    return (

        <BrowserRouter>

            <AppRoutes />

        </BrowserRouter>

    );
}

export default App;