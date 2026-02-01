import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    fetchProducts,
    deleteProduct,
    returnProduct,
    registerProduct,
    updateProduct,
    hardDeleteProduct,
    fetchCategories,
    addCategory,
} from "../../Toolkit/Slices/ProductSlice.js";
import { FaTrash, FaUndo, FaPlus, FaMinus, FaEdit, FaTimes, FaImage, } from "react-icons/fa";
import { AiOutlineLike, AiOutlineDislike  } from "react-icons/ai";
import {
    productNameValidation,
    productPriceValidation,
    productSpecsValidation,
} from "../../Utils/Validations.js";
import InputNewProd from "../../Components/UI/InputNewProd.jsx";
import ImageUploading from "react-images-uploading";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import {notify} from "../../Components/UI/notify.jsx";

const ProductsControl = () => {
    const dispatch = useDispatch();
    const { products, deletedProducts, categories, loading, error } =
        useSelector((state) => state.products);

    const [images, setImages] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isValid },
    } = useForm({ mode: "onChange" });

    const maxNumber = 10;

    useEffect(() => {
        dispatch(fetchProducts());
        dispatch(fetchCategories());
    }, [dispatch]);

    const handleAddCategory = async ({ newCategory }) => {
        if (!newCategory?.trim()) {
            notify("Category name is required", "red");
            return;
        }

        try {
            await dispatch(addCategory({ name: newCategory })).unwrap();
            reset({ newCategory: "" });
        } catch (err) {
            notify(err.message || "Failed to add category", "red");
        }
    };

    const handleAddProduct = async (data) => {
        const { newProdName, price, specs, category } = data;

        if (!newProdName || !price || !category || images.length === 0) {
            notify("Fill all fields and upload at least one image", "red");
            return;
        }

        setUploading(true);
        let productId = null;

        try {
            const created = await dispatch(
                registerProduct({
                    newProdName,
                    price: Number(price),
                    specs,
                    category,
                    images: [],
                })
            ).unwrap();

            productId = created.id;

            const formData = new FormData();
            images.forEach((img) => img.file && formData.append("images", img.file));
            formData.append("productId", productId);

            const res = await fetch("http://localhost:4000/api/upload-images", {
                method: "POST",
                body: formData,
            });

            if (!res.ok) throw new Error("Image upload failed");

            const uploaded = await res.json();

            await dispatch(
                updateProduct({
                    id: productId,
                    data: { images: uploaded.images },
                })
            ).unwrap();

            reset();
            setImages([]);
            setShowForm(false);
            dispatch(fetchProducts());
        } catch (err) {
            notify(err.message || "Failed to add product", "red");
            if (productId) dispatch(deleteProduct(productId));
        } finally {
            setUploading(false);
        }
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();

        try {
            await dispatch(
                updateProduct({
                    id: editingProduct.id,
                    data: {
                        name: editingProduct.name,
                        price: Number(editingProduct.price),
                        specs: editingProduct.specs,
                        category: editingProduct.category,
                    },
                })
            ).unwrap();

            notify("Product updated", "green");
            setEditingProduct(null);
        } catch (err) {
            notify(err.message || "Update failed", "red");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="max-w-7xl mx-auto p-6">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-gray-800 mb-2">
                        Products Dashboard
                    </h1>
                    <p className="text-gray-600">Manage your inventory</p>
                </div>

                {error && (
                    <div className="mb-4 bg-red-100 border border-red-400 p-3 rounded">
                        <p className="text-red-700">{error}</p>
                    </div>
                )}

                {(loading || uploading) && (
                    <div className="flex justify-center items-center mb-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <span className="ml-2 text-gray-600">
                            {uploading ? "Uploading..." : "Loading..."}
                        </span>
                    </div>
                )}

                <div className="bg-white rounded-lg shadow p-4 mb-6 border border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-800 mb-3">
                        Categories
                    </h2>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1">
                            <div className="flex flex-wrap gap-2">
                                {categories.map((c) => (
                                    <span
                                        key={c.id}
                                        className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium"
                                    >
                                        {c.name}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <form onSubmit={handleSubmit(handleAddCategory)} className="flex gap-2">
                            <select
                                {...register("newCategory")}
                                className="px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none bg-white"
                            >
                                <optgroup label="Electronics">
                                    <option value="PC">PC</option>
                                    <option value="Laptops">Laptops</option>
                                    <option value="Mouse">Mouse</option>
                                    <option value="Keyboards">Keyboards</option>
                                    <option value="Monitors">Monitors</option>
                                    <option value="Headphones">Headphones</option>
                                    <option value="Speakers">Speakers</option>
                                    <option value="Webcams">Webcams</option>
                                    <option value="Microphones">Microphones</option>
                                </optgroup>
                            </select>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 transition-colors"
                            >
                                Add
                            </button>
                        </form>
                    </div>
                </div>

                <button
                    onClick={() => setShowForm(!showForm)}
                    className="mb-6 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 transition-colors"
                >
                    {showForm ? <FaMinus /> : <FaPlus />}
                    {showForm ? "Hide Form" : "Add New Product"}
                </button>

                {showForm && (
                    <div className="bg-white rounded-lg shadow p-6 mb-8 border border-gray-200">
                        <h3 className="text-xl font-semibold text-gray-800 mb-4">Create New Product</h3>
                        <form onSubmit={handleSubmit(handleAddProduct)} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Category
                                </label>
                                <select
                                    {...register("category", { required: true })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none bg-white"
                                >
                                    <option value="">Select category</option>
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.name}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <InputNewProd
                                register={register}
                                name="newProdName"
                                placeholder="Product Name"
                                validation={productNameValidation}
                                error={errors.newProdName?.message}
                            />

                            <InputNewProd
                                register={register}
                                name="price"
                                placeholder="Price (USD)"
                                validation={productPriceValidation}
                                error={errors.price?.message}
                            />

                            <InputNewProd
                                register={register}
                                name="specs"
                                placeholder="Product Specifications"
                                validation={productSpecsValidation}
                            />

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Product Images
                                </label>
                                <ImageUploading
                                    multiple
                                    value={images}
                                    onChange={setImages}
                                    maxNumber={maxNumber}
                                >
                                    {({ imageList, onImageUpload, onImageRemove }) => (
                                        <div className="space-y-3">
                                            <button
                                                type="button"
                                                onClick={onImageUpload}
                                                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded font-medium hover:bg-gray-200 transition-colors border border-gray-300"
                                            >
                                                <FaImage />
                                                Upload Images ({images.length}/{maxNumber})
                                            </button>
                                            {imageList.length > 0 && (
                                                <div className="grid grid-cols-4 gap-2">
                                                    {imageList.map((image, index) => (
                                                        <div key={index} className="relative group">
                                                            <img
                                                                src={image.dataURL}
                                                                alt={`upload-${index}`}
                                                                className="w-full h-20 object-cover rounded border border-gray-300"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => onImageRemove(index)}
                                                                className="absolute -top-1 -right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                            >
                                                                <FaTimes size={10} />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </ImageUploading>
                            </div>

                            <button
                                type="submit"
                                disabled={!isValid}
                                className="w-full py-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Save Product
                            </button>
                        </form>
                    </div>
                )}

                <div className="mb-10">
                    <h2 className="text-2xl font-semibold text-gray-800 mb-4">Active Products</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {products.map((p) => (
                            <div
                                key={p.id}
                                className="bg-white rounded-lg shadow hover:shadow-md transition-shadow border border-gray-200"
                            >
                                <div className="p-4">
                                    {p.images && p.images.length > 0 ? (
                                        <img src={p.images[0]} alt="" />
                                    ) : (
                                        <img src="/uploadedImages/Products/noImage.png" alt="" />
                                    )}

                                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                                        {p.name}
                                    </h3>
                                    <p className="text-xl font-bold text-green-600 mb-3">
                                        ${Number(p.price).toFixed(2)}
                                    </p>

                                    <div className="flex gap-4 mb-3 text-sm text-gray-600">
                                       <span className="flex items-center gap-1">
                                        <AiOutlineLike /> {p.likes?.length || 0}
                                        </span>
                                        <span className="flex items-center gap-1">
                                       <AiOutlineDislike /> {p.dislikes?.length || 0}
                                      </span>
                                    </div>


                                    {p.category && (
                                        <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm mb-3">
                                            {p.category}
                                        </span>
                                    )}

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setEditingProduct(p)}
                                            className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-blue-50 text-blue-600 rounded font-medium hover:bg-blue-100 transition-colors"
                                        >
                                            <FaEdit /> Edit
                                        </button>
                                        <button
                                            onClick={() => dispatch(deleteProduct(p.id))}
                                            className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-red-50 text-red-600 rounded font-medium hover:bg-red-100 transition-colors"
                                        >
                                            <FaTrash /> Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {editingProduct && (
                    <div className="fixed inset-0 backdrop-blur-2xl bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex justify-between items-center">
                                <h3 className="text-xl font-semibold text-gray-800">Edit Product</h3>
                                <button
                                    onClick={() => setEditingProduct(null)}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <FaTimes size={20} />
                                </button>
                            </div>
                            <form onSubmit={handleEditSubmit} className="p-4 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Product Name
                                    </label>
                                    <input
                                        value={editingProduct.name}
                                        onChange={(e) =>
                                            setEditingProduct({ ...editingProduct, name: e.target.value })
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Price
                                    </label>
                                    <input
                                        type="number"
                                        value={editingProduct.price}
                                        onChange={(e) =>
                                            setEditingProduct({ ...editingProduct, price: e.target.value })
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Specifications
                                    </label>
                                    <textarea
                                        value={editingProduct.specs || ""}
                                        onChange={(e) =>
                                            setEditingProduct({ ...editingProduct, specs: e.target.value })
                                        }
                                        rows="4"
                                        className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Category
                                    </label>
                                    <select
                                        value={editingProduct.category}
                                        onChange={(e) =>
                                            setEditingProduct({ ...editingProduct, category: e.target.value })
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded focus:border-blue-500 focus:outline-none bg-white"
                                    >
                                        {categories.map((c) => (
                                            <option key={c.id} value={c.name}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <Swiper
                                    modules={[Navigation, Pagination]}
                                    navigation
                                    pagination
                                    slidesPerView={1}
                                >
                                    {editingProduct.images &&
                                    editingProduct.images.length > 0
                                        ? editingProduct.images.map((img, i) => (
                                            <SwiperSlide key={i}>
                                                <img
                                                    src={img}
                                                    alt={editingProduct.name}
                                                    className="w-full rounded-xl object-cover"
                                                />
                                                <button
                                                    className="absolute top-2 right-2"
                                                    type="button"
                                                >
                                                    X
                                                </button>
                                            </SwiperSlide>
                                        ))
                                        : null}
                                </Swiper>

                                <div className="flex gap-2 pt-3">
                                    <button
                                        type="button"
                                        onClick={() => setEditingProduct(null)}
                                        className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded font-medium hover:bg-gray-200 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 transition-colors"
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {deletedProducts.length > 0 && (
                    <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">
                            Deleted Products
                        </h2>
                        <div className="space-y-2">
                            {deletedProducts.map((p) => (
                                <div
                                    key={p.id}
                                    className="flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-200"
                                >
                                    <span className="font-medium text-gray-700">{p.name}</span>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => dispatch(returnProduct(p.id))}
                                            className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors flex items-center gap-1"
                                        >
                                            <FaUndo /> Restore
                                        </button>
                                        <button
                                            onClick={() => dispatch(hardDeleteProduct(p.id))}
                                            className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors flex items-center gap-1"
                                        >
                                            <FaTrash /> Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductsControl;
