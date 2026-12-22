export const categoryOrder = [
    "Starters", "Breakfast", "Cold dishes / salads", "Khinkali", "Main dishes", "Pastry", "Soups", "Side dishes/sauces", "Dessert", "Hot drinks", "Beer", "Wine", "Chacha/vodka/tequila", "Cocktail", "Other alcohol", "Non-alcoholic beverages"
];

export function formatPrice(price) {
    return `${Number(price).toFixed(2)} ₾`;
}

export function getCategories(products) {
    const categories = [...new Set(products.map((product) => product.category || "Uncategorized"))];
    return [
        ...categoryOrder.filter((category) => categories.includes(category)),
        ...categories.filter((category) => !categoryOrder.includes(category))
    ];
}
