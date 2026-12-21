import Link from 'next/link'
import useProduct from './context/ProductContext.jsx'

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");

type Product = {
    _id: string;
    name: string;
    category?: string;
    inStock?: boolean;
    price: number;
    icon: string;
}

const Dashboard = () => {
    const { products } = useProduct();

    return (
        <div className="dashboard">
            {products.map((prod: Product, idx: number) => (
                <div className="card" key={idx}>
                    <img className="card-img" src={`${API_URL}/uploads/products/products/${prod.icon}`} alt={prod.name} />
                    <div className="card-body">
                        <h2 className="card-title">{prod.name}</h2>
                        {prod.category && <p className="card-desc">Category: {prod.category}</p>}
                        {prod.inStock !== undefined && (
                            <p>{prod.inStock ? "In stock" : "Out of stock"}</p>
                        )}
                        <p className="card-price">${prod.price}</p>
                        <Link href={`/products/${prod._id}`}>View more</Link>
                    </div>
                </div>
            ))}
        </div>
    )
}

export default Dashboard
