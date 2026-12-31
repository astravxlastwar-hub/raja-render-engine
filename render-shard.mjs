try { await import('./render-isi.mjs'); }
catch(e){ console.log('::error::'+String(e&&e.stack||e).replace(/%/g,'%25').replace(/\r/g,'%0D').replace(/\n/g,'%0A')); process.exit(1); }
// diag2
