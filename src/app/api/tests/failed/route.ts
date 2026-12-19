import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { neon } from '@neondatabase/serverless';
import { auth } from '@/lib/auth/server';

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sql = neon(process.env.DATABASE_URL!);

    const failed = await sql`
      SELECT question_id, last_failed_at, resolved
      FROM public.failed_questions
      WHERE user_id = ${session.user.id}
    `;

    return NextResponse.json({ success: true, failed });
  } catch (error) {
    console.error('Error fetching failed questions:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
