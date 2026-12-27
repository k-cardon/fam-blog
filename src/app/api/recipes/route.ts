import { NextResponse } from 'next/server';
import { getUserEmail } from '@/lib/auth';
import { getRecipe, getRecipes } from '@/lib/recipes';

export async function GET(req: Request) {
  const userEmail = await getUserEmail();
  if (!userEmail) {
    return NextResponse.json({ error: 'Please sign in' }, { status: 401 });
  }

  const slug = new URL(req.url).searchParams.get('slug');

  try {
    if (!slug) {
      return NextResponse.json(await getRecipes(userEmail));
    }

    const recipe = await getRecipe(slug, userEmail);
    if (!recipe) {
      return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
    }
    return NextResponse.json(recipe);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'An error occurred while fetching recipes' }, { status: 500 });
  }
}
