import { documentText, isUnresolved, namedFields } from './advisor.js';

const genericField = {
  audience: /^(?:(?:all |end )?users?|all|everyone|anyone|people|audience)$/,
  scope: /^(?:the |this )?(?:scope|feature|project|story|work|mvp|generic|general)$/,
  outcome: /^(?:outcome|fix it|save time|user value|deliver value|as expected|make (?:it|things|the app) better|(?:improve|enhance) (?:the )?(?:user experience|usability|experience|workflow)|(?:same|desired|intended) outcome)$/,
};

export function comparisonFields(issue) {
  const duplicates = new Set();
  const fields = namedFields(documentText(issue.fields.description), duplicates);
  const values = Object.keys(genericField).map((field) => {
    const value = fields[field]?.trim().replace(/\s+/g, ' ').toLowerCase();
    if (duplicates.has(field) || isUnresolved(value) ||
        !/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ,.'’()–—-]*$/u.test(value) ||
        /\b(?:tbd|todo|tba|placeholder|unspecified)\b|^(?:unknown|pending|to be (?:decided|defined|confirmed|determined))\b/.test(value) ||
        /^(?:add|describe|enter|specify|insert|fill in|define) (?:the )?(?:intended |desired |target )?(?:audience|scope|outcome)\b/.test(value) ||
        /\b(?:either|or (?:send|export|enable|disable|create|delete|remove|add|show|hide))\b/.test(value) ||
        genericField[field].test(value.replace(/[.]+$/, ''))) return null;
    return value;
  });
  return values.every(Boolean) && values[2].includes(' ') ? values : null;
}

export function comparisonConflict(fields, other) {
  return Boolean(fields && other && fields.every((value, index) => value !== other[index]));
}

export function sameScope(fields, other) {
  return Boolean(fields && other && fields.every((value, index) => value === other[index]));
}
