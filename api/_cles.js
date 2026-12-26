// Mets tes cles entre les guillemets. Ce fichier n'est pas visible sur le site.
const C = {
  AI_API_KEY: '',
  AI_BASE_URL: 'https://generativelanguage.googleapis.com/v1beta/openai',
  AI_MODEL: 'gemini-3.8-flash',
  IMAGE_KEY: '',
  ADMIN_EMAIL: '',
  ADMIN_PASSWORD: ''
};
for (const k in C) if (process.env[k]) C[k] = process.env[k];
export default C;