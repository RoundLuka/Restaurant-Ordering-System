import useProduct from './context/ProductContext'

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");

type Product = {
    _id: string;
    name: string;
    category?: string;
    inStock?: boolean;
    price: number;
    icon: string;
}

const Product = ({ id }: { id?: string } = {}) => {
    const { products, loading } = useProduct();
    const product = products.find((prod: Product) => String(prod._id) === id);

    if (loading) {
        return <p>Loading product...</p>
    }

    if (!product) {
        return <p>Product not found.</p>
    }

    return (
        <div>
            <h2 className="card-title">{product.name}</h2>
            {product.category && <p className="card-desc">Category: {product.category}</p>}
            {product.inStock !== undefined && (
                <p>{product.inStock ? "In stock" : "Out of stock"}</p>
            )}
            <p className="card-price">Price: ${product.price}</p>
            <img src={`${API_URL}/uploads/products/products/${product.icon}`} alt={product.name} />
            <button>Buy</button>
        </div>
    )
}

export default Product
