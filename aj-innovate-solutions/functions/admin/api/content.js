import { adminContentGet, adminContentWrite } from '../../_lib/content.js';
export const onRequestGet = adminContentGet;
export const onRequestPost = adminContentWrite;
