// Makes user search text safe to use inside new RegExp(...)
const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export default escapeRegex;