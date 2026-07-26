export default async function handler(req, res) {
  // Ambil ID postingan dari link (misal: ?post=123-abc)
  const { post } = req.query;

  // URL asli web kelas lu di GitHub Pages
  const originalWebUrl = 'https://dkv2025.github.io/Kelas-Xdkv3/';

  // orang iseng buka link jembatan tanpa ID karya, lempar balik ke web utama
  if (!post) {
    return res.redirect(302, originalWebUrl);
  }


  const SUPABASE_URL = 'https://kszbefusczgcdknaakwx.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable__F3pll0BVKD3eYJ0rqEaKQ_6WmKNgpW';
  
  try {
    // Tembak data ke Supabase pake REST API
    const response = await fetch(`${SUPABASE_URL}/rest/v1/posts?id=eq.${post}&select=*,profiles(username)`, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
      }
    });

    const data = await response.json();

    // Kalau data ga ketemu (dihapus/salah ID), lempar ke web utama
    if (!data || data.length === 0) {
      return res.redirect(302, originalWebUrl);
    }

    const artwork = data[0];
    const imageUrl = artwork.image_url;
    const author = artwork.profiles?.username || 'Siswa DKV';
    const category = artwork.category || 'Karya';
    
    // deskripsi buat di WA
    const description = artwork.description || `Lihat karya ${category} dari ${author} di Galeri Portofolio XI DKV 2025.`;

    // Generate HTML Mentah buat bot WA
    const html = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        
        <!-- Meta Tags khusus buat WhatsApp, IG, FB (Open Graph) -->
        <title>Karya ${author} - XI DKV 2025</title>
        <meta property="og:title" content="Karya ${author} - XI DKV 2025">
        <meta property="og:description" content="${description}">
        <meta property="og:image" content="${imageUrl}">
        <meta property="og:url" content="${originalWebUrl}?post=${post}">
        <meta property="og:type" content="website">

        <!-- Meta Tags buat Twitter/X -->
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:image" content="${imageUrl}">

        <!-- SCRIPT REDIRECT: Ini yang langsung nendang user ke web GitHub lu -->
        <script>
          window.location.replace("${originalWebUrl}?post=${post}");
        </script>
      </head>
      <body style="background: #e6ecff; text-align: center; font-family: sans-serif; padding-top: 50px;">
        <p>Mengarahkan ke galeri karya...</p>
      </body>
      </html>
    `;

    // Kirim HTML ke WA atau browser user
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.status(200).send(html);

} catch (error) {
    console.error('Error fetching data:', error);
    // Kalau server ngadat, lempar ke web utama TAPI langsung nyorot ke karyanya
    return res.redirect(302, `${originalWebUrl}?post=${post}`);
  }
}
