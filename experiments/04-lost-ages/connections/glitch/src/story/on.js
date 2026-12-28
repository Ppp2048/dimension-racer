// Chapter three of the story. Free drive never loads the rest of this folder.
export const STORY=globalThis.SP_STORY||new URLSearchParams(globalThis.location?.search||'').get('story')==='3'
