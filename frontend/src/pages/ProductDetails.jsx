import { useState,useEffect } from "react";

import { useParams } from "react-router-dom";

import api from "../services/api";

import "../css/ProductDetails.css";

function ProductDetails(){
    
    const {id} = useParams();

    const [product,setProduct] = useState(null);

    const [loading,setLoading] = useState(true);

    const [error,setError] = useState(null);

    const [counts ,setCounts] = useState(1);

    useEffect(() => {
        async function fetchProduct(){

            setLoading(true);
            setError("");

            try{
                const response = await api.get(`products/${id}/`);

                console.log("Product ID:", id);

                console.log("Base URL:", api.defaults.baseURL);

                console.log("Request URL:", api.getUri({
                    url: `products/${id}/`
                }));
                setProduct(response.data.data);

            } catch(error){

                console.log(error);
                setError("unable to load product.");

            }finally{
                setLoading(false);
            }
        }
        fetchProduct();
        
    },[id]);

    if(loading){
        return <h2>Loading Product.....</h2>

    }

    if(error){
        return <h2>{error}</h2>
    }

    if(!product){
        return <h2>Product not found</h2>
    }

    function counnter(){
        
        setCounts((prev)=>prev + 1);
        
    }

    function decrease(){
         if (counts > 1){
            setCounts((prev)=> prev - 1);
         }

    }

    return(
        
        <div className="product">
            <div className="product-details"> 
                {product.image && (
                    <img src={new URL(
                        product.image,
                        "http://127.0.0.1:8000/"
                    ).href} alt={product.name} />
                )}
            </div>
            <div className="product-containner">

                <div className="product-text">
                    <h1>{product.name}</h1>

                    <h2>Rs.{product.price}</h2>
                    
                    <p>Stock : {product.stock}</p>

                    <p>Description : {product.description}</p>
                </div>

                <div className="product-buttons">

                    <div className="counnter">
                        <button onClick={decrease}>-</button>

                        <p>{counts}</p>

                        <button onClick={counnter}>+</button>

                    </div>
                    <div className="buttons">
                        <button disabled = {product.stock <= 0}>
                            {
                                product.stock > 0 ? "Add to Cart": "Out of Stock"
                            }
                        </button>
                    </div>
                    

                </div>

            </div>
            
            
        </div>
    );
}

export default ProductDetails