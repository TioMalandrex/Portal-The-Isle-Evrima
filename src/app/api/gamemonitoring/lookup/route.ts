import { NextRequest, NextResponse } from 'next/server'
import { queryServerFromGameMonitoring } from '@/lib/gamemonitoring'

/** GET /api/gamemonitoring/lookup?id=<gamemonitoringId> — Preview server info from gamemonitoring.net */
export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id')
  if (!id || isNaN(Number(id))) {
    return NextResponse.json({ error: 'Parâmetro id inválido' }, { status: 400 })
  }

  const info = await queryServerFromGameMonitoring(Number(id))

  if (!info.ip) {
    return NextResponse.json({ error: 'Servidor não encontrado no gamemonitoring.net' }, { status: 404 })
  }

  return NextResponse.json({ server: info })
}
