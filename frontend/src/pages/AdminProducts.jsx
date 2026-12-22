import { useState, useEffect } from "react";

import api from "../services/api";

function AdminProducts(){

    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState(null);

    const [showForm, setShowForm] = useState(false);

    const [categories, setCategories] = useState([]);

    const [saving, setSaving] = useState(false);

    const [editingId,setEditingId] = useState(null);

    const [updatingId,setUpdatingId] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        stock: "",
        image: null,
        category: ""
    });


    // Handle normal input fields

    function handleChange(e){

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

    }


    // Handle image selection

    function handleImageChange(e){

        setFormData({
            ...formData,
            image: e.target.files[0] || null
        });

    }

    //

    async function handleToggleStatus(product){

        if(updatingId !== null || saving) return;

        const action = product.is_active
        ? "deactivate"
        : "activate";

        const confrimed = window.confirm(
            `Do you want to ${action} this product?`

        );

        if(!confrimed) return;

        setUpdatingId(product.id);

        try{

            await api.patch(
                `products/update/${product.id}/`,
                {
                    is_active:!product.is_active
                }
            );

            await fetchProducts();
            
        }catch(error){

            console.log(error.response?.data);

            alert(
                error.response?.data?.detail||
                error.response?.data?.message ||
                "Unable to update product status"
            );
        } finally {
            setUpdatingId(null);

        }
    }

    // Reset Form

    function resetForm(){

        setEditingId(null);

        setFormData({
            name:"",
            description:"",
            category:"",
            price:"",
            stock:"",
            image:null
        });
        setShowForm(false);
    }

    // Edit product

    function handleEdit(product){

        setEditingId(product.id);

        setFormData({
            name:product.name,
            description:product.description,
            category:product.category,
            price:product.price,
            stock:product.stock,
            image:null
        });

        setShowForm(true);
    }


    // Retrieve products

    async function fetchProducts(){

        try{

            setError(null);

            const response = await api.get(
                "admin/products/"
            );

            console.log(response.data.data);

            setProducts(response.data.data);

        } catch(error){

            console.log(error.response?.data);

            setError(
                error.response?.data?.detail ||
                "Unable to fetch products"
            );

        } finally{

            setLoading(false);

        }
    }


    // Create new product

    async function handleSubmit(e){

        e.preventDefault();

        if(saving) return;

        setSaving(true);

        try{

            const data = new FormData();

            data.append("name", formData.name);

            data.append("description", formData.description);

            data.append("category", formData.category);

            data.append("price", formData.price);

            data.append("stock", formData.stock);

            if(formData.image){

                data.append("image", formData.image);

            } 

            let response;

            if(editingId === null){

                response = await api.post(
                    "admin/add/product/",
                    data,
                    {
                        headers: {
                            "Content-Type": "multipart/form-data"
                        }
                    }
                );
            } else {

                response = await api.patch(
                    `products/update/${editingId}/`,
                    data,
                    {
                        headers :{
                            "Content-Type":"multipart/form-data"
                        }
                    }
                );
            }

            alert(
                response.data.message ||
                "Product created successfully"
            );

            setFormData({
                name: "",
                description: "",
                category: "",
                price: "",
                stock: "",
                image: null
            });

            setShowForm(false);

            resetForm();

            await fetchProducts();

        } catch(error){

            console.log(
                error.response?.data || error.message
            );

            alert(
                error.response?.data?.message ||
                error.response?.data?.detail ||
                "Unable to create product"
            );

        } finally{

            setSaving(false);

        }
    }


    // Retrieve categories

    useEffect(() => {

        async function fetchCategories(){

            try{

                const response = await api.get(
                    "categories/"
                );

                console.log(response.data.data);

                setCategories(response.data.data);

            } catch(error){

                console.log(error);

            }
        }

        fetchCategories();

    }, []);


    // Retrieve products when page loads

    useEffect(() => {

        fetchProducts();

    }, []);


    // Loading condition

    if(loading){

        return <h2>Loading Products...</h2>;

    }


    // Error condition

    if(error){

        return <h2>{error}</h2>;

    }


    return (

        <div className="admin-products">

            <h1>Product Management</h1>

            <button
                type="button"
                disabled={saving}
                onClick={() => {
                    if(showForm){
                        resetForm();
                    }else{
                        setShowForm(true);
                    }
                }}
            >

                {showForm ? "Close Form" : "Add Product"}

            </button>

            <p>Total Products: {products.length}</p>


            {/* Add Product Form */}

            {showForm && (

                <form
                    className="admin-product-form"
                    onSubmit={handleSubmit}
                >

                    <h2>{
                        editingId !== null
                        ? "Edit Product"
                        :"ADD Product"
                        
                    }</h2>

                    <label>Product Name</label>

                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />


                    <label>Description</label>

                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                    />


                    <label>Category</label>

                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                    >

                        <option value="">
                            Select Category
                        </option>

                        {categories.map((category) => (

                            <option
                                key={category.id}
                                value={category.id}
                            >

                                {category.name}

                            </option>

                        ))}

                    </select>


                    <label>Price</label>

                    <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        min="0"
                        step="0.01"
                        required
                    />


                    <label>Stock</label>

                    <input
                        type="number"
                        name="stock"
                        value={formData.stock}
                        onChange={handleChange}
                        min="0"
                        step="1"
                        required
                    />


                    <label>Image</label>

                    <input
                        type="file"
                        name="image"
                        accept="image/*"
                        onChange={handleImageChange}
                        required={editingId === null}
                    />


                    <button
                        type="submit"
                        disabled={saving}
                    >

                        {saving ? "Saving Product..."
                        : editingId !== null 
                        ? "update Product"
                    :"Save product"}
                    </button>

                </form>

            )}


            {/* Product Table */}

            <table className="admin-product-table">

                <thead>

                    <tr>

                        <th>ID</th>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Status</th>
                        <th>Action</th>

                    </tr>

                </thead>

                <tbody>

                    {products.map((product) => (

                        <tr key={product.id}>

                            <td>{product.id}</td>

                            <td>{product.name}</td>

                            <td>{product.price}</td>

                            <td>{product.stock}</td>

                            <td>

                                {product.is_active
                                    ? "Active"
                                    : "Inactive"}

                            </td>

                            <td>

                            <button
                                type="button"
                                disabled={saving || updatingId !== null}
                                onClick={() => handleEdit(product)}
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                disabled={saving || updatingId !== null}
                                onClick={() => handleToggleStatus(product)}
                            >

                                {updatingId === product.id
                                    ? "Updating..."
                                    : product.is_active
                                        ? "Deactivate"
                                        : "Activate"}

                            </button>

                        </td>

                        </tr>

                    ))}

                </tbody>

            </table>


            {products.length === 0 && (

                <p>No Products Found</p>

            )}

        </div>

    );

}

export default AdminProducts;