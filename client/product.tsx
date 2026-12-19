import useProduct from './context/ProductContext'

type Product = {
    _id: string;
    name: string;
    description: string;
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
            <p className="card-desc">Description: {product.description}</p>
            <p className="card-price">Price: ${product.price}</p>
            <img src={`http://localhost:3000/${product.icon}`} />
            <button>Buy</button>
        </div>
    )
}

export default Product
