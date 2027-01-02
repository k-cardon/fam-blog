export type Recipe = {
  id: number; 
  title: string;
  slug: string;
  ingredients: string[]; 
  instructions: string;
  notes?: string; 
  author: string; 
  link?: string; 
  image?: string; 
  servings?: number | null;
  tags: string[]; 
  date: string; 
  canEdit?: boolean;
};
// What the recipe lists need, without the full instructions.
export type RecipeSummary = Pick<Recipe, "slug" | "title" | "author" | "image" | "date" | "tags" | "ingredients">;
