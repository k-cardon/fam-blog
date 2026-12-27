import { NextResponse } from 'next/server';
import { getUserEmail } from '@/lib/auth';
import { ImportError, importRecipe } from '@/lib/importRecipe';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (!(await getUserEmail())) {
    return NextResponse.json({ error: 'Please sign in' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (typeof body?.url !== 'string') {
    return NextResponse.json({ error: 'Enter a recipe link' }, { status: 400 });
  }

  try {
    return NextResponse.json(await importRecipe(body.url.trim()));
  } catch (error) {
    if (error instanceof ImportError) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    console.error(error);
    return NextResponse.json({ error: 'Could not reach that page. Please enter the recipe by hand.' }, { status: 502 });
  }
}
