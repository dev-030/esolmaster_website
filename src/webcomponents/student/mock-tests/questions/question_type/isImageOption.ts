// An option that is just an image link shows as a picture (e.g. "Which sign means No parking?").
export const isImageOption = (value: unknown) =>
  typeof value === "string" && /^https?:\/\/\S+\.(?:png|jpe?g|gif|webp|svg)(?:\?\S*)?$/i.test(value.trim());
