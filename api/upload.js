const supabase = require('../supabase');

module.exports = async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    // Note: Standard serverless functions require manual parsing of multipart data.
    // However, if the user sends a base64 string or a direct buffer, it's easier.
    // For a 'full' conversion, we'll assume they might be sending base64 for simplicity in serverless context,
    // or we'd need a library like 'busboy'.
    
    const { file, fileName, fileType } = req.body;

    if (!file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    // Decode base64 if necessary
    const buffer = Buffer.from(file, 'base64');
    const bucketName = process.env.SUPABASE_BUCKET_NAME || 'portfolio';
    const filePath = `uploads/${Date.now()}_${fileName}`;

    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(filePath, buffer, {
        contentType: fileType,
        upsert: true
      });

    if (error) throw error;

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(filePath);

    res.status(200).json({
      status: 'success',
      url: publicUrlData.publicUrl,
      path: filePath
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};
