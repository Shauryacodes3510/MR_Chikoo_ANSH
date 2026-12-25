/** A one-page A4 PDF around a JPEG. */
export function jpegToA4Pdf(jpeg: Uint8Array<ArrayBuffer>, width: number, height: number): Blob {
  const encoder = new TextEncoder();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  const offsets: number[] = [];
  let length = 0;
  const put = (x: string | Uint8Array<ArrayBuffer>) => {
    const bytes = typeof x === 'string' ? encoder.encode(x) : x;
    parts.push(bytes);
    length += bytes.length;
  };
  const object = (id: number, ...body: (string | Uint8Array<ArrayBuffer>)[]) => {
    offsets[id] = length;
    put(`${id} 0 obj\n`);
    body.forEach(put);
    put('\nendobj\n');
  };
  const page = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
  put('%PDF-1.4\n');
  object(1, '<</Type/Catalog/Pages 2 0 R>>');
  object(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
  object(3, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>');
  object(
    4,
    `<</Type/XObject/Subtype/Image/Width ${width}/Height ${height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpeg.length}>>\nstream\n`,
    jpeg,
    '\nendstream'
  );
  object(5, `<</Length ${page.length}>>\nstream\n${page}\nendstream`);
  const xref = length;
  const rows = [1, 2, 3, 4, 5].map((i) => `${String(offsets[i]).padStart(10, '0')} 00000 n \n`).join('');
  put(`xref\n0 6\n0000000000 65535 f \n${rows}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
