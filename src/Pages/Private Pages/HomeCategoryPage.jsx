import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useEffect } from "react";
import { fetchProducts } from "../../Toolkit/Slices/ProductSlice";

const HomeCategoryPage = () => {
    const { category } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { products, loading } = useSelector(s => s.products);

    useEffect(() => {
        if (!products.length) {
            dispatch(fetchProducts());
        }
    }, [dispatch, products.length]);

    const filteredProducts = products.filter(
        p => p.category?.toLowerCase() === category.toLowerCase()
    );

    if (loading) {
        return <p className="text-center text-gray-500">Loading...</p>;
    }

    return (
        <>
            <h1 className="text-3xl font-bold mb-8 capitalize text-gray-800">
                {category}s
            </h1>

            {filteredProducts.length === 0 ? (
                <p className="text-gray-500 italic">No products found.</p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredProducts.map(product => (
                        <div
                            key={product.id}
                            onClick={() => navigate(`/products/${product.id}`)}
                            className="group bg-white rounded-2xl border shadow-sm
              hover:shadow-xl transition cursor-pointer overflow-hidden"
                        >
                            <div className="h-44 bg-gray-100 flex items-center justify-center overflow-hidden">
                                {product.images?.[0] ? (
                                    <img
                                        src={product.images[0]}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition"
                                    />
                                ) : (
                                    <span className="text-gray-400">No Image</span>
                                )}
                            </div>

                            <div className="p-5">
                                <h3 className="font-semibold text-lg truncate text-gray-800">
                                    {product.name}
                                </h3>
                                <p className="text-blue-600 font-bold text-xl mt-1">
                                    ${product.price}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </>
    );
};

export default HomeCategoryPage;
