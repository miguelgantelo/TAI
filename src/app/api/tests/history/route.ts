import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { neon } from '@neondatabase/serverless';
import { auth } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { mode, scorePercent, netScore, totalQuestions, failedIds, correctIds } = await req.json();

    const sql = neon(process.env.DATABASE_URL!);

    // 1. Save Test History
    await sql`
      INSERT INTO public.test_history (user_id, mode, score_percent, net_score, total_questions)
      VALUES (${session.user.id}, ${mode}, ${scorePercent}, ${netScore}, ${totalQuestions})
    `;

    // 2. Register new failures
    if (failedIds && failedIds.length > 0) {
      for (const qid of failedIds) {
        await sql`
          INSERT INTO public.failed_questions (user_id, question_id, last_failed_at, resolved)
          VALUES (${session.user.id}, ${qid}, NOW(), false)
          ON CONFLICT (user_id, question_id) 
          DO UPDATE SET last_failed_at = NOW(), resolved = false
        `;
      }
    }

    // 3. Resolve fixed failures (if the user answered correctly a question they had failed in the past)
    if (correctIds && correctIds.length > 0) {
      for (const qid of correctIds) {
        await sql`
          UPDATE public.failed_questions
          SET resolved = true
          WHERE user_id = ${session.user.id} AND question_id = ${qid}
        `;
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving test history:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sql = neon(process.env.DATABASE_URL!);

    const history = await sql`
      SELECT mode, score_percent as "scorePercent", net_score as "netScore", total_questions as "totalQuestions", created_at as "date"
      FROM public.test_history
      WHERE user_id = ${session.user.id}
      ORDER BY created_at ASC
    `;

    return NextResponse.json({ success: true, history });
  } catch (error) {
    console.error('Error fetching test history:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
