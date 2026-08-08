import { getSupabaseServerClient, getAccessToken } from '@/lib/supabase';
import { dbErrorResponse, okResponse } from '@/lib/api-helpers';

// GET /api/payroll?year=2026&month=8
export async function GET(req: Request) {
  const supabase = getSupabaseServerClient(getAccessToken(req));
  const { searchParams } = new URL(req.url);
  const year = searchParams.get('year');
  const month = searchParams.get('month');

  let query = supabase.from('payroll_records').select('*');
  if (year) query = query.eq('pay_period_year', parseInt(year, 10));
  if (month) query = query.eq('pay_period_month', parseInt(month, 10));
  const { data, error } = await query.order('pay_period_year', { ascending: false }).order('pay_period_month', { ascending: false });

  if (error) return dbErrorResponse(error);
  return okResponse(data);
}
