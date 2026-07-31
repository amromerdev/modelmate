import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

export type CsvRecord = Record<string, string>;

export interface CsvDataset {
  records: CsvRecord[];
  columns: string[];
}

/**
 * Read and parse the CSV dataset referenced by a query parameter of the
 * request, returning an error response when the parameter or file is missing.
 */
export function readDatasetFromRequest(
  request: NextRequest,
  paramName: string = 'path',
): { dataset: CsvDataset; error?: undefined } | { dataset?: undefined; error: NextResponse } {
  const filePath = request.nextUrl.searchParams.get(paramName);

  if (!filePath) {
    return { error: NextResponse.json({ error: 'File path is required' }, { status: 400 }) };
  }

  const absolutePath = path.join(process.cwd(), filePath);
  if (!fs.existsSync(absolutePath)) {
    return { error: NextResponse.json({ error: 'Dataset file not found' }, { status: 404 }) };
  }

  const records: CsvRecord[] = parse(fs.readFileSync(absolutePath, 'utf-8'), {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  return { dataset: { records, columns: Object.keys(records[0] || {}) } };
}

/** Split columns into the ones holding only numbers and the rest. */
export function splitColumnsByType(dataset: CsvDataset) {
  const numericColumns: string[] = [];
  const categoricalColumns: string[] = [];

  dataset.columns.forEach(column => {
    const isNumeric = dataset.records.every(record => !isNaN(Number(record[column])));
    (isNumeric ? numericColumns : categoricalColumns).push(column);
  });

  return { numericColumns, categoricalColumns };
}
