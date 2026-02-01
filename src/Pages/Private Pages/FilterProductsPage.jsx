import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";

const FilterProductsPage = () => {
    const { products, categories, loading } = useSelector(
        (state) => state.products
    );

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    const filteredProducts = useMemo(() => {
        return products.filter((p) => {
            const matchSearch =
                p.name.toLowerCase().includes(search.toLowerCase());

            const matchCategory =
                !category || p.category === category;

            const matchMin =
                !minPrice || Number(p.price) >= Number(minPrice);

            const matchMax =
                !maxPrice || Number(p.price) <= Number(maxPrice);

            return matchSearch && matchCategory && matchMin && matchMax;
        });
    }, [products, search, category, minPrice, maxPrice]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="max-w-7xl mx-auto p-6">
                <h1 className="text-3xl font-bold mb-6 text-gray-800">
                    Filter Products
                </h1>

                <div className="bg-white rounded-lg shadow p-4 mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input
                        type="text"
                        placeholder="Search product..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="px-3 py-2 border rounded"
                    />

                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="px-3 py-2 border rounded bg-white"
                    >
                        <option value="">All Categories</option>
                        {categories.map((c) => (
                            <option key={c.id} value={c.name}>
                                {c.name}
                            </option>
                        ))}
                    </select>

                    <input
                        type="number"
                        placeholder="Min Price"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        className="px-3 py-2 border rounded"
                    />

                    <input
                        type="number"
                        placeholder="Max Price"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        className="px-3 py-2 border rounded"
                    />
                </div>

                {filteredProducts.length === 0 ? (
                    <p className="text-center text-gray-600">
                        No products found
                    </p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredProducts.map((p) => (
                            <div
                                key={p.id}
                                className="bg-white rounded-lg shadow border p-4"
                            >
                                <h3 className="text-lg font-semibold">
                                    {p.name}
                                </h3>
                                <p className="text-green-600 font-bold text-xl">
                                    ${Number(p.price).toFixed(2)}
                                </p>
                                {p.category && (
                                    <span className="inline-block mt-2 px-2 py-1 text-sm bg-blue-100 text-blue-700 rounded">
                                        {p.category}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FilterProductsPage;
