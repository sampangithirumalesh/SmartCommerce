import { useEffect, useState } from "react";

import api from "../services/api";

import "../css/Order.css";

import { Link } from "react-router-dom";



function Order(){

    const[order,setOrder] = useState([]);

    const[loading,setLoading] = useState(true);

    const[error,setError] = useState(null);

    const [cancelling ,setCanelling] = useState(null);

    

    async function fetchOrders() {

        try{
            const response = await api.get("orders/history/");

            setOrder(response.data.data);

        } catch (error) {

            setError(
                error.response?.data?.detail||
                "Unable to load orders"
            );
        }finally{

            setLoading(false);
        }
        
    }

    useEffect(()=>{
        fetchOrders();
    },[]);

    async function cancelOrder(orderId){

        if(cancelling !== null){
            return;
        }
        const confrimed = window.confirm(
            "are tou sure want to cancel this order?"
        );

        if(!confrimed){
            return;
        }
        setCanelling(orderId);

        try{
            const response = await api.post(
                `orders/${orderId}/cancel/`
            );

            alert(response.data.message);

            await fetchOrders();
        } catch (error){

            alert(
                error.response?.data?.message||
                error.response?.data?.detail||
                "unable to cancel Order"
            );
        } finally {
            setCanelling(null);
        }
    }   


    if(loading){
        return <h2>Loading orders...</h2>;
    } 

    if(error){
        return <h2>No order found</h2>;
    }
    if (order.length === 0){
        return <h2>No orders Found</h2>
    }

    return (
        <div>
            <h1>My orders</h1>
            {
                order.map((order) =>(

                    <div key={order.id}>
                        <h2>Order : {order.id}</h2>

                        <p>Status : {order.status}</p>

                        <p>Ordered Date :{new Date(order.created_at).toLocaleDateString("en-IN")}</p>

                        <h3>Purchased Products</h3>
                        
                        {order.items.map((item)=>(
                            <div key={item.id}>
                                <h3>{item.product_name}</h3>

                                <p>Quantity : {item.quantity}</p>

                                <p>Price : {item.unit_price}</p>

                                <p>subtotal : Rs.{item.subtotal}</p>

                            </div>
                            
                        ))}

                        <h3>
                            Total Amount: Rs.{order.total_amount}
                        </h3>

                        <Link to={`/orders/${order.id}/bill`}>
                        View Bill
                        </Link>

                        {(order.status === "pending" ||
                        order.status === "confirmed") && (

                            <button
                                className="cancel-order-btn"
                                onClick={() => cancelOrder(order.id)}
                                disabled={cancelling !== null}
                            >
                                {cancelling === order.id
                                    ? "Cancelling..."
                                    : "Cancel Order"}
                            </button>

                    )}
                    </div>

                
                    

                ))
            }
        </div>
    );

}

export default Order;