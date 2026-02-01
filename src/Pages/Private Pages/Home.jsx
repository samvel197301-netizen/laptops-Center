import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { fetchProducts } from "../../Toolkit/Slices/ProductSlice.js";
import { Laptop, Monitor, Mouse, Keyboard } from "lucide-react";

const categories = [
    { key: "Laptop", label: "Laptop", icon: Laptop, color: "from-blue-500 to-blue-600", bgColor: "bg-blue-50" },
    { key: "Pc", label: "PC", icon: Monitor, color: "from-purple-500 to-purple-600", bgColor: "bg-purple-50" },
    { key: "Mouse", label: "Mouse", icon: Mouse, color: "from-green-500 to-green-600", bgColor: "bg-green-50" },
    { key: "Keyboard", label: "Keyboard", icon: Keyboard, color: "from-orange-500 to-orange-600", bgColor: "bg-orange-50" }
];

const Home = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const {
        products,
        error: prodError,
        loading: prodLoading,
    } = useSelector(state => state.products);

    useEffect(() => {
        dispatch(fetchProducts());
    }, [dispatch]);

    if (prodLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-700 to-purple-700 text-white py-16 md:py-24 px-4">
                <div className="max-w-7xl mx-auto relative z-10">
                    <div className="text-center animate-fade-in">
                        <h1 className="text-4xl md:text-6xl font-bold mb-4 drop-shadow-lg">
                            Welcome to Laptops Center
                        </h1>
                        <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-2xl mx-auto">
                            Discover the latest technology and premium devices for your needs
                        </p>
                        <button
                            onClick={() => navigate("/products")}
                            className="bg-white text-blue-600 px-8 py-3 rounded-full font-semibold text-lg hover:bg-blue-50 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                        >
                            Explore Products
                        </button>
                    </div>
                </div>
                <div className="absolute top-0 left-0 w-full h-full opacity-10">
                    <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-300 rounded-full blur-3xl"></div>
                </div>
            </section>

            {/* Categories Section */}
            <section className="max-w-7xl mx-auto px-4 py-12 md:py-16">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                        Shop by Category
                    </h2>
                    <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                        Browse our wide selection of products organized by category
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                    {categories.map((cat, index) => {
                        const filteredProducts = products.filter(p => p.category === cat.key);
                        const IconComponent = cat.icon;

                        return (
                            <div
                                key={cat.key}
                                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 animate-fade-in"
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                {/* Category Header */}
                                <div className={`bg-gradient-to-r ${cat.color} p-6 md:p-8 text-white`}>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
                                            <IconComponent className="w-8 h-8 md:w-10 md:h-10" />
                                        </div>
                                        <div>
                                            <h3 className="text-2xl md:text-3xl font-bold">{cat.label}</h3>
                                            <p className="text-blue-100 text-sm md:text-base">
                                                {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Products Grid */}
                                <div className={`p-6 md:p-8 ${cat.bgColor} min-h-[200px]`}>
                                    {filteredProducts?.length > 0 ? (
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {filteredProducts.slice(0, 6).map((product) => (
                                                <div
                                                    key={product.id}
                                                    onClick={() => navigate(`/products/${product.id}`)}
                                                    className="bg-white rounded-xl p-3 md:p-4 shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-2 group border border-gray-100"
                                                >
                                                    <div className="relative w-full h-32 md:h-40 mb-3 rounded-lg overflow-hidden bg-gray-100">
                                                        {product.images?.[0] ? (
                                                            <img
                                                                src={product.images[0]}
                                                                alt={product.name}
                                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                                <IconComponent className="w-12 h-12" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <h4 className="font-semibold text-sm md:text-base text-gray-800 mb-1 line-clamp-2 group-hover:text-blue-600 transition-colors">
                                                        {product.name}
                                                    </h4>
                                                    <p className="text-lg md:text-xl font-bold text-blue-600">
                                                        ${product.price}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                                            <IconComponent className="w-16 h-16 mb-4 opacity-50" />
                                            <p className="text-lg">No products found in this category</p>
                                        </div>
                                    )}
                                    
                                    {filteredProducts.length > 6 && (
                                        <div className="mt-6 text-center">
                                            <button
                                                onClick={() => navigate(`/products?category=${cat.key}`)}
                                                className="text-blue-600 font-semibold hover:text-blue-700 transition-colors text-sm md:text-base"
                                            >
                                                View All {filteredProducts.length} Products →
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Featured Products Section */}
            {products.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 py-12 md:py-16 bg-white">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                            Featured Products
                        </h2>
                        <p className="text-gray-600 text-lg">
                            Check out our most popular items
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {products.slice(0, 8).map((product, index) => (
                            <div
                                key={product.id}
                                onClick={() => navigate(`/products/${product.id}`)}
                                className="bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-2 border border-gray-100 overflow-hidden group animate-fade-in"
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                <div className="relative w-full h-48 md:h-56 overflow-hidden bg-gray-100">
                                    {product.images?.[0] ? (
                                        <img
                                            src={product.images[0]}
                                            alt={product.name}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                                            <Laptop className="w-16 h-16" />
                                        </div>
                                    )}
                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-blue-600 font-bold shadow-lg">
                                        ${product.price}
                                    </div>
                                </div>
                                <div className="p-4 md:p-5">
                                    <h3 className="font-semibold text-lg text-gray-800 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                                        {product.name}
                                    </h3>
                                    {product.specs && (
                                        <p className="text-sm text-gray-600 line-clamp-2">
                                            {product.specs.substring(0, 80)}...
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {products.length > 8 && (
                        <div className="text-center mt-12">
                            <button
                                onClick={() => navigate("/products")}
                                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-full font-semibold text-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                            >
                                View All Products
                            </button>
                        </div>
                    )}
                </section>
            )}
        </div>
    );
};

export default Home;
