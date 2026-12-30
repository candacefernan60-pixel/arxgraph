const cache = new Map();

export const cachedFetch = async (url: string, options?: RequestInit) => {
  const cacheKey = JSON.stringify({ url, options });
  
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  const response = await fetch(url, options);
  const data = await response.json();
  
  cache.set(cacheKey, data);
  
  // پاک‌سازی خودکار کش بعد از 5 دقیقه
  setTimeout(() => cache.delete(cacheKey), 300000);
  
  return data;
};