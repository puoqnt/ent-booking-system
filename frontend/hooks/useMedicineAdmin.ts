import { useState, useEffect, useCallback } from "react";
import { Form, message } from "antd";
import { medicineService, categoryService } from "@/services/medicine.service";
import { Category, Medicine, MedicineFormValues } from "@/types/medicine";

export const useMedicineAdmin = () => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [form] = Form.useForm();
  const [searchQ, setSearchQ] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [medRes, catRes] = await Promise.all([
        medicineService.getAll({ 
          name: searchQ || undefined, 
          categoryId: selectedCategory || undefined 
        }),
        categoryService.getAll(),
      ]);
      
      if (medRes.success) setMedicines(medRes.data);
      if (catRes.success) setCategories(catRes.data);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err?.response?.data?.message || "Không thể tải dữ liệu");
    } finally {
      setLoading(false);
    }
  }, [searchQ, selectedCategory]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 500);

    return () => clearTimeout(timer);
  }, [fetchData]);

  const handleSearchSubmit = () => {
    fetchData();
  };

  const handleOpenModal = (medicine?: Medicine) => {
    if (medicine) {
      setEditingMedicine(medicine);
      form.setFieldsValue(medicine);
    } else {
      setEditingMedicine(null);
      form.resetFields();
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingMedicine(null);
    form.resetFields();
  };

  const handleFinish = async (values: MedicineFormValues) => {
    try {
      if (editingMedicine) {
        await medicineService.update(editingMedicine.id, values);
        message.success("Cập nhật thông tin thuốc thành công");
      } else {
        await medicineService.create(values);
        message.success("Thêm thuốc mới thành công");
      }
      closeModal();
      fetchData();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err?.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await medicineService.delete(id);
      message.success("Xóa thuốc thành công");
      fetchData();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err?.response?.data?.message || "Không thể xóa thuốc này");
    }
  };

  return {
    medicines,
    categories,
    loading,
    isModalOpen,
    editingMedicine,
    form,
    searchQ,
    setSearchQ,
    selectedCategory,
    setSelectedCategory,
    handleOpenModal,
    closeModal,
    handleFinish,
    handleDelete,
    handleSearchSubmit,
    refresh: fetchData,
  };
};
