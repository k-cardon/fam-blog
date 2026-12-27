import { NextResponse } from 'next/server';
import { getUserEmail } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function DELETE(req: Request) {
  const userEmail = await getUserEmail();
  if (!userEmail) {
    return NextResponse.json({ error: 'Please sign in' }, { status: 401 });
  }

  const { slug } = await req.json();

  if (!slug) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  try {
    const existingRecipe = await prisma.recipe.findUnique({ where: { slug } });

    if (!existingRecipe) {
      return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
    }
    if (existingRecipe.ownerEmail !== userEmail) {
      return NextResponse.json({ error: 'You can only delete your own recipes' }, { status: 403 });
    }

    await prisma.recipe.delete({ where: { slug } });

    return NextResponse.json({ slug }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'An error occurred while deleting the recipe' }, { status: 500 });
  }
}
