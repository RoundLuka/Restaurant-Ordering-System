"use client";

import { useState } from "react";
import useAuth from "../../context/AuthContext";
import useProduct from "../../context/ProductContext";
import ProductImage from "../../components/ProductImage";
import { categoryOrder, formatPrice, getCategories } from "../../lib/menu";

export default function AdminPage() {
    const { user, authLoading } = useAuth();
    const { products, loading, createProduct, deleteProduct, updateProduct } = useProduct();
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const categories = [...new Set([...categoryOrder, ...getCategories(products)])];
    const filteredProducts = products.filter((product) => {
        const matchesCategory = selectedCategory === "All" || (product.category || "Uncategorized") === selectedCategory;
        return matchesCategory && product.name.toLowerCase().includes(search.toLowerCase());
    });

    async function saveProduct(e) {
        e.preventDefault();
        if (saving) return;

        const form = e.currentTarget;
        const fields = new FormData(form);
        const data = {
            name: fields.get("name"),
            description: fields.get("description"),
            category: fields.get("category"),
            stock: fields.get("inStock") ? 1 : 0,
            inStock: Boolean(fields.get("inStock")),
            price: Number(fields.get("price")),
            icon: editing ? editing.icon : fields.get("icon")
        }

        setSaving(true);
        try {
            const success = editing ? await updateProduct(editing._id, data) : await createProduct(data);
            if (success) {
                form.reset();
                setEditing(null);
                setShowForm(false);
            }
        } finally {
            setSaving(false);
        }
    }

    async function removeProduct(product) {
        if (deleting) return;
        if (!window.confirm(`Remove ${product.name} from the menu?`)) return;

        setDeleting(product._id);
        try {
            await deleteProduct(product._id);
        } finally {
            setDeleting(null);
        }
    }

    if (authLoading) return <main className="page-shell empty-state">Loading your account...</main>;
    if (!user || user.role !== "Admin") return <main className="page-shell empty-state">Administrator access is required.</main>;

    return (
        <main className="page-shell dashboard-page">
            <div className="menu-heading">
                <div><h1>Manage menu</h1><p className="muted">Add, edit and remove dishes from the restaurant menu.</p></div>
                <button className="btn btn-primary" onClick={() => {setEditing(null); setShowForm(true)}}>+ Add item</button>
            </div>

            <div className="stats-grid">
                <div className="panel stat"><span>Menu items</span><strong>{products.length}</strong></div>
                <div className="panel stat"><span>Categories</span><strong>{getCategories(products).length}</strong></div>
                <div className="panel stat"><span>Available</span><strong>{products.filter((product) => product.inStock !== false).length}</strong></div>
            </div>

            {showForm && <section className="panel admin-form-panel">
                <div className="section-heading"><h2>{editing ? "Edit menu item" : "New menu item"}</h2><button className="text-button" onClick={() => {setShowForm(false); setEditing(null)}}>Close</button></div>
                <form key={editing?._id || "new"} onSubmit={saveProduct} className="admin-form">
                    <label>Item name<input className="field" name="name" defaultValue={editing?.name} required /></label>
                    <label>Category<select className="field" name="category" defaultValue={editing?.category || categories[0]}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
                    <label>Price (GEL)<input className="field" type="number" name="price" min="0" step="0.01" defaultValue={editing?.price} required /></label>
                    {!editing && <label>Menu photo<input className="field" type="file" name="icon" accept="image/*" required /></label>}
                    <label className="wide-field">Description<textarea className="field" name="description" rows="2" defaultValue={editing?.description} /></label>
                    <label className="checkbox-label"><input type="checkbox" name="inStock" defaultChecked={editing?.inStock !== false} /> Available to order</label>
                    <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save item"}</button>
                </form>
            </section>}

            <section className="panel admin-list">
                <div className="admin-tools">
                    <label className="search-field"><span aria-hidden="true">⌕</span><input placeholder="Search items" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search items" /></label>
                    <select className="field" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} aria-label="Filter by category"><option value="All">All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select>
                </div>
                {loading ? <div className="empty-state">Loading menu...</div> : filteredProducts.length === 0 ? <div className="empty-state">No items found.</div> : (
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead><tr><th>Item</th><th>Category</th><th>Price</th><th>Availability</th><th>Actions</th></tr></thead>
                            <tbody>{filteredProducts.map((product) => (
                                <tr key={product._id}>
                                    <td><div className="admin-item"><ProductImage product={product} className="admin-thumbnail" /><strong>{product.name}</strong></div></td>
                                    <td>{product.category || "Uncategorized"}</td>
                                    <td>{formatPrice(product.price)}</td>
                                    <td><span className={`status-badge ${product.inStock === false ? "rejected" : "completed"}`}>{product.inStock === false ? "Unavailable" : "Available"}</span></td>
                                    <td><div className="row-actions"><button className="btn btn-secondary btn-small" onClick={() => {setEditing(product); setShowForm(true); window.scrollTo({top: 0, behavior: "smooth"})}}>Edit</button><button className="btn btn-danger btn-small" disabled={deleting === product._id} onClick={() => removeProduct(product)}>Delete</button></div></td>
                                </tr>
                            ))}</tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    )
}
