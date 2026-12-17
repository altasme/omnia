declare module "virtual:catalog" {
  export const PRODUCTS: import("./data/types").Product[];
}
declare module "*.md?raw" {
  const content: string;
  export default content;
}
