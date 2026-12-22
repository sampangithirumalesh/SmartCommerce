import { Link } from "react-router-dom";

function Home() {

    return (
        <main>

            <section className="hero">

                <h1>Welcome to SmartCommerce</h1>

                <Link to= "/products" className="shop-btn">
                    Shop Now                
                </Link>

            </section>

            <section className="featured">
                
                <h2>Featured Products</h2>

                <p>Explore our latest collection.</p>

            </section>
        </main>

    );


}

export default Home;