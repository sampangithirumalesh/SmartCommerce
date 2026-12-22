import { useEffect, useState } from "react";

import api from "../services/api";

import "../css/AdminCustomers.css";

function AdminCustomers(){

    const[customers,setCustomers] = useState([]);

    const[loading,setLoading] = useState(true);

    const[error,setError] = useState(null);

    const[search,setSearch] = useState("");

    const[selectedCustomer,setSelectedCustomer] = useState(null);

    const[detailLoading,setDetailLoading] = useState(false);

    const[updatingId,setUpdatingId] = useState(null);


    // fetch the customer details on admin page

    async function fetchCustomers(){

        try{
            setError(null);

            const response = await api.get(

                "accounts/admin/customers/"

            );

            console.log(response.data.data);

            setCustomers(response.data.data);

        } catch(error){

            console.log(error.response?.data);

            console.log(error.response?.data?.detail);

            console.log(error.response?.data?.message);

            setError(
                error.response?.data?.detail ||
                "unable to fetch customers"
            );

        } finally {

            setLoading(false);

        }
    }

    // Customer detail

    async function fetchCustomerDetail(id){

        if(detailLoading) return;

        setDetailLoading(true);

        setSelectedCustomer(null);

        try{

            const response = await api.get(

                `accounts/admin/customers/${id}/`
            );

            console.log(response.data.data)

            setSelectedCustomer(response.data.data);

        }catch(error) {

            console.log(error.response?.data);

            console.log(error.response?.data?.message);

            alert(
                error.response?.data?.message ||
                error.response?.data?.detail ||
                "unable to fetch customer details"

            );

        }finally{

            setDetailLoading(false);

        }
    }

    // check andd update the active and deactive

    async function handleToggleStatus(customer){

        if(updatingId !== null || detailLoading) return;

        const action = customer.is_active
            ? "deactivate"
            : "activate";

        const confirmed = window.confirm(
            `Do you want to ${action} this customer?`
        );

        if(!confirmed) return;

        setUpdatingId(customer.id);

        try{

            const response = await api.patch(
                `accounts/admin/customers/update/${customer.id}/`,
                {
                    is_active: !customer.is_active
                }
            );

            alert(response.data.message);

            if(selectedCustomer?.id === customer.id){

                setSelectedCustomer(response.data.data);

            }

            await fetchCustomers();

        } catch(error){

            console.log(error.response?.data);

            alert(
                error.response?.data?.message ||
                error.response?.data?.detail ||
                "Unable to update customer status"
            );

        } finally{

            setUpdatingId(null);

        }

    }


    // use useEffect on the fetch data

    useEffect(() => {

        fetchCustomers();

    },[]);

    // search the customer

    const searchValue = search.trim().toLowerCase();

    const FilteredCustomers = customers.filter(customer =>{

        const fullName = 
        `${customer.first_name} ${customer.last_name}`;

        return (

            customer.username.toLowerCase().includes(searchValue) ||

            fullName.toLowerCase().includes(searchValue) ||

            customer.email.toLowerCase().includes(searchValue) ||

            (customer.phone_number || "").includes(searchValue)
        );

    });

    if(loading){

        return <h2>Loading Customer....</h2>

    }

    if(error){

        return <h2>{error}</h2>

    }

    return (

        <div className="admin-customers">

            <h1>Customer Management</h1>

            <input 
                type="search"
                className="customer-search"
                placeholder="Search customers...."
                value = {search}
                onChange={e => setSearch(e.target.value)}
            />

            <p>Total Customers : {customers.length}</p>

            <p>Matching customers : {FilteredCustomers.length}</p>

            <table className="admin-customer-table">

                <thead>

                    <tr>

                        <th>ID</th>
                        <th>Username</th>
                        <th>Full Name</th>
                        <th>Email</th>
                        <th>Phone Number</th>
                        <th>Status</th>

                    </tr>

                </thead>

                <tbody>

                    {
                        FilteredCustomers.map(customer=> (
                            <tr key={customer.id}>

                                <td>{customer.id}</td>

                                <td>{customer.username}</td>

                                <td>{customer.first_name}{" "}{customer.last_name}</td>

                                <td>{customer.email}</td>

                                <td>{customer.phone_number || "N/A"}</td>

                                <td>
                                    <span className={
                                        customer.is_active
                                        ? "customer-active"
                                        : "customer-inactive"

                                    }
                                        >
                                        {customer.is_active
                                        ? "Active"
                                        : "Inactive"
                                    }
                                    </span>
                                </td>
                                
                                <td>
                                    <button 
                                        type="button"
                                        className="view-customer-btn"
                                        disabled = {detailLoading}
                                        onClick={() => fetchCustomerDetail(customer.id)}
                                    >
                                        View Details
                                    </button>
                                    <button
                                        type="button"
                                        className={
                                            customer.is_active
                                            ? "deactivate-customer-btn"
                                            : "activate-customer-btn"
                                        }
                                        disabled = {updatingId !== null || detailLoading}
                                        onClick={() => handleToggleStatus(customer)}
                                    >
                                        {
                                            updatingId === customer.id
                                            ? "updating..."
                                            : customer.is_active
                                            ? "Deactivate"
                                            : "Activate"
                                        }
                                    </button>
                                </td>
                            </tr>
                        ))
                    }
                </tbody>

            </table>

            {
                detailLoading && (
                    <p> Loading customer details...</p>
                )
            }

            {
                selectedCustomer && (

                    <div className="customer-detail-card">

                        <h2>Customer Details</h2>

                        <p>Customer ID : {selectedCustomer.id}</p>

                        <p>Username : {selectedCustomer.username}</p>

                        <p>Full Name : {selectedCustomer.first_name} {" "}{selectedCustomer.last_name}</p>

                        <p>Email : {selectedCustomer.email}</p>

                        <p>Phone Number : {" "}{selectedCustomer.phone_number || "N/A"}</p>

                        <p>Status : {selectedCustomer.is_active
                        ? "Active"
                        : "Inactive"}
                        </p>

                        <p> Date Joined : {" "} {new Date(selectedCustomer.date_joined).toLocaleDateString("en-IN")}</p>

                        <button 
                        className="close-customer-btn"
                        type="button"
                        onClick={()=> setSelectedCustomer(null)}
                        >Close Details
                        </button>

                    </div>
                )
            }

            {customers.length === 0 && (

                <p>No customers Found</p>

            )}
        </div>
    );

}

export default AdminCustomers;