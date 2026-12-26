// Mets tes cles entre les guillemets. Ce fichier n'est pas visible sur le site.
const C = {
  AI_API_KEY: '',
  AI_BASE_URL: 'https://generativelanguage.googleapis.com/v1beta/openai',
  AI_MODEL: 'gemini-3.8-flash',
  IMAGE_KEY: '',
  ADMIN_EMAIL: 'kingkayseur@gmail.com,      // ton email
  ADMIN_PASSWORD: 'king kayseur 2010'    // ton code, 8 caracteres minimum
  ,GOOGLE_CLIENT_ID: ''
  ,GITHUB_ID: ''
  ,GITHUB_SECRET: ''
};

for (const k in C) if (process.env[k]) C[k] = process.env[k];
export default C;
