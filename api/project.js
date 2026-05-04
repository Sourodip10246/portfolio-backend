const supabase = require('../supabase');

module.exports = async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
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
      const { data, error } = await supabase.from('projects').select('*');
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (method === 'POST') {
      const { title, description, image, link, github, tags, id } = req.body;

      if (action === 'add' || (!action && !id)) {
        const { data, error } = await supabase.from('projects').insert([{ title, description, image, link, github, tags }]);
        if (error) throw error;
        return res.status(200).json({ status: 'success', message: 'Project added successfully' });
      }

      if (action === 'update' || (!action && id)) {
        const { data, error } = await supabase.from('projects').update({ title, description, image, link, github, tags }).eq('id', id);
        if (error) throw error;
        return res.status(200).json({ status: 'success', message: 'Project updated successfully' });
      }

      if (action === 'delete') {
        const { data, error } = await supabase.from('projects').delete().eq('id', id);
        if (error) throw error;
        return res.status(200).json({ status: 'success', message: 'Project deleted successfully' });
      }
    }

    if (method === 'PUT') {
      const { id, title, description, image, link, github, tags } = req.body;
      const { data, error } = await supabase.from('projects').update({ title, description, image, link, github, tags }).eq('id', id);
      if (error) throw error;
      return res.status(200).json({ status: 'success', message: 'Project updated successfully' });
    }

    if (method === 'DELETE') {
      const { id } = req.body;
      const { data, error } = await supabase.from('projects').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ status: 'success', message: 'Project deleted successfully' });
    }

    res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};
