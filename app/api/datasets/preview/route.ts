import { NextRequest, NextResponse } from 'next/server';
import { readDatasetFromRequest } from '@/lib/dataset-csv';

export async function GET(request: NextRequest) {
  try {
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '5', 10);

    const { dataset, error } = readDatasetFromRequest(request);
    if (error) return error;

    const { records, columns } = dataset;

    return NextResponse.json({
      columns,
      rows: records.slice(0, limit),
      totalRows: records.length,
    });
  } catch (error) {
    console.error('Error fetching dataset preview:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dataset preview' },
      { status: 500 }
    );
  }
} 