import { useLocation, Link } from "react-router-dom";

import "../css/OrderSuccess.css";

function OrderSuccess() {

    const location = useLocation();

    const order = location.state?.order;

    if (!order) {
        return (
            <div className="order-success">

                <h2>Order details unavailable</h2>

                <Link to="/orders">
                    View My Orders
                </Link>

            </div>
        );
    }

    return (

        <div className="order-success">

            <h1>✓ Order Placed Successfully!</h1>

            <p>Thank you for shopping with SmartCommerce.</p>

            <div className="success-details">

                <h3>Order ID: #{order.id}</h3>

                <p>Status: {order.status}</p>

                <p>Total Amount: Rs.{order.total_amount}</p>

                <p>
                    Shipping Address: {order.shipping_address}
                </p>

            </div>

            <div className="success-buttons">

                <Link to="/orders">
                    View My Orders
                </Link>

                <Link to="/products">
                    Continue Shopping
                </Link>

            </div>

        </div>
    );
}

export default OrderSuccess;