const paths:Record<string,string>={
  car:'M3 11l2-1 2-5h10l2 5 2 1v7H3zM5 18v2m14-2v2M6 10h12M6 14h2m8 0h2M2 9h2m16 0h2',
  map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15',
  gear:'M10 3h4l.6 2.2 2 .9 2.1-1 2.2 3.5-1.7 1.7v3.3l1.7 1.7-2.2 3.5-2.1-1-2 .9L14 21h-4l-.6-2.3-2-.9-2.1 1-2.2-3.5 1.7-1.7v-3.3L3.1 8.6l2.2-3.5 2.1 1 2-.9z M15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1 6.8 0',
  key:'M2 5h20v14H2zM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8',
  sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
  full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  arrow:'M4 12h16m-7-7 7 7-7 7',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',cross:'M5 5l14 14M5 19 19 5',
  camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  pause:'M8 5v14m8-14v14',fuel:'M3 20V4h10v16m-11 0h12M3 10h10m0 2h2q2 0 2 2v2a2 2 0 0 0 4 0V8l-4-4m2 2v4h2',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z',pin:'M12 22C5 14 4 12 4 9a8 8 0 1 1 16 0q0 4-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  portal:'M12 2 3 12l9 10 9-10zM12 8l-3 4 3 4 3-4z',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
  down:'M5 9l7 7 7-7'
};
export const icon=(key:string)=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[key]+'"/></svg>';
export const mark='<svg class="logo" viewBox="0 0 52 32" aria-hidden="true"><path d="M1 28 15 4h35l-5 8H20l-9 16zm15 0 8-13h19l-4 7h-8l4 6H24l-1-3-2 3z"/></svg>';
