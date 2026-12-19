"use client";

import useAuth from "../../context/AuthContext";
import useProduct from "../../context/ProductContext";

import { useState } from "react";

const Admin = () => {
    const { user, logout } = useAuth();
    const { products, createProduct, deleteProduct, updateProduct } = useProduct();

    const [updating, setUpdating] = useState(null);

    function addProduct (e) {
        e.preventDefault();


        const data = {
            name: e.target.name.value,
            description: e.target.description.value,
            stock: e.target.stock.value,
            price: e.target.price.value,
            icon: e.target.icon.files[0]
        }

        createProduct(data)
        e.target.reset();

    }

    function editProduct (e, id) {
        e.preventDefault();

        const newData = {
            name: e.target.name.value,
            description: e.target.description.value,
            stock: e.target.stock.value,
            price: e.target.price.value,
            icon: e.target.icon.files[0]
        }

        updateProduct(id, newData)
    }

    if (!user) {
        return <p>Please log in to access the admin panel.</p>
    }

    return (
        <>
            <h1>Admin Panel</h1>
            
            <div>
                <p>Username: {user.username}</p>
                <p>Email: {user.email}</p>
                <img src={`http://localhost:3000/${user.profIcon}`} />
                <button onClick={logout}>Logout</button>
            </div>

            <h2>Manage Products</h2>
            <form onSubmit={addProduct}>
                <input type="text" name="name"  placeholder="Product Name" required /> <br />
                <input type="text" name="description" placeholder="Description" required /> <br />
                <input type="number" name="stock" placeholder="Stock" required /> <br />
                <input type="number" name="price" placeholder="Price" required /> <br />
                <input type="file" name="icon" required /> <br />
                <button type="submit">Add Product</button>
            </form>

            <h2>All Products</h2>
            <div>
                {products.map((prod, index) => {
                    return (
                        <div key={prod._id}>
                        {prod._id === updating ? (
                        <form onSubmit={(ev) => editProduct(ev, prod._id)}>
                            <input type="text" name="name"  placeholder={prod.name} required /> <br />
                            <input type="text" name="description" placeholder={prod.description} required /> <br />
                            <input type="number" name="stock" placeholder={prod.stock} required /> <br />
                            <input type="number" name="price" placeholder={prod.price} required /> <br />
                            <input type="file" name="icon" required /> <br />
                            <button type="submit">Update Product</button>
                        </form>
                        ) : (<>
                                <h3>Name: {prod.name}</h3>
                                <p>Description: {prod.description} </p>
                                <p>Description: {prod.stock} </p>
                                <p>Description: {prod.price} </p>
                                <img src={`http://localhost:3000/${prod.icon}`} width='150' />
                                <button onClick={() => deleteProduct(prod._id)}>Delete</button>
                                <button onClick={() => setUpdating(prod._id)} >Edit</button>
                            </>)}
                        </div> 
                    )
                })}
            </div>
        </>
    )
}

export default Admin;