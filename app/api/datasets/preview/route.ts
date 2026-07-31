import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import { parse } from 'csv-parse/sync';
import { requireUser, resolveDatasetPath } from '@/lib/api-auth';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireUser(request);
    if ('response' in auth) {
      return auth.response;
    }

    const searchParams = request.nextUrl.searchParams;
    const filePath = searchParams.get('path');
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '5', 10) || 5, 1), 1000);

    if (!filePath) {
      return NextResponse.json(
        { error: 'File path is required' },
        { status: 400 }
      );
    }

    const absolutePath = resolveDatasetPath(filePath);
    if (!absolutePath) {
      return NextResponse.json(
        { error: 'Dataset file not found' },
        { status: 404 }
      );
    }

    // Read the file
    const fileContent = fs.readFileSync(absolutePath, 'utf-8');
    
    // Parse the CSV
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    // Get the columns
    const columns = Object.keys(records[0] || {});
    
    // Limit the number of rows
    const limitedRecords = records.slice(0, limit);

    return NextResponse.json({
      columns,
      rows: limitedRecords,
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