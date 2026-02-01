import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import { AiOutlineLike } from "react-icons/ai";
import { AiOutlineDislike } from "react-icons/ai";


import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import {
    fetchProducts,
    likeProduct,
    dislikeProduct,
} from "../../Toolkit/Slices/ProductSlice.js";


const ProductItemPage = () => {
    const { id } = useParams();
    const { products, loading } = useSelector(state => state.products);
    const dispatch = useDispatch();

    const product = products.find(p => p.id === id);
    const token = localStorage.getItem("token");

    useEffect(() => {
        dispatch(fetchProducts());
    }, [dispatch]);

    if (loading) {
        return <div>LOADING....</div>;
    }

    if (!product) {
        return (
            <div className="p-10 text-center text-gray-500 text-xl">
                Product not found...
            </div>
        );
    }

    const isLiked = product.likes?.includes(token) || false;

    return (
        <div className="max-w-xl mx-auto p-6">
            <div className="mb-6">
                {product.images?.length ? (
                    <Swiper
                        modules={[Navigation, Pagination]}
                        navigation
                        pagination
                        slidesPerView={1}
                    >
                        {product.images.map((img, i) => (
                            <SwiperSlide key={i}>
                                <img
                                    src={img}
                                    alt={product.name}
                                    className="w-full rounded-xl object-cover"
                                />
                            </SwiperSlide>
                        ))}
                    </Swiper>
                ) : (
                    <div className="bg-gray-200 w-full h-64 flex items-center justify-center rounded-xl">
                        <span className="text-gray-500">No Image</span>
                    </div>
                )}
            </div>

            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>

            <p className="text-2xl text-blue-600 font-semibold mb-4">
                ${product.price}
            </p>

            <div className="flex items-center gap-6 mt-4">
                <div className="flex items-center gap-2 cursor-pointer">
                    <AiOutlineLike
                        size={35}
                        color={isLiked ? "red" : "gray"}
                        onClick={() =>
                            dispatch(
                                likeProduct({
                                    productId: product.id,
                                    username: token,
                                })
                            )
                        }
                    />
                    <span className="text-lg">
      {product.likes?.length || 0}
                    </span>
                </div>

                <div className="flex items-center gap-2 cursor-pointer">
    <span
        className="text-3xl"
        onClick={() =>
            dispatch(
                dislikeProduct({
                    productId: product.id,
                    username: token,
                })
            )
        }
    >
      <AiOutlineDislike/>
    </span>
                    <span className="text-lg">
      {product.dislikes?.length || 0}
    </span>
                </div>
            </div>


            {product.specs && (
                <div className="bg-gray-50 p-4 rounded-xl mt-4">
                    <h2 className="font-semibold text-gray-700 mb-2">
                        Specifications
                    </h2>
                    <p className="text-gray-700 whitespace-pre-wrap">
                        {product.specs}
                    </p>
                </div>
            )}
        </div>
    );
};

export default ProductItemPage;
