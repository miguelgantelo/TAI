import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { neon } from '@neondatabase/serverless';
import { auth } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sql = neon(process.env.DATABASE_URL!);

    const usersCountResult = await sql`SELECT count(*) as count FROM "user"`;
    const testsCountResult = await sql`SELECT count(*) as count FROM public.test_history`;

    return NextResponse.json({ 
      success: true, 
      stats: {
        users: usersCountResult[0]?.count || 0,
        tests: testsCountResult[0]?.count || 0,
        topics: 0 // Localstorage-based for users right now, we could track this in DB later
      }
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
