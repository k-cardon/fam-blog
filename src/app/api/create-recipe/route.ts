import { Prisma } from '@prisma/client';
import { NextResponse } from 'next/server';
import { getUserEmail } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { toRecipe } from '@/lib/recipes';
import { MAX_SERVINGS, readServings } from '@/lib/servings';

export async function POST(req: Request) {
  const userEmail = await getUserEmail();
  if (!userEmail) {
    return NextResponse.json({ error: 'Please sign in' }, { status: 401 });
  }

  const { title, slug, ingredients, instructions, notes, author, link, image, tags, servings: servingsInput } = await req.json();

  if (!title || !slug || !ingredients || !instructions || !author || !tags) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const servings = readServings(servingsInput);
  if (servings === undefined) {
    return NextResponse.json({ error: `Servings must be a whole number from 1 to ${MAX_SERVINGS}` }, { status: 400 });
  }

  try {
    const newRecipe = await prisma.recipe.create({
      data: {
        title,
        slug,
        ingredients: Array.isArray(ingredients) ? ingredients : [ingredients], 
        instructions,
        notes: notes || null,
        author,
        ownerEmail: userEmail,
        link: link || null,
        image: image || null,
        servings,
        tags: Array.isArray(tags) ? tags : [tags],
      },
    });

    return NextResponse.json(toRecipe(newRecipe, userEmail), { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: 'There is already a recipe with that title. Please change the title a little.' }, { status: 409 });
    }
    console.error(error);
    return NextResponse.json({ error: 'An error occurred while creating the recipe' }, { status: 500 });
  }
}
