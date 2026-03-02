"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { DOCTORS } from "@/types/doctor";
import { SPECIALTIES } from "@/types/specialty";
import {
  Search,
  ArrowRight,
  CalendarPlus,
  LoaderCircle,
  X,
} from "lucide-react";
import { useDoctorFilterStore } from "@/store/doctor-filter.store";

// Doctor Card
function DoctorCard({ doctor }: { doctor: (typeof DOCTORS)[number] }) {
  return (
    <div className="flex flex-col bg-white rounded-md overflow-visible shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-300 w-full">
      {/* Image */}
      <div className="relative h-64 overflow-hidden rounded-t-md">
        <Image
          src={doctor.image}
          alt={doctor.name}
          fill
          className="object-cover object-top transition-transform duration-500 hover:scale-105"
        />
      </div>

      {/* Specialty badge */}
      <div className="flex justify-center -mt-4 z-10 relative">
        <span className="bg-blue-600 text-white text-sm font-semibold px-4 py-1.5 rounded-md shadow-md">
          {doctor.specialty.toUpperCase()}
        </span>
      </div>

      {/* Text */}
      <div className="flex flex-col items-center text-center px-4 pt-3 pb-0 gap-1">
        <h3 className="text-md font-bold text-gray-800">{doctor.name}</h3>
        <p className="text-xs text-blue-500">{doctor.specialty}</p>
      </div>

      {/* Buttons */}
      <div className="mt-3 border-t border-gray-400 p-4 flex gap-2">
        <Link
          href={doctor.href}
          className="group/btn flex-1 flex items-center justify-center gap-1 text-sm font-semibold text-gray-700 rounded-lg py-1.5 transition-colors duration-200"
        >
          Xem chi tiết
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-1" />
        </Link>
        <Link
          href="#"
          className="flex-1 flex items-center justify-center gap-1 text-sm font-semibold text-gray-700 border border-gray-400 rounded-lg py-1.5 hover:bg-teal-500 hover:text-white hover:border-teal-500 transition-all duration-200"
        >
          <CalendarPlus className="w-3.5 h-3.5" />
          Đặt lịch khám
        </Link>
      </div>
    </div>
  );
}

// Page
export default function DoctorPage() {
  const { search, selectedSpecialty, setSearch, setSelectedSpecialty } =
    useDoctorFilterStore();

  const inputRef = useRef<HTMLInputElement>(null);

  // Debounced value drives isLoading + showClear
  const debouncedSearch = useDebounce(search);
  const isLoading = search !== debouncedSearch && search !== "";
  const showClear = debouncedSearch !== "" && !isLoading;

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!val.startsWith(" ")) setSearch(val);
  };

  const handleClear = () => {
    setSearch("");
    inputRef.current?.focus();
  };

  const filtered = useMemo(() => {
    return DOCTORS.filter((d) => {
      const matchName = d.name
        .toLowerCase()
        .includes(debouncedSearch.toLowerCase());
      const matchSpec = selectedSpecialty
        ? d.specialty === selectedSpecialty
        : true;
      return matchName && matchSpec;
    });
  }, [debouncedSearch, selectedSpecialty]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Title + Filter */}
      <div className="bg-linear-to-r from-blue-900 to-cyan-700 text-white py-10 px-6">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold mb-1">Đội ngũ chuyên gia</h1>
          <p className="text-white/75 text-sm mb-6">
            Bệnh viện Tai Mũi Họng Trung Ương — đội ngũ bác sĩ chuyên khoa hàng
            đầu Việt Nam.
          </p>

          {/* Filter row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Tìm theo tên bác sĩ..."
                value={search}
                onChange={handleSearch}
                className="w-full pl-9 pr-9 py-2.5 rounded-lg text-sm text-gray-800 bg-white outline-none focus:ring-2 focus:ring-blue-300"
              />
              {isLoading && (
                <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                  <LoaderCircle className="w-4 h-4 text-gray-400 animate-spin" />
                </div>
              )}
              {showClear && (
                <button
                  onClick={handleClear}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                  <span className="sr-only">Xoá tìm kiếm</span>
                </button>
              )}
            </div>

            {/* Filter by specialty */}
            <select
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg text-sm text-gray-800 bg-white outline-none focus:ring-2 focus:ring-blue-300"
            >
              <option value="">-- Tất cả chuyên khoa --</option>
              {SPECIALTIES.map((s) => (
                <option key={s.slug} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Doctor list */}
      <section className="max-w-6xl mx-auto px-6 py-10">
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-lg font-medium">
              Không tìm thấy bác sĩ phù hợp.
            </p>
            <p className="text-sm mt-1">Vui lòng thử lại với tiêu chí khác.</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-500 mb-5">
              Hiển thị{" "}
              <span className="font-semibold text-gray-700">
                {filtered.length}
              </span>{" "}
              bác sĩ
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-6">
              {filtered.map((doctor) => (
                <DoctorCard key={doctor.slug} doctor={doctor} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
