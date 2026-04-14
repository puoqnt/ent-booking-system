import fs from "fs/promises";
import path from "path";

class FileStorage {
  private baseDir: string;

  constructor() {
    // Luôn trỏ tới thư mục storage/payments trong backend
    this.baseDir = path.join(process.cwd(), "storage", "payments");
    this.ensureDir();
  }

  private async ensureDir() {
    try {
      await fs.mkdir(this.baseDir, { recursive: true });
    } catch (error) {
      console.error("[FileStorage] Error creating directory:", error);
    }
  }

  /**
   * Lưu dữ liệu vào file JSON theo txnRef
   */
  async save(txnRef: string, data: any): Promise<void> {
    const filePath = path.join(this.baseDir, `${txnRef}.json`);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
    console.log(`[FileStorage] Data persisted for txnRef: ${txnRef}`);
  }

  /**
   * Đọc dữ liệu từ file
   */
  async get(txnRef: string): Promise<any | null> {
    const filePath = path.join(this.baseDir, `${txnRef}.json`);
    try {
      const content = await fs.readFile(filePath, "utf-8");
      return JSON.parse(content);
    } catch (error) {
      // File không tồn tại hoặc lỗi đọc
      return null;
    }
  }

  /**
   * Xóa file sau khi đã sử dụng
   */
  async delete(txnRef: string): Promise<void> {
    const filePath = path.join(this.baseDir, `${txnRef}.json`);
    try {
      await fs.unlink(filePath);
      console.log(`[FileStorage] Temporary file deleted: ${txnRef}`);
    } catch (error) {
      // Bỏ qua nếu file không tồn tại
    }
  }
}

export const fileStorage = new FileStorage();
