import { NextResponse } from 'next/server';
import { getUserEmail } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { toRecipe } from '@/lib/recipes';

export async function PUT(req: Request, { params }: { params: { slug: string } }) {
  const userEmail = await getUserEmail();
  if (!userEmail) {
    return NextResponse.json({ error: 'Please sign in' }, { status: 401 });
  }

  // The URL identifies the recipe; the form's slug changes whenever the title does.
  const { slug } = params;
  const { title, ingredients, instructions, notes, author, link, image, tags } = await req.json();

  try {
    const existingRecipe = await prisma.recipe.findUnique({
      where: { slug }, 
    });

    if (!existingRecipe) {
      return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
    }

    if (existingRecipe.ownerEmail !== userEmail) {
      return NextResponse.json({ error: 'You can only edit your own recipes' }, { status: 403 });
    }

    const updatedRecipe = await prisma.recipe.update({
      where: { slug },
      data: {
        title: title !== undefined ? title : existingRecipe.title,
        ingredients: ingredients ? (Array.isArray(ingredients) ? ingredients : [ingredients]) : existingRecipe.ingredients,
        instructions: instructions !== undefined ? instructions : existingRecipe.instructions,
        notes: notes !== undefined ? notes : existingRecipe.notes,
        author: author !== undefined ? author : existingRecipe.author,
        link: link !== undefined ? link : existingRecipe.link,
        image: image !== undefined ? image : existingRecipe.image,
        tags: tags ? (Array.isArray(tags) ? tags : [tags]) : existingRecipe.tags,
      },
    });

    return NextResponse.json(toRecipe(updatedRecipe, userEmail), { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'An error occurred while updating the recipe' }, { status: 500 });
  }
}
