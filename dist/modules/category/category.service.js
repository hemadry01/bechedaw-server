import { categoryCollection } from "./category.model.js";
import categoryController from "./category.controller.js";
import { ObjectId } from "mongodb";
const loadAllCategory = async (query) => {
    const [data, total] = await Promise.all([
        categoryCollection
            .find()
            .sort({ _id: 1 })
            .skip(query.skip)
            .limit(query.limit)
            .toArray(),
        categoryCollection.countDocuments(),
    ]);
    const totalPages = Math.ceil(total / query.limit);
    return {
        data,
        meta: {
            page: query.page,
            limit: query.limit,
            total,
            totalPages,
            hasNextPage: query.page < totalPages,
            hasPrevPage: query.page > 1,
        },
    };
};
const createCategory = async (payload) => {
    const result = await categoryCollection.insertOne(payload);
    return {
        ...payload,
    };
};
const singleCategory = async (id) => {
    const result = await categoryCollection.findOne({
        _id: new ObjectId(id),
    });
    return result;
};
const updateCategory = async (id, payload) => {
    const result = await categoryCollection.updateOne({ _id: new ObjectId(id) }, { $set: payload });
    return result;
};
const deleteCategory = async (id) => {
    const result = await categoryCollection.deleteOne({
        _id: new ObjectId(id),
    });
    return result;
};
const updateCategoryStatus = async (id, isActive) => {
    const result = await categoryCollection.updateOne({ _id: new ObjectId(id) }, { $set: { isActive } });
    return result;
};
export default {
    loadAllCategory,
    createCategory,
    singleCategory,
    updateCategory,
    deleteCategory,
    updateCategoryStatus
};
