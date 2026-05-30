export interface Category {
  id: string;
  categoryCode: string;
  name: string;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    medicines: number;
  };
}

export interface Medicine {
  id: string;
  medicineCode: string;
  name: string;
  unit: string;
  usageRoute: string | null;
  description: string | null;
  quantity: number;
  price: number;
  categoryId?: string | null;
  category?: Category | null;
}

export interface CategoryFormValues {
  name: string;
  description?: string;
}

export interface MedicineFormValues {
  name: string;
  categoryId: string;
  unit: string;
  usageRoute?: string;
  quantity: number;
  price: number;
  description?: string;
}
