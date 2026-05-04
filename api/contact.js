const supabase = require('../supabase');

module.exports = async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST,DELETE');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const { method } = req;
  const { action } = req.query;

  try {
    if (method === 'GET') {
      const { data, error } = await supabase.from('messages').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (method === 'POST') {
      const { name, email, subject, message } = req.body;
      const { data, error } = await supabase.from('messages').insert([{ name, email, subject, message }]);
      if (error) throw error;
      return res.status(200).json({ status: 'success', message: 'Message sent successfully' });
    }

    if (method === 'DELETE') {
      const { id } = req.body;
      const { data, error } = await supabase.from('messages').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ status: 'success', message: 'Message deleted successfully' });
    }

    res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};
