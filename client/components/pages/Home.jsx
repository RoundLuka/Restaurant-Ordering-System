"use client";

import useProduct from "../../context/ProductContext";

const Home = () => {
    const { products } = useProduct();

    return (
        <>
            <h1>Home</h1>
            <div>
                {products.map((prod, index) => {
                    return (
                        <div key={prod._id}>
                            <h3>Name: {prod.name}</h3>
                            <p>Description: {prod.description} </p>
                            <p>Description: {prod.stock} </p>
                            <p>Description: {prod.price} </p>
                            <img src={`http://localhost:3000/${prod.icon}`} width='150' />
                            <hr />
                        </div>
                    )
                })}
            </div>
        </>

    )
}
export default Home;