import { useState, useEffect } from "react";

import api from "../services/api";

import "../css/AdminCategories.css";

function AdminCategories(){

    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState(null);

    const [name,setName] = useState("");

    const [showForm,setShowForm] = useState(false);

    const[ saving ,setSaving] = useState(false);

    const [editingId,setEditingId] = useState(null);

    const[updatingId,setUpdatingId] = useState(null);


    async function handleSubmit(e) {

        e.preventDefault();

        if (saving || !name.trim()) return;

        setSaving(true);

        try{

            let response ;

            // Create Category

            if(editingId === null){
                response = await api.post(
                    'admin/categories/create/',
                    {
                        name:name.trim(),
                        is_active : true
                    }
                );

            // Patch Category

            } else{

                response = await api.patch(
                    `admin/categories/update/${editingId}/`,{
                        name:name.trim()
                    }
                );
            }

            alert(response.data.message);

            resetForm();

            await fetchCategories();
            
        } catch(error){

            console.log(error.response?.data);

            console.log(error.response?.data?.error?.name?.[0]);

            console.log(error.response?.data?.detail);

            console.log(error.response?.data?.message);

            alert(
                error.response?.data?.error?.name?.[0] ||
                error.response?.data?.detail ||

                "unable to create category"
            );
        } finally{

            setSaving(false);

        }
    }

    //Category has Active or Deactive 

    async function handleToggleStatus(category){

        if(updatingId !== null || saving) return;

        const action = category.is_active
        ? "deactivate"
        : "activate";

        const confrimed = window.confirm(
            `Do you want ${action} this category?`
        );

        if(!confrimed) return;

        setUpdatingId(category.id);

        try{
            await api.patch(

                `admin/categories/update/${category.id}/`,{

                    is_active: !category.is_active
                }
            );

            await fetchCategories();

        } catch(error){

            console.log(error.response?.data);

            console.log(error.response?.data?.detail);

            console.log(error.response?.data?.message);

            alert(
                error.response?.data?.message ||
                error.response?.data?.detail ||
                "Unable to update category status"
            );
        } finally {

            setUpdatingId(null);
        }


    }

    // Edit the category

    function handleEdit(category){

        setEditingId(category.id);

        setName(category.name);

        setShowForm(true);

    }

    // Edit Form has reset

    function resetForm(){

        setEditingId(null);

        setName("");

        setShowForm(false);

    }

    // Fetch the categories on the Backend Api


    async function fetchCategories(){

        try{

            setError(null);

            const response = await api.get(
                "admin/categories/"
            );

            setCategories(response.data.data);

            console.log(response.data.data);

        } catch(error){

            console.log(error.response?.data);

            setError(
                error.response?.data?.detail ||
                "Unable to fetch categories"
            );

        } finally{

            setLoading(false);

        }
    }

    // Category in fetch 

    useEffect(() => {

        fetchCategories();

    }, []);


    if(loading){

        return <h2>Loading Categories...</h2>;

    }

    if(error){

        return <h2>{error}</h2>;

    }


    return (

        <div className="admin-categories">

            <h1>Category Management</h1>

            <button 
                className="add-button-btn"
                type="button"
                disabled ={saving}
                onClick={()=>{
                    if(showForm){

                        resetForm();
                    } else {

                        setShowForm(true);
                    }
                }}
            >
                {showForm
                ? "close Form"
                : "Add Category"
                }
            </button>

            <p>Total Categories: {categories.length}</p>

            {
                showForm && (

                    <form
                        className="admin-category-form"
                        onSubmit={handleSubmit}
                    >
                        <h2>
                            {
                                editingId !== null
                                ? "Edit Category"
                                : "Add Category"
                            }

                        </h2>

                        <label htmlFor="category_name">Category Name</label>

                        <input
                            id="category_name"
                            type="name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="Enter category name"
                            required
                        />
                        
                        <button
                            type="submit"
                            disabled = {saving || !name.trim()}
                        >
                            {
                                saving 
                                ? "saving.."
                                : editingId !== null
                                ? "update Category"
                                : "save Category"
                            }
                        </button>

                    </form>
                )
            }

            <table className="admin-category-table">

                <thead>

                    <tr>
                        <th>ID</th>
                        <th>Category Name</th>
                        <th>Status</th>
                        <th> Actions</th>
                    </tr>

                </thead>

                <tbody>

                    {categories.map(category => (

                        <tr key={category.id}>

                            <td>{category.id}</td>

                            <td>{category.name}</td>

                            <td>
                                {category.is_active
                                    ? "Active"
                                    : "Inactive"}
                            </td>
                            <td>
                                <button 
                                    type="button"
                                    className="btn11"
                                    disabled ={saving}
                                    onClick={() => handleEdit(category)}
                                >
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    className="edit-category-btn"
                                    disabled = {saving || updatingId !== null}
                                    onClick={() => handleToggleStatus(category)}
                                    >
                                        {
                                            updatingId === category.id
                                            ? "updating..."
                                            : category.is_active
                                            ? "Deactivate"
                                            : "activate"
                                        }
                                    </button>
                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

            {categories.length === 0 && (

                <p>No Categories Found</p>

            )}

        </div>

    );

}

export default AdminCategories;