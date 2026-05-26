import { Asset } from "@/types";

export interface UseFileUploadOptions {
  shotId: string;
  uploadedBy: string;
}

/**
 * 将 File 压缩到指定最大尺寸后返回 Blob
 * 保持宽高比，最大边不超过 maxDimension
 */
function compressImage(file: File, maxDimension = 1920): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;

      if (width > maxDimension || height > maxDimension) {
        const ratio = Math.min(maxDimension / width, maxDimension / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Canvas toBlob failed"));
        },
        "image/jpeg",
        0.85
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Image load failed"));
    };

    img.src = objectUrl;
  });
}

/**
 * Blob → base64 data URL
 */
function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * 异步处理上传文件，将图片转为 base64 data URL（可持久化），
 * 视频保持 blob URL（体积过大不适合 localStorage）
 */
export async function processFiles(
  files: FileList | File[],
  { shotId, uploadedBy }: UseFileUploadOptions
): Promise<Asset[]> {
  const assets: Asset[] = [];
  const timestamp = Date.now();

  const fileArray = Array.from(files);

  for (let index = 0; index < fileArray.length; index++) {
    const file = fileArray[index];

    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) continue;

    const isVideo = file.type.startsWith("video/");
    let url: string;

    if (isVideo) {
      // 视频文件太大，使用 blob URL（不跨会话持久化）
      url = URL.createObjectURL(file);
    } else {
      // 图片：压缩 + 转 base64 data URL → 可持久化到 localStorage
      try {
        const compressed = await compressImage(file);
        url = await blobToDataUrl(compressed);
      } catch {
        // 压缩/转换失败时回退到原始 blob URL
        url = URL.createObjectURL(file);
      }
    }

    const asset: Asset = {
      id: `asset-${timestamp}-${index}`,
      shotId,
      type: isVideo ? "video" : "image",
      assetStatus: "normal",
      category: "character",
      url,
      thumbnailUrl: url,
      fileName: file.name,
      uploadedBy,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    if (isVideo) {
      asset.takeNumber = index + 1;
      asset.duration = "--:--";
      asset.resolution = "—";
      asset.frameRate = "—";
      asset.fileSize = formatFileSize(file.size);
    } else {
      asset.fileSize = formatFileSize(file.size);
    }

    assets.push(asset);
  }

  return assets;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const size = (bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1);
  return `${size} ${units[i]}`;
}
