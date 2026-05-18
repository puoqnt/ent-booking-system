/** Trạng thái toast notification dùng chung trong các hooks */
export interface ToastState {
  type: "success" | "error";
  msg: string;
}
