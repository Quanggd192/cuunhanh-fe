import { api } from "./api-client";
import { IS_MOCK } from "./config";

const MAX_BYTES = 10 * 1024 * 1024;

async function shrink(file: File, maxSide: number, quality: number) {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error(`Không đọc được ảnh "${file.name}". Hãy dùng ảnh JPG hoặc PNG.`);
  });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", quality);
}

/** Tải ảnh thẳng lên MinIO bằng presigned URL, trả về URL ảnh. */
export async function uploadImage(file: File) {
  if (!file.type.startsWith("image/")) throw new Error(`"${file.name}" không phải là ảnh.`);
  if (file.size > MAX_BYTES) throw new Error(`"${file.name}" lớn hơn 10 MB. Hãy chọn ảnh nhỏ hơn.`);
  // Bản giả lập không có kho ảnh nên thu nhỏ rồi giữ ngay trong trình duyệt.
  if (IS_MOCK) return shrink(file, 640, 0.7);

  const { uploadUrl, fileUrl } = await api.post("/uploads/presign", {
    body: { filename: file.name, contentType: file.type },
  });
  const res = await fetch(uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
  if (!res.ok) throw new Error(`Chưa tải được ảnh "${file.name}". Thử lại.`);
  return fileUrl;
}
