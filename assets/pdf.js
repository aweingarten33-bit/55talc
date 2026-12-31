/* Turns text into a real PDF on the reader's own device. Nothing is uploaded.
   makePdf({title, sub, blocks:[{h, t}], foot, name}) gives a File; savePdf(file) hands it over. */
(() => {
  const W = 612, H = 792, M = 62, INK = '0.047 0.141 0.188', SOFT = '0.36 0.46 0.51', AMB = '0.90 0.55 0.13', BLUE = '0.42 0.66 0.75';
  /* the built-in PDF fonts know Western letters only: these are the ones outside Latin-1 */
  const EXTRA = { '€': 128, '‚': 130, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, 'Š': 138, 'š': 154, 'Ž': 142, 'ž': 158, 'Œ': 140, 'œ': 156, 'Ÿ': 159, '™': 153 };
  const code = c => EXTRA[c] ?? (c.charCodeAt(0) < 256 && c.length === 1 ? c.charCodeAt(0) : -1);
  const clean = s => String(s).normalize('NFC').replace(/\t/g, '  ').replace(/[\u202f\u2009\u00a0]/g, ' ').replace(/\u2212/g, '-');
  window.pdfCan = s => [...clean(s).replace(/\n/g, '')].every(c => code(c) >= 0);
  const hex = s => '<' + [...s].map(c => { const k = code(c); return (k < 0 ? 63 : k).toString(16).padStart(2, '0'); }).join('') + '>';
  const cx = document.createElement('canvas').getContext('2d');
  const wide = (s, f, z) => { cx.font = `${f === 'B' ? 'bold ' : ''}100px Helvetica, Arial, "Liberation Sans", sans-serif`; return cx.measureText(s).width / 100 * z * 1.015; };
  const wrap = (text, f, z, w) => clean(text).split('\n').flatMap(par => {
    const out = []; let line = '';
    for (let word of par.split(' ')) {
      while (wide(word, f, z) > w) { let n = word.length - 1; while (n > 1 && wide(word.slice(0, n), f, z) > w) n--; if (line) { out.push(line); line = ''; } out.push(word.slice(0, n)); word = word.slice(n); }
      const next = line ? line + ' ' + word : word;
      if (wide(next, f, z) > w) { out.push(line); line = word; } else line = next;
    }
    out.push(line); return out;
  });
  window.makePdf = ({ title, sub, blocks, foot, name }) => {
    const pages = []; let ops, y;
    const page = first => {
      ops = []; pages.push(ops); y = H - M;
      if (first) { /* the threads from the site, across the top of the first page */
        for (let i = 0; i < 9; i++) ops.push(`${i === 4 ? AMB : BLUE} RG ${i === 4 ? 1.4 : .45} w 0 ${H - 24 - i * 3} m 200 ${H - 14 - i * 5.5} 330 ${H - 62 + i * 5.5} ${W} ${H - 34 - i * 1.2} c S`);
        y -= 34;
      }
    };
    const put = (lines, f, z, lead, col, x = M) => { for (const l of lines) { if (y < M + 26) page(false); if (l) ops.push(`BT /${f} ${z} Tf ${col} rg ${x} ${y.toFixed(1)} Td ${hex(l)} Tj ET`); y -= lead; } };
    page(true);
    put(wrap(title, 'B', 25, W - 2 * M), 'B', 25, 30, INK);
    if (sub) put(wrap(sub, 'R', 10.5, W - 2 * M), 'R', 10.5, 15, SOFT);
    y -= 14;
    for (const b of blocks) {
      if (b.h) { if (y < M + 80) page(false); y -= 8; put(wrap(b.h, 'B', 13.5, W - 2 * M), 'B', 13.5, 19, INK); }
      for (const p of String(b.t || '').split('\n')) {
        if (/^- /.test(p)) { if (y < M + 26) page(false); ops.push(`BT /R 11.5 Tf ${AMB} rg ${M} ${y.toFixed(1)} Td ${hex('•')} Tj ET`); put(wrap(p.slice(2), 'R', 11.5, W - 2 * M - 14), 'R', 11.5, 16.5, INK, M + 14); }
        else put(p ? wrap(p, 'R', 11.5, W - 2 * M) : [''], 'R', 11.5, p ? 16.5 : 9, INK);
      }
      y -= 7;
    }
    pages.forEach((o, i) => { const f = `${foot || 'talc and meso'}   |   Page ${i + 1} of ${pages.length}`; o.push(`BT /R 8.5 Tf ${SOFT} rg ${M} 34 Td ${hex(clean(f))} Tj ET`); });
    const obj = ['<</Type/Catalog/Pages 2 0 R>>', `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => 6 + i * 2 + ' 0 R').join(' ')}]>>`,
      '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>', `<</Title ${hex(clean(title))}/Producer(Talc and Meso)>>`];
    pages.forEach((o, i) => { const s = o.join('\n'); obj.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</Font<</R 3 0 R/B 4 0 R>>>>/Contents ${7 + i * 2} 0 R>>`, `<</Length ${s.length}>>\nstream\n${s}\nendstream`); });
    let d = '%PDF-1.4\n'; const at = [];
    obj.forEach((o, i) => { at.push(d.length); d += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const x = d.length;
    d += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${at.map(a => String(a).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${obj.length + 1}/Root 1 0 R/Info 5 0 R>>\nstartxref\n${x}\n%%EOF`;
    return new File([Uint8Array.from(d, c => c.charCodeAt(0))], (name || 'talc-and-meso') + '.pdf', { type: 'application/pdf' });
  };
  /* inside Claude the page asks Claude to save; on the open web a phone gets its share menu and a computer a download */
  let dl = null; const inClaude = !!(window.claude && window.claude.use);
  if (inClaude) window.claude.use('downloads').then(d => dl = d).catch(() => {});
  window.savePdf = async file => {
    if (inClaude) { if (!dl) dl = await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(r, 4000, null))]); if (!dl) throw Error('no saving here'); await dl.save({ filename: file.name, data: file }); return 'Saved'; }
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: file.name }); return 'Done'; } catch (e) { if (e.name === 'AbortError') return ''; } }
    const u = URL.createObjectURL(file), a = document.createElement('a'); a.href = u; a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return 'Saved';
  };
})();
