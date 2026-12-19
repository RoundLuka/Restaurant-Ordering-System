import Link from 'next/link'
import useProduct from './context/ProductContext.jsx'

type Product = {
    _id: string;
    name: string;
    description: string;
    price: number;
    icon: string;
}

const Dashboard = () => {
    const { products } = useProduct();

    return (
        <div className="dashboard">
            {products.map((prod: Product, idx: number) => (
                <div className="card" key={idx}>
                    <img className="card-img" src={`http://localhost:3000/${prod.icon}`} alt={prod.name} />
                    <div className="card-body">
                        <h2 className="card-title">{prod.name}</h2>
                        <p className="card-desc">{prod.description}</p>
                        <p className="card-price">${prod.price}</p>
                        <Link href={`/products/${prod._id}`}>View more</Link>
                    </div>
                </div>
            ))}
        </div>
    )
}

export default Dashboard
