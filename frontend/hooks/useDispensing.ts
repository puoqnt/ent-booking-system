import { useEffect, useState, useCallback, useMemo } from "react";
import { medicalRecordApi } from "@/services/medical-record.service";
import { MedicalRecordResponse } from "@/types/medical-record";
import dayjs from "dayjs";
import { message } from "antd";

export function useDispensing(isDispensed: boolean = false) {
  const [records, setRecords] = useState<MedicalRecordResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState<string>(dayjs().format("YYYY-MM-DD"));
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecordResponse | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const fetchWaitingRecords = useCallback(async () => {
    setLoading(true);
    try {
      const res = await medicalRecordApi.findAll({ 
        isDispensed,
        date: dateFilter === "all" ? undefined : dateFilter 
      });
      setRecords(res);
    } catch (error) {
      console.error("Fetch waiting records error:", error);
      message.error("Không thể tải danh sách chờ cấp thuốc");
    } finally {
      setLoading(false);
    }
  }, [dateFilter]);

  useEffect(() => {
    fetchWaitingRecords();
  }, [fetchWaitingRecords]);

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      const patientName = rec.appointment?.patient?.fullName?.toLowerCase() || "";
      const patientPhone = rec.appointment?.patient?.phone || "";
      const recordCode = rec.recordCode?.toLowerCase() || "";
      return patientName.includes(term) || patientPhone.includes(term) || recordCode.includes(term);
    });
  }, [records, searchTerm]);

  const handleConfirmDispense = async (recordId: string) => {
    setIsConfirming(true);
    try {
      await medicalRecordApi.dispense(recordId);
      message.success("Đã xác nhận cấp thuốc thành công");
      setSelectedRecord(null);
      fetchWaitingRecords();
    } catch (error) {
      console.error("Dispense error:", error);
      message.error("Có lỗi xảy ra khi xác nhận cấp thuốc");
    } finally {
      setIsConfirming(false);
    }
  };

  return {
    records,
    loading,
    searchTerm,
    setSearchTerm,
    dateFilter,
    setDateFilter,
    selectedRecord,
    setSelectedRecord,
    isConfirming,
    filteredRecords,
    handleConfirmDispense,
    refreshList: fetchWaitingRecords,
  };
}
