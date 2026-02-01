import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api.js";
import { notify } from "../../Components/UI/notify.jsx";

export const fetchProducts = createAsyncThunk(
    "products/fetchProducts",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("/products");
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);

export const likeProduct = createAsyncThunk(
    "products/likeProduct",
    async ({ productId, username }, { getState, rejectWithValue }) => {
        try {
            const { products } = getState().products;
            const product = products.find(p => p.id === productId);

            if (!product) return rejectWithValue("Product not found");

            const hasLiked = product.likes?.includes(username);
            const hasDisliked = product.dislikes?.includes(username);

            const updatedLikes = hasLiked
                ? product.likes.filter(u => u !== username)
                : [...(product.likes || []), username];

            const updatedDislikes = hasDisliked
                ? product.dislikes.filter(u => u !== username)
                : product.dislikes || [];

            const res = await api.patch(`/products/${productId}`, {
                likes: updatedLikes,
                dislikes: updatedDislikes,
            });

            return res.data;
        } catch (err) {
            const message = err.message || "Failed to like product";
            notify(message, "red");
            return rejectWithValue(message);
        }
    }
);

export const dislikeProduct = createAsyncThunk(
    "products/dislikeProduct",
    async ({ productId, username }, { getState, rejectWithValue }) => {
        try {
            const { products } = getState().products;
            const product = products.find(p => p.id === productId);

            if (!product) return rejectWithValue("Product not found");

            const hasDisliked = product.dislikes?.includes(username);
            const hasLiked = product.likes?.includes(username);

            const updatedDislikes = hasDisliked
                ? product.dislikes.filter(u => u !== username)
                : [...(product.dislikes || []), username];

            const updatedLikes = hasLiked
                ? product.likes.filter(u => u !== username)
                : product.likes || [];

            const res = await api.patch(`/products/${productId}`, {
                likes: updatedLikes,
                dislikes: updatedDislikes,
            });

            return res.data;
        } catch (err) {
            const message = err.message || "Failed to dislike product";
            notify(message, "red");
            return rejectWithValue(message);
        }
    }
);

export const registerProduct = createAsyncThunk(
    "products/registerProduct",
    async ({ newProdName, price, category, specs, images = [] }, { rejectWithValue }) => {
        try {
            const response = await api.post("/products", {
                name: newProdName,
                price,
                specs: specs || null,
                images,
                category,
                isDeleted: false,
                likes: [],
                dislikes: [],
            });

            notify("Product registered successfully", "green");
            return response.data;
        } catch (err) {
            const message = err.message || "Registration failed";
            notify(message, "red");
            return rejectWithValue(message);
        }
    }
);

export const deleteProduct = createAsyncThunk(
    "products/deleteProduct",
    async (id, { rejectWithValue }) => {
        try {
            await api.patch(`/products/${id}`, { isDeleted: true });
            return id;
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const hardDeleteProduct = createAsyncThunk(
    "products/hardDeleteProduct",
    async (id, { rejectWithValue }) => {
        try {
            await api.delete(`/products/${id}`);
            return id;
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const returnProduct = createAsyncThunk(
    "products/returnProduct",
    async (id, { rejectWithValue }) => {
        try {
            const res = await api.patch(`/products/${id}`, { isDeleted: false });
            return res.data;
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const updateProduct = createAsyncThunk(
    "products/updateProduct",
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const res = await api.patch(`/products/${id}`, data);
            return res.data;
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);


export const fetchCategories = createAsyncThunk(
    "products/fetchCategories",
    async (_, { rejectWithValue }) => {
        try {
            const res = await api.get("/categories");
            return res.data;
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const addCategory = createAsyncThunk(
    "products/addCategory",
    async ({ name }, { rejectWithValue }) => {
        try {
            const res = await api.post("/categories", { name });
            notify("Category added", "green");
            return res.data;
        } catch (err) {
            notify("Failed to add category", "red");
            return rejectWithValue(err.message);
        }
    }
);

const productsSlice = createSlice({
    name: "products",
    initialState: {
        products: [],
        deletedProducts: [],
        categories: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.loading = false;
                const all = action.payload || [];
                state.products = all.filter(p => !p.isDeleted);
                state.deletedProducts = all.filter(p => p.isDeleted);
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(registerProduct.fulfilled, (state, action) => {
                state.products.push(action.payload);
            })

            .addCase(updateProduct.fulfilled, (state, action) => {
                state.products = state.products.map(p =>
                    p.id === action.payload.id ? action.payload : p
                );
            })

            .addCase(likeProduct.fulfilled, (state, action) => {
                const index = state.products.findIndex(p => p.id === action.payload.id);
                if (index !== -1) state.products[index] = action.payload;
            })

            .addCase(dislikeProduct.fulfilled, (state, action) => {
                const index = state.products.findIndex(p => p.id === action.payload.id);
                if (index !== -1) state.products[index] = action.payload;
            })

            .addCase(deleteProduct.fulfilled, (state, action) => {
                const index = state.products.findIndex(p => p.id === action.payload);
                if (index !== -1) {
                    const [deleted] = state.products.splice(index, 1);
                    deleted.isDeleted = true;
                    state.deletedProducts.push(deleted);
                }
            })

            .addCase(returnProduct.fulfilled, (state, action) => {
                const index = state.deletedProducts.findIndex(p => p.id === action.payload.id);
                if (index !== -1) {
                    state.deletedProducts.splice(index, 1);
                    action.payload.isDeleted = false;
                    state.products.push(action.payload);
                }
            })

            .addCase(hardDeleteProduct.fulfilled, (state, action) => {
                state.deletedProducts = state.deletedProducts.filter(
                    p => p.id !== action.payload
                );
            })

            .addCase(fetchCategories.fulfilled, (state, action) => {
                state.categories = action.payload;
            })
            .addCase(addCategory.fulfilled, (state, action) => {
                state.categories.push(action.payload);
            });
    },
});

export default productsSlice.reducer;
