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
  const { action } = req.query; // Support legacy actions if needed, or use methods

  try {
    if (method === 'GET') {
      const { data, error } = await supabase.from('skills').select('*');
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (method === 'POST') {
      const { name, icon, type, id } = req.body;
      
      // Handle different actions via POST (common in simple setups)
      if (action === 'add' || (!action && !id)) {
        const { data, error } = await supabase.from('skills').insert([{ name, icon, type }]);
        if (error) throw error;
        return res.status(200).json({ status: 'success', message: 'Skill added successfully' });
      }

      if (action === 'update' || (!action && id)) {
        const { data, error } = await supabase.from('skills').update({ name, icon, type }).eq('id', id);
        if (error) throw error;
        return res.status(200).json({ status: 'success', message: 'Skill updated successfully' });
      }

      if (action === 'delete') {
        const { data, error } = await supabase.from('skills').delete().eq('id', id);
        if (error) throw error;
        return res.status(200).json({ status: 'success', message: 'Skill deleted successfully' });
      }
    }

    // Standard REST methods
    if (method === 'PUT') {
      const { id, name, icon, type } = req.body;
      const { data, error } = await supabase.from('skills').update({ name, icon, type }).eq('id', id);
      if (error) throw error;
      return res.status(200).json({ status: 'success', message: 'Skill updated successfully' });
    }

    if (method === 'DELETE') {
      const { id } = req.body;
      const { data, error } = await supabase.from('skills').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ status: 'success', message: 'Skill deleted successfully' });
    }

    res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};