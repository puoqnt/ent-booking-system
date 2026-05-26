import { useState, useEffect, useCallback } from "react";
import { Form, message } from "antd";
import { medicalServiceApi } from "@/services/medical-service.service";
import { MedicalServiceResponse } from "@/types/medical-record";

export const useMedicalServiceAdmin = () => {
  const [services, setServices] = useState<MedicalServiceResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<MedicalServiceResponse | null>(null);
  const [form] = Form.useForm();
  const [searchQ, setSearchQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const isActiveParam =
        statusFilter === "active"
          ? true
          : statusFilter === "inactive"
          ? false
          : undefined;

      const res = await medicalServiceApi.getAll({
        name: searchQ || undefined,
        isActive: isActiveParam,
      });

      if (res.success) {
        setServices(res.data);
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err?.response?.data?.message || "Không thể tải danh sách dịch vụ");
    } finally {
      setLoading(false);
    }
  }, [searchQ, statusFilter]);

  // Debounce API calls when searching
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchServices();
    }, 500);

    return () => clearTimeout(timer);
  }, [fetchServices]);

  const handleSearchSubmit = () => {
    fetchServices();
  };

  const handleOpenModal = (service?: MedicalServiceResponse) => {
    if (service) {
      setEditingService(service);
      form.setFieldsValue({
        name: service.name,
        price: service.price,
        description: service.description,
        isActive: service.isActive,
      });
    } else {
      setEditingService(null);
      form.resetFields();
      form.setFieldsValue({ isActive: true }); // Default to active on creation
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingService(null);
    form.resetFields();
  };

  const handleFinish = async (values: {
    name: string;
    price: number;
    description?: string;
    isActive?: boolean;
  }) => {
    try {
      if (editingService) {
        await medicalServiceApi.update(editingService.id, values);
        message.success("Cập nhật thông tin dịch vụ khám thành công");
      } else {
        await medicalServiceApi.create(values);
        message.success("Thêm dịch vụ khám mới thành công");
      }
      closeModal();
      fetchServices();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err?.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await medicalServiceApi.delete(id);
      if (res.success && res.data && res.data.isActive === false) {
        message.warning("Dịch vụ đã từng được sử dụng nên hệ thống chuyển sang trạng thái Vô hiệu hóa.");
      } else {
        message.success("Xóa dịch vụ khám thành công");
      }
      fetchServices();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err?.response?.data?.message || "Không thể xóa dịch vụ này");
    }
  };

  const handleToggleStatus = async (service: MedicalServiceResponse) => {
    try {
      await medicalServiceApi.update(service.id, { isActive: !service.isActive });
      message.success(`${service.isActive ? "Vô hiệu hóa" : "Kích hoạt"} dịch vụ thành công`);
      fetchServices();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err?.response?.data?.message || "Không thể thay đổi trạng thái dịch vụ");
    }
  };

  return {
    services,
    loading,
    isModalOpen,
    editingService,
    form,
    searchQ,
    setSearchQ,
    statusFilter,
    setStatusFilter,
    handleOpenModal,
    closeModal,
    handleFinish,
    handleDelete,
    handleToggleStatus,
    handleSearchSubmit,
    refresh: fetchServices,
  };
};
