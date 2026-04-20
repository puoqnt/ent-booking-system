import { useState, useEffect } from "react";
import { Form, message } from "antd";
import { categoryService } from "@/services/medicine.service";
import { Category, CategoryFormValues } from "@/types/medicine";

export const useCategoryAdmin = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [form] = Form.useForm();
  const [searchQ, setSearchQ] = useState("");

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await categoryService.getAll();
      if (res.success) {
        setCategories(res.data);
      }
    } catch (error: unknown) {
      const err = error as any;
      message.error(err.response?.data?.message || "Không thể tải danh mục");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      form.setFieldsValue({
        name: category.name,
        description: category.description,
      });
    } else {
      setEditingCategory(null);
      form.resetFields();
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
    form.resetFields();
  };

  const handleFinish = async (values: CategoryFormValues) => {
    try {
      if (editingCategory) {
        await categoryService.update(editingCategory.id, values);
        message.success("Cập nhật danh mục thành công");
      } else {
        await categoryService.create(values);
        message.success("Thêm danh mục mới thành công");
      }
      closeModal();
      fetchCategories();
    } catch (error: unknown) {
      const err = error as any;
      message.error(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await categoryService.delete(id);
      message.success("Xóa danh mục thành công");
      fetchCategories();
    } catch (error: unknown) {
      const err = error as any;
      message.error(err.response?.data?.message || "Không thể xóa danh mục này");
    }
  };

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQ.toLowerCase())
  );

  return {
    categories: filteredCategories,
    loading,
    isModalOpen,
    editingCategory,
    form,
    searchQ,
    setSearchQ,
    handleOpenModal,
    closeModal,
    handleFinish,
    handleDelete,
    refresh: fetchCategories,
  };
};
