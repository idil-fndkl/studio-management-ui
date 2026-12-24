// Form alanlarının gönderilmeden önceki doğrulama kuralları (EditForm kullanır, testlerle sınanır).
// "Saatlik ücret (₺)" → "Saatlik ücret": mesajlarda para birimi işareti tekrar edilmez.
const plainLabel = (label) => label.replace(/\s*\(.*?\)\s*$/, '');

// Bir alanın değerini tanımındaki kurallara göre kontrol eder; hata yoksa null döner.
// API aynı kuralları ayrıca uygular; bu kontrol kullanıcıya hızlı ve açık geri bildirim içindir.
export function validateField(field, value, input) {
  const { label, type = 'text', required, minLength, maxLength, min, max, step } = field;
  if (type === 'checkbox' || type === 'checks') return null;
  const name = plainLabel(label);
  const text = typeof value === 'string' ? value.trim() : value;
  const empty = text === '' || text === null || text === undefined;

  if (empty) {
    if (input?.validity?.badInput) return `${name} geçerli bir değer olmalıdır.`;
    if (!required) return null;
    return type === 'select' ? `${name} seçilmelidir.` : `${name} boş bırakılamaz.`;
  }
  if (type === 'number') {
    const number = Number(text);
    if (Number.isNaN(number)) return `${name} geçerli bir sayı olmalıdır.`;
    if (min !== undefined && number < Number(min)) return `${name} ${min} veya daha büyük olmalıdır.`;
    if (max !== undefined && number > Number(max)) return `${name} en fazla ${Number(max).toLocaleString('tr-TR')} olabilir.`;
    // Ondalık kontrolü metin üzerinden yapılır; 0.29 * 100 gibi kayan nokta hataları yanlış uyarı vermez.
    if (step === '0.01' && !/^-?\d+([.,]\d{1,2})?$/.test(String(text))) return `${name} en fazla iki ondalık basamak içerebilir.`;
    return null;
  }
  if (typeof text === 'string') {
    if (minLength && text.length < minLength) return `${name} en az ${minLength} karakter olmalıdır (boşluklar sayılmaz).`;
    if (maxLength && text.length > maxLength) return `${name} en fazla ${maxLength} karakter olabilir.`;
  }
  if (input && !input.validity?.valid) return `${name} geçerli değil. Biçimi kontrol edin.`;
  return null;
}
