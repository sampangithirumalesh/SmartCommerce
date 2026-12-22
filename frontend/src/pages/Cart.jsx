import { useState, useEffect } from "react";

import api from "../services/api";

import "../css/Cart.css";
import { useNavigate } from "react-router-dom";



function Cart() {

    const [cart, setCart] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState(null);

    const [updating, setUpdating] = useState(false);

    const navigate = useNavigate();

    async function fetchCart() {

        try {

            const response = await api.get("cart/");

            setCart(response.data.data);

            setError(null);

        } catch (error) {

            console.log("Status:", error.response?.status);

            console.log("Backend Error:", error.response?.data);

            console.log("Error:", error.message);

            setError(
                error.response?.data?.message ||
                error.response?.data?.detail ||
                "Unable to load cart"
            );

        } finally {

            setLoading(false);

        }
    }

    useEffect(() => {

        fetchCart();

    }, []);


    async function updateQuantity(itemId, newQuantity) {

        if (newQuantity < 1 || updating) {
            return;
        }

        setUpdating(true);

        try {

            await api.patch(`cart/items/${itemId}/`, {
                quantity: newQuantity
            });

            await fetchCart();

        } catch (error) {

            alert(
                error.response?.data?.message ||
                error.response?.data?.detail ||
                "Unable to update quantity"
            );

        } finally {

            setUpdating(false);

        }
    }

    async function removeItem(itemId){

        if (updating){
            return;
        }

        setUpdating(true);

        try{
            await api.delete(
                `cart/items/${itemId}/remove/`
            );

            await fetchCart();
        } catch (error){

            alert(
                error.response?.data?.message ||
                "Unable to remove product"
            );
        } finally {

            setUpdating(false);
        }
    }

    async function clearCart(){

        if(updating){
            return;
        }

        const confrimed = window.confirm(
            "Are you sure you want to clear your cart ?"
        );
        if(!confrimed){
            return;
        }

        setUpdating(true);

        try{
            await api.delete(`cart/clear/`);

            await fetchCart();
        } catch (error){
            alert(
                error.response?.data?.message ||
                "unable to clear cart"
            );
        } finally {
            setUpdating(false);
        }
    }

    if (loading) {
        return <h2>Loading cart...</h2>;
    }

    if (error) {
        return <h2>{error}</h2>;
    }

    if (!cart || cart.items.length === 0) {
        return <h2>Your cart is empty</h2>;
    }


    return (

        <div className="cart-page">

            <h1>Cart</h1>

            {cart.items.map((item) => (

                
                <div className="cart-item" key={item.id}>

                    {item.product_image && (

                        <img
                        
                            src={
                                new URL(
                                    item.product_image,
                                    "http://127.0.0.1:8000/"
                                ).href
                            }
                            alt={item.product_name}
                        />

                    )}

                    

                        <h2>{item.product_name}</h2>

                        <p>Prices Rs.{item.price}</p>

                        <div>

                            <button
                                className="button2"
                                onClick={() =>
                                    updateQuantity(
                                        item.id,
                                        item.quantity - 1
                                    )
                                }
                                disabled={
                                    item.quantity <= 1 || updating
                                }
                            >
                                -
                            </button>

                            <span>{item.quantity}</span>

                            <button
                                className="button2"
                                onClick={() =>
                                    updateQuantity(
                                        item.id,
                                        item.quantity + 1
                                    )
                                }
                                disabled={updating}
                            >
                                +
                            </button>

                        

                        <p className="color">
                            Sub - Total Rs.{item.subtotal}
                        </p>

                        <button className="remove"
                            onClick={()=>
                                removeItem(item.id)
                        }
                        disabled = {updating}>Remove</button>

                    </div>

                </div>

            ))}

            <div className="cart-summary">

                <h3>Total Items : {cart.total_items}</h3>

                <h3>Total Price RS.{cart.total_price}</h3>

                <div className="button1">
                    <button
                        className="checkout"
                        onClick={()=> navigate("/checkout")}
                        disabled = {updating}
                    > Checkout
                    </button>

                    <button className="clear" 
                        onClick={clearCart}
                        disabled = {updating}
                    >
                        Clear Cart
                    </button>

                </div>
                
            </div>

        </div>
    );
}

export default Cart;