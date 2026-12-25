export const idKey=(s:string)=>s.normalize('NFKC').trim().toLowerCase();
export const validId=(s:string)=>/^[^#\x00-\x1f\x7f]{1,32}#[a-z0-9]{1,16}$/i.test(idKey(s))&&!!s.split('#')[0]?.trim();
