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

  const { method } = req;
  const { action } = req.query;

  try {
    if (method === 'POST') {
      // LOGIN
      if (action === 'login') {
        const { email, password } = req.body;
        
        if (!email || !password) {
          return res.status(400).json({ status: 'error', message: 'Email and password are required' });
        }

        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        return res.status(200).json({ 
          status: 'success', 
          message: 'Logged in successfully',
          user: data.user,
          session: data.session 
        });
      }

      // LOGOUT
      if (action === 'logout') {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        return res.status(200).json({ status: 'success', message: 'Logged out successfully' });
      }
    }

    // CHECK SESSION (Optional but helpful)
    if (method === 'GET' && action === 'session') {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) throw error;
      return res.status(200).json({ status: 'success', session });
    }

    res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};
