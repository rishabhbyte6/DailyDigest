
import api from './api';

// Fetch national and international news
export const getNews = async (category = '') => {
  const response = await api.get('/news', {
    params: category ? { category } : {},
  });

  return response.data;
};

// Search news using a keyword
export const searchNews = async (keyword) => {
  const response = await api.get('/news/search', {
    params: { q: keyword },
  });

  return response.data;
};

// Generate AI summary and key takeaways
export const summarizeArticle = async (title, description) => {
  const response = await api.post('/news/summarize', {
    title,
    description,
  });

  return response.data;
};
