const photoLimit = 10 * 1024 * 1024;
const photoTypes = ["image/jpeg", "image/png", "image/webp"];

export function validateAdminPhoto(file: File) {
  if (!file.size) throw new Error("Файл пуст. Выберите другое фото.");
  if (file.size > photoLimit) throw new Error("Фото больше 10 МБ. Уменьшите размер файла или выберите другое.");
  if (file.type && !photoTypes.includes(file.type)) throw new Error("Выберите фото в формате JPG, PNG или WebP.");
}

export async function uploadAdminPhoto(section: "certificates" | "trainings" | "services", file: File) {
  const form = new FormData();
  form.set("image", file);

  const response = await fetch(`/api/admin/${section}/upload`, { method: "POST", body: form }).catch(() => {
    throw new Error("Не удалось связаться с сервером. Проверьте соединение и повторите загрузку.");
  });
  if (response.status === 401) throw new Error("Сессия закончилась. Войдите в админку в новой вкладке и повторите загрузку.");
  if (response.status === 403) throw new Error("Сервер отклонил загрузку. Откройте админку по основному адресу сайта и попробуйте снова.");
  if (response.status === 413) throw new Error("Фото больше допустимого размера. Выберите файл до 10 МБ.");
  if (response.status >= 500) throw new Error("Сервер не смог обработать фото. Попробуйте загрузить его чуть позже.");

  const data = await response.json().catch(() => null);
  if (!response.ok || typeof data?.file !== "string" || !/^[a-z0-9-]+\.jpg$/.test(data.file)) {
    throw new Error(typeof data?.error === "string" ? data.error : "Фото не загрузилось. Проверьте файл или выберите другое изображение.");
  }
  return data.file as string;
}
