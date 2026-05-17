import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getSupabase } from '@/services/supabase';

export interface DatasetInfo {
  id: string;
  name: string;
  description: string;
  category: string;
  type: string;
  file_path: string;
  created_at: string;
  updated_at: string;
}

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase client not initialized' }, { status: 500 });
    }
    
    // Get the authorization header
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Missing or invalid authorization header' }, { status: 401 });
    }

    // Extract the token
    const token = authHeader.split(' ')[1];
    
    // Verify the token
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const datasetsDir = path.join(process.cwd(), 'backend', 'datasets');
    
    if (!fs.existsSync(datasetsDir)) {
      return NextResponse.json(
        { error: 'Datasets directory not found' },
        { status: 404 }
      );
    }

    const categories = fs.readdirSync(datasetsDir, { withFileTypes: true })
      .filter(dirent => dirent.isDirectory())
      .map(dirent => dirent.name);

    const datasets: DatasetInfo[] = [];

    for (const category of categories) {
      const categoryPath = path.join(datasetsDir, category);
      const files = fs.readdirSync(categoryPath)
        .filter(file => file.endsWith('.csv'));

      for (const file of files) {
        const filePath = path.join(categoryPath, file);
        const stats = fs.statSync(filePath);
        
        // Generate a name from the filename (remove .csv and replace underscores with spaces)
        const name = file.replace('.csv', '').replace(/_/g, ' ');
        
        // Generate a description based on the category and name
        const description = `A ${category} dataset for ${name}`;
        
        // Determine the type based on the category and name
        let type = 'classification';
        if (category === 'finance' && name.includes('stock')) {
          type = 'time series';
        } else if (category === 'healthcare' && name.includes('images')) {
          type = 'image classification';
        } else if (category === 'gaming' && name.includes('sentiment')) {
          type = 'nlp';
        }

        datasets.push({
          id: `${category}-${file.replace('.csv', '')}`,
          name,
          description,
          category,
          type,
          file_path: `backend/datasets/${category}/${file}`,
          created_at: stats.birthtime.toISOString(),
          updated_at: stats.mtime.toISOString()
        });
      }
    }

    return NextResponse.json(datasets);
  } catch (error) {
    console.error('Error fetching datasets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch datasets' },
      { status: 500 }
    );
  }
} 