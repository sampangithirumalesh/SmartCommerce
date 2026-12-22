
import { useState, useEffect } from "react";

import api from "../services/api";

import { useNavigate } from "react-router-dom";

import "../css/Checkout.css";

function Checkout() {

    const [cart, setCart] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState(null);

    const [shippingAddress,setShippingAddress] = useState("");

    const[placingOrder,setplacingOrder] = useState(false);

    const navigate = useNavigate();

    async function handleSubmit(e){

        e.preventDefault();

        if(!shippingAddress.trim()){
            alert("please enter shipping address");
            return;
        }

        setplacingOrder(true);

        try{

            const response = await api.post(
                `orders/checkout/`,
                {
                    shipping_address:shippingAddress.trim()
                }
            );
            
            const order = response.data.data;

            setCart(null);

            navigate("/order-success",{
                state : {
                    order:order
                },replace : true
            });
            
        } catch (error){
            
            alert(
                error.response?.data?.message ||
                error.response?.data?.detail ||
                "unable to place order"
            );

            console.log(error);

        } finally {
            setplacingOrder(false);
        }
    }

    // add the payment checkout

    async function HandlePayment(orderId){

        const response = await api.post(
            `payments/create/${orderId}/`
        );

        const payment = response.data.data;

        const options = {

            key : response.data.key_id,

            amount : Math.round(Number(payment.amount)*100),

            currency : "INR",

            name : "SmartCommerce",

            description : "Order Payment",

            order_id : payment.razorpay_order_id,

            handler : async function(response){

                try{
                    const result = await api.post(
                        `payments/verify/${orderId}/`,
                        response
                    );

                    alert(result.data.message);

                    const orderResponse = await api.get(
                        `orders/${orderId}/`
                    );

                    navigate("/order-success",{

                        state : {
                            order:orderResponse.data.data
                        },
                        replace : true
                    });

                } catch(error){

                    alert(
                        error.response?.data?.message ||
                        "payment verification pending"
                    );

                    navigate("/orders");
                }
            },
            
            theme : {
                color : "#2563eb"
            }
        };

        const razorpay = new window.Razorpay(options);

        razorpay.open();
    }

    useEffect(() => {

        async function fetchCart() {

            try {

                const response = await api.get("cart/");

                setCart(response.data.data);

            } catch (error) {

                setError(
                    error.response?.data?.detail ||
                    "Unable to load checkout"
                );

            } finally {

                setLoading(false);

            }
        }

        fetchCart();

    }, []);

    if (loading) {
        return <h2>Loading checkout...</h2>;
    }

    if (error) {
        return <h2>{error}</h2>;
    }

    if (!cart || cart.items.length === 0) {
        return <h2>Your cart is empty</h2>;
    }

    return (

        <div className="checkout-page">

            <h1>Checkout</h1>

            <form
                className="delivery-form"
                onSubmit={handleSubmit}
            >

                <h2>Delivery Address</h2>

                <label htmlFor="shipping_address">
                    Shipping Address
                </label>

                <textarea
                    id="shipping_address"
                    name="shipping_address"
                    value={shippingAddress}
                    onChange={(e) =>
                        setShippingAddress(e.target.value)
                    }
                    placeholder="House number, street, area, city, state and PIN code"
                    autoComplete="street-address"
                    rows={5}
                    required
                />

                <button
                    type="submit"
                    className="checkout-btn"
                    disabled = {placingOrder || !shippingAddress.trim()}
                >
                    {placingOrder ? "placeing order ..." : "place Order"}
                </button>

            </form>

            <div className="order-summary">

                <h2>Order Summary</h2>

                {cart.items.map((item) => (

                    <div
                        className="checkout-item"
                        key={item.id}
                    >

                        <h3>{item.product_name}</h3>

                        <p>Price: Rs.{item.price}</p>

                        <p>Quantity: {item.quantity}</p>

                        <p>Subtotal: Rs.{item.subtotal}</p>

                    </div>

                ))}

                <h3>Total Items: {cart.total_items}</h3>

                <h2>Total Amount: Rs.{cart.total_price}</h2>

            </div>

        </div>
    );
}

export default Checkout;
