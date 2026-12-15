const isValidEgyptianPhone = (value) => /^01[0125]\d{8}$/.test(String(value || "").trim());
module.exports = { isValidEgyptianPhone };
