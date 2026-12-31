/** No spaces, and none of the signs that would add a second address or a header to the message. */
const EMAIL = /^[^\s@,;:<>()[\]"\\]+@[^\s@,;:<>()[\]"\\]+\.[^\s@,;:<>()[\]"\\]+$/;
/** The longest address SMTP carries. */
const MAX = 254;

/** The one way the site tells an email address, in the form and on the server. It takes it clean. */
export const isEmail = (text: string): boolean => text.length <= MAX && EMAIL.test(text);

/** The same person writes their email with other capitals, or with a space at the end. */
export const cleanEmail = (text: string): string => text.trim().toLowerCase();
