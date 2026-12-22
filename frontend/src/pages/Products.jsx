import { useState,useEffect,useContext } from "react";

import { Link,useSearchParams,useNavigate } from "react-router-dom";


import "../css/Product.css";

import api from "../services/api";

import { AuthContext } from "../context/AuthContext";


function Products(){

    const [products, setProducts] = useState([]);

    const [searchParams] = useSearchParams();

    const [categories, setCategories] = useState([]);

    const [selectedCategory , setSelectedCategory] = useState("");

    const [sortOrder, setSortOrder] = useState("");

    const {isLoggedIn } = useContext(AuthContext);

    const navigate = useNavigate();


    const search = searchParams.get("search") || "";

    useEffect(()=>{
        async function fetchProducts() {

            try{
                const response = await api.get("products/");

                setProducts(response.data.data);

            }catch(error){
                console.log(error);
            }

            
        }
        fetchProducts();
    },[]);

    useEffect(() => {
        async function fetchCategories(){

            try{
                const response = await api.get('categories/');

                setCategories(response.data.data);

            } catch(error){

                console.log(error);

            }
        }

        fetchCategories();

    },[]);

    const filterProducts = products.filter((product) => {

    const matchesSearch = product.name.toLowerCase().includes(
        search.trim().toLowerCase()
    );

    const matchesCategory = selectedCategory === "" ||
        String(product.category) === selectedCategory;

    return matchesSearch && matchesCategory;

    });


    const sortedProducts = [...filterProducts].sort((a, b) => {

        if (sortOrder === "low-to-high") {

            return Number(a.price) - Number(b.price);

        }

        if (sortOrder === "high-to-low") {

            return Number(b.price) - Number(a.price);

        }

        return 0;

        });

        async function handleAddToCart(productId) {

            if(!isLoggedIn){
                navigate("/login");
                return;
            }

            try{
                const response = await api.post("cart/add/",{
                    product:productId,
                    quantity:1
                });

                alert(response.data.message || "product added to cart");


            } catch (error){
                alert(
                    error.response?.data?.message ||
                    error.response?.data?.detail ||
                     "unable to add product to cart"

                );
                console.log(error.response?.data)
            }
            
        }


    return(
        <div className="products-page">
            <select
                className="catgeory-select"
                value={selectedCategory}
                onChange={(e) =>
                    setSelectedCategory(e.target.value)
                }
            >
                <option value="">All Categories</option>

                {categories.map((category) =>(

                <option 
                    key = {category.id}
                    value = {category.id}
                >
                    {category.name}
                </option>
                ))}
            </select>

            <select
                className="sort-select"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
            >

                <option value="">Default Sorting</option>

                <option value="low-to-high">
                    Price: Low to High
                </option>

                <option value="high-to-low">
                    Price: High to Low
                </option>

            </select>


            <h1>
                { search ? `Search Results for "${search}"`
                : "Explore Products"
                }

            </h1>
            
            <p>
                {filterProducts.length} Product Found
            </p>

            <div className="product-gird">

                {sortedProducts.map((product) =>(
                    <div className="product-card" key ={product.id}>

                        <Link to={`/products/${product.id}`}>
                            <img src={`http://127.0.0.1:8000${product.image}`} alt="{product.name}" />
                        </Link>
                        <h2>{product.name}</h2>

                        <p>Rs.{product.price}</p>

                        <p>Stock : {product.stock}</p>

                        <button
                        onClick={()=> handleAddToCart(product.id)}
                        disabled ={product.stock <= 0}
                        > Add to cart</button>
                    </div>
                ))}
            </div>

        </div>
    );
}

export default Products;