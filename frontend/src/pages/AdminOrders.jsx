import { useEffect,useState } from "react";

import api from "../services/api";

import "../css/AdminOrder.css";

function AdminOrders(){

    const[orders,setOrders] = useState([]);

    const[loading,setLoading] = useState(true);

    const[error,setError] = useState(null);

    const[selectedOrder, setSelectedOrder] = useState(null);

    const[search,setSearch] = useState("");

    const[selectedStatus,setSelectedStatus] = useState("");

    const[updatingID,setUpdatingID] = useState(null);

    const nextStatus = {

        pending: "confirmed",
        confirmed: "shipped",
        shipped: "delivered"

    };


    async function fetchOrders(){

        try{

            setError(null);

            const response = await api.get(
                'orders/admin/'
            );

            console.log(response.data.data);

            setOrders(response.data.data);

        } catch (error){

            console.log(error.response?.data);

            console.log(error.response?.data?.message);

            setError(

                error.response?.data?.detail ||
                "Unable to fetch orders"
            );
        } finally{

            setLoading(false);

        }
    }

    // shipping order status

    async function HandleUpdateStatus(order){

        const newStatus = nextStatus[order.status];

        if(!newStatus || updatingID !== null){
            return;
        }

        setUpdatingID(order.id);

        try{
            const response = await api.patch(
                `orders/admin/update/${order.id}/`,{

                status:newStatus
                }
            );

            alert(response.data.message);

            if(selectedOrder?.id === order.id){

                setSelectedOrder(response.data.data);

            }

            await fetchOrders();


        } catch(error){

            alert(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Unable to update order status"
            );

        } finally{
            setUpdatingID(null);
        }
    }

    // order cancellation

    async function HandleCancelOrder(order){

        if(updatingID !== null){

            return;
        }

        const confirmed = window.confirm(
            "Do you want to cancel this order ?"

        );

        if(!confirmed){
            return;
        }

        setUpdatingID(order.id);

        try{

            const response = await api.post(
                `orders/admin/cancel/${order.id}/`
            );

            alert(response.data.message);
        
            if(selectedOrder?.id === order.id){

                setSelectedOrder(response.data.data);
            }

            await fetchOrders();

        }catch(error){

            alert(
                error.response?.data?.message ||
                error.response?.data?.detail ||
                "unable to cancel order"
            );

        } finally{
            setUpdatingID(null);
        }
    }

    // useEffect fetchOrder

    useEffect(()=>{

        fetchOrders();
        
    },[]);

    //   search and filter

    const filteredOrders = orders.filter(
        order => {

            const matchesSearch = 

                String(order.id).includes(search.trim()) ||

                String(order.user).includes(search.trim());
            
            const matchesStatus = selectedStatus === "" ||

                                    order.status === selectedStatus;
                
            return matchesSearch && matchesStatus ;
        }
    );


    if(loading){

        return <h2> Loading Orders ...</h2>;

    }
    if(error){

        return <h2>{error}</h2>
    }

    return(

        <div className="admin-orders">

            <h1>Order Management</h1>

            <input
                type="search"
                className="order-search"
                placeholder="Search Order Id or Customer ID"
                value={search}
                onChange={e => setSearch(e.target.value)}
            />

            <select
                className="order-status-filter"
                value={selectedStatus}
                onChange={e => setSelectedStatus(e.target.value)}
            >
                <option value="">All status</option>

                <option value="pending">Pending</option>

                <option value="confirmed">Confirmed</option>

                <option value="shipped">Shipped</option>

                <option value="delivered">Delivered</option>

                <option value="cancelled">Cancelled</option>

            </select>

            <p>Total Orders: {orders.length}</p>

            <p>Total Orders: {filteredOrders.length}</p>

            <table className="admin-order-table">

                <thead>

                    <tr>

                        <th>Order ID</th>
                        <th>Customer ID</th>
                        <th>Total Amount</th>
                        <th>Status</th>
                        <th>Order Date</th>

                    </tr>
                </thead>

                <tbody>

                    {
                        filteredOrders.map(order =>(

                            <tr key={order.id}>

                                <td>{order.id}</td>
                                <td>{order.user}</td>
                                <td>{order.total_amount}</td>
                                <td>{
                                    <span className={`order-status ${order.status}`}>{order.status}</span>
                                    }</td>
                                <td>{
                                    new Date(
                                        order.created_at
                                    ).toLocaleDateString("en-In")
                                    }</td>

                                <td>
                                    <button 
                                        type="button"
                                        className="view-order-btn"
                                        onClick={
                                            ()=> setSelectedOrder(order)
                                        }
                                    >
                                        View Details
                                    </button>

                                    {nextStatus[order.status] &&(
                                        <button
                                            type="button"
                                            className="update-order-btn"
                                            disabled = {updatingID !== null}
                                            onClick={() => HandleUpdateStatus(order)}

                                        >
                                            {
                                                updatingID === order.id
                                                ? "updating..."
                                                :`mark as ${nextStatus[order.status]}`
                                            }
                                        </button>
                                    )}

                                    {(
                                        order.status === "pending"||
                                        order.status === "confirmed"
                                    ) &&(
                                        <button 
                                            type="button"
                                            className="cancel-order-btn"
                                            disabled ={updatingID !== null}
                                            onClick = {() => HandleCancelOrder(order)}
                                        >
                                            Cancel Order
                                        </button>
                                    )}
                                </td>

                            </tr>
                        ))
                    }
                </tbody>

            </table>
            {
                selectedOrder &&(
                    <div className="order-detail-card">

                        <h2>Order detail</h2>

                        <p>Order ID : {selectedOrder.id}</p>

                        <p>Customer ID : {selectedOrder.user}</p>

                        <p>Status : {selectedOrder.status}</p>

                        <p>
                            Shipping Address : 
                            {" "}
                            {
                                selectedOrder.shipping_address
                            }
                        </p>

                        <h3>Order Items</h3>

                        <table className="order-items-table">

                            <thead>
                                <tr>

                                    <th>Product</th>
                                    <th>Quantity</th>
                                    <th>Unit Price</th>
                                    <th>Sub Total</th>

                                </tr>
                            </thead>

                            <tbody>

                                {
                                    selectedOrder.items.map(item =>(
                                        <tr key={item.id}>

                                            <td>{item.product_name}</td>

                                            <td>{item.quantity}</td>

                                            <td>{item.unit_price}</td>

                                            <td>Rs.{item.subtotal}</td>

                                        </tr>
                                    ))
                                }
                            </tbody>
                        </table>

                        <h3>
                            Total Amount : Rs.{selectedOrder.total_amount}

                        </h3>

                        <button
                            type="button"
                            className="close-order-btn"
                            onClick={()=> setSelectedOrder(null)}
                        >
                            close Details
                        </button>
                    </div>
                )
            }
            {
                filteredOrders.length === 0 && (
                    <p> No Order Found</p>
                )
            }
        </div>
    );

}

export default AdminOrders;