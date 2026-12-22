import { useEffect, useState } from "react";

import { useParams, Link } from "react-router-dom";

import api from "../services/api";

import "../css/Bill.css";

function Bill() {

    const { id } = useParams();

    const [bill, setBill] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState(null);

    useEffect(() => {

        async function fetchBill() {

            setLoading(true);
            setError(null);

            try {

                const response = await api.get(
                    `orders/${id}/bill/`
                );

                setBill(response.data.data);

            } catch (error) {

                setError(
                    error.response?.data?.detail ||
                    "Unable to load bill"
                );

            } finally {

                setLoading(false);

            }
        }

        fetchBill();

    }, [id]);

    function handlePrint(){
        window.print();
    }

    if (loading) {
        return <h2>Loading Bill...</h2>;
    }

    if (error) {
        return <h2>{error}</h2>;
    }

    if (!bill) {
        return <h2>Bill Not Found</h2>;
    }

    return (

        <div className="bill-page">

            <div className="bill-header">

                <h1>SmartCommerce</h1>

                <h2>Order Bill</h2>

            </div>

            <div className="bill-details">

                <div>

                    <h3>Customer Details</h3>

                    <p>Name: {bill.customer_name}</p>

                    <p>Email: {bill.email}</p>

                    <p>Phone: {bill.phone_number}</p>

                    <p>Address: {bill.shipping_address}</p>

                </div>

                <div>

                    <h3>Order Details</h3>

                    <p>Order ID: #{bill.id}</p>

                    <p>
                        Date: {
                            new Date(bill.created_at)
                            .toLocaleDateString("en-IN")
                        }
                    </p>

                    <p>Status: {bill.status}</p>

                </div>

            </div>

            <div className="bill-table-wrapper">

                <table className="bill-table">

                    <thead>

                        <tr>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Unit Price</th>
                            <th>Subtotal</th>
                        </tr>

                    </thead>

                    <tbody>

                        {bill.items.map(item => (

                            <tr key={item.id}>

                                <td>{item.product_name}</td>

                                <td>{item.quantity}</td>

                                <td>
                                    ₹{Number(item.unit_price).toFixed(2)}
                                </td>

                                <td>
                                    ₹{Number(item.subtotal).toFixed(2)}
                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            <div className="bill-total">

                <h2>
                    Total: ₹{Number(bill.total_amount).toFixed(2)}
                </h2>

                <p>Payment status: Not recorded</p>

            </div>

            <div className="bill-footer">

                <p>Thank you for shopping with SmartCommerce!</p>

                <button
                    type="button"
                    className="print-bill-btn"
                    onClick={handlePrint}
                >
                    print / Save PDF
                </button>

                <Link
                    to="/orders"
                    className="back-orders-btn"
                >
                    Back to Orders
                </Link>

            </div>

        </div>
    );
}

export default Bill;