/** Catch files that only look like images before the record they belong to is created. */
export const checkImages = async (files: File[]): Promise<void> => {
  for (const file of files) {
    if (!file.type.startsWith("image/")) continue;
    try {
      (await createImageBitmap(file)).close();
    } catch {
      throw new Error(`"${file.name}" is not a valid image. Choose another file.`);
    }
  }
};
