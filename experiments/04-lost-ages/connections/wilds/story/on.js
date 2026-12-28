// Chapter six of the story. Free drive never loads the rest of this folder.
export const STORY=globalThis.SP_STORY||new URLSearchParams(globalThis.location?.search||'').get('story')==='6'
/** What is being told right now. Empty in free drive. */
/** @type {{api:any}} */
export const tale={api:null}
